import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../../config/env.js";
import { get, run } from "../../db/database.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

type UserRow = {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  birth_date: string | null;
  created_at: string;
};

const registerSchema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6)
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).optional(),
  birthDate: z.union([z.iso.date(), z.null()]).optional()
});

export const authRouter = Router();

const toUserResponse = (user: Pick<UserRow, "id" | "name" | "email" | "birth_date">) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  birth_date: user.birth_date
});

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", errors: parsed.error.issues });
  }

  const { name, email, password } = parsed.data;
  const existing = await get<UserRow>("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
  if (existing) {
    return res.status(409).json({ message: "Email already in use" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await run(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    [name, email.toLowerCase(), passwordHash]
  );

  const token = jwt.sign({ userId: result.lastID, email: email.toLowerCase() }, env.jwtSecret, {
    expiresIn: "1d"
  });

  return res.status(201).json({
    message: "User registered",
    token,
    user: { id: result.lastID, name, email: email.toLowerCase(), birth_date: null }
  });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", errors: parsed.error.issues });
  }

  const { email, password } = parsed.data;
  const user = await get<UserRow>("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign({ userId: user.id, email: user.email }, env.jwtSecret, {
    expiresIn: "1d"
  });

  return res.json({
    message: "Login successful",
    token,
    user: toUserResponse(user)
  });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await get<UserRow>(
    "SELECT id, name, email, birth_date, password_hash, created_at FROM users WHERE id = ?",
    [req.user!.userId]
  );
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({ user: toUserResponse(user) });
});

authRouter.patch("/me", requireAuth, async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", errors: parsed.error.issues });
  }

  const hasName = Object.prototype.hasOwnProperty.call(parsed.data, "name");
  const hasBirthDate = Object.prototype.hasOwnProperty.call(parsed.data, "birthDate");
  if (!hasName && !hasBirthDate) {
    return res.status(400).json({ message: "Provide name or birthDate to update" });
  }

  const currentUser = await get<UserRow>(
    "SELECT id, name, email, birth_date, password_hash, created_at FROM users WHERE id = ?",
    [req.user!.userId]
  );
  if (!currentUser) {
    return res.status(404).json({ message: "User not found" });
  }

  await run("UPDATE users SET name = ?, birth_date = ? WHERE id = ?", [
    parsed.data.name ?? currentUser.name,
    hasBirthDate ? (parsed.data.birthDate ?? null) : currentUser.birth_date,
    req.user!.userId
  ]);
  const updated = await get<UserRow>(
    "SELECT id, name, email, birth_date, password_hash, created_at FROM users WHERE id = ?",
    [req.user!.userId]
  );

  if (!updated) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({ message: "Profile updated", user: toUserResponse(updated) });
});
