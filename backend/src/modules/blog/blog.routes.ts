import { Router } from "express";
import { z } from "zod";
import { all, get, run } from "../../db/database.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

type BlogRow = {
  id: number;
  title: string;
  content: string;
  author_id: number;
  author_name: string;
  author_email: string;
  created_at: string;
  updated_at: string;
};

const createBlogSchema = z.object({
  title: z.string().trim().min(3),
  content: z.string().trim().min(10)
});

const updateBlogSchema = z.object({
  title: z.string().trim().min(3).optional(),
  content: z.string().trim().min(10).optional()
});

const listBlogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  q: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value === "" ? undefined : value))
});

export const blogRouter = Router();

blogRouter.get("/", async (req, res) => {
  const parsed = listBlogsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid query", errors: parsed.error.issues });
  }

  const { page, limit, q } = parsed.data;
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const filterParams: unknown[] = [];
  if (q) {
    const pattern = `%${q.replace(/%/g, "\\%").replace(/_/g, "\\_")}%`;
    conditions.push("(b.title LIKE ? ESCAPE '\\' OR b.content LIKE ? ESCAPE '\\')");
    filterParams.push(pattern, pattern);
  }
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRow = await get<{ total: number }>(
    `SELECT COUNT(*) AS total FROM blogs b ${whereClause}`,
    filterParams
  );
  const total = countRow?.total ?? 0;

  const blogs = await all<BlogRow>(
    `SELECT b.id, b.title, b.content, b.author_id, b.created_at, b.updated_at,
            u.name AS author_name, u.email AS author_email
     FROM blogs b
     INNER JOIN users u ON b.author_id = u.id
     ${whereClause}
     ORDER BY b.created_at DESC
     LIMIT ? OFFSET ?`,
    [...filterParams, limit, offset]
  );

  res.json({
    blogs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0
    }
  });
});

blogRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid blog id" });
  }

  const blog = await get<BlogRow>(
    `SELECT b.id, b.title, b.content, b.author_id, b.created_at, b.updated_at,
            u.name AS author_name, u.email AS author_email
     FROM blogs b
     INNER JOIN users u ON b.author_id = u.id
     WHERE b.id = ?`,
    [id]
  );

  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }

  return res.json({ blog });
});

blogRouter.post("/", requireAuth, async (req, res) => {
  const parsed = createBlogSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", errors: parsed.error.issues });
  }

  const userId = req.user!.userId;
  const { title, content } = parsed.data;
  const result = await run("INSERT INTO blogs (title, content, author_id) VALUES (?, ?, ?)", [
    title,
    content,
    userId
  ]);

  return res.status(201).json({ message: "Blog created", blogId: result.lastID });
});

blogRouter.put("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid blog id" });
  }

  const parsed = updateBlogSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", errors: parsed.error.issues });
  }

  if (!parsed.data.title && !parsed.data.content) {
    return res.status(400).json({ message: "Provide title or content to update" });
  }

  const blog = await get<{ id: number; author_id: number; title: string; content: string }>(
    "SELECT id, author_id, title, content FROM blogs WHERE id = ?",
    [id]
  );
  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }
  if (blog.author_id !== req.user!.userId) {
    return res.status(403).json({ message: "You can update only your own blog" });
  }

  const nextTitle = parsed.data.title ?? blog.title;
  const nextContent = parsed.data.content ?? blog.content;

  await run("UPDATE blogs SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [
    nextTitle,
    nextContent,
    id
  ]);

  return res.json({ message: "Blog updated" });
});

blogRouter.delete("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid blog id" });
  }

  const blog = await get<{ id: number; author_id: number }>("SELECT id, author_id FROM blogs WHERE id = ?", [
    id
  ]);
  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }
  if (blog.author_id !== req.user!.userId) {
    return res.status(403).json({ message: "You can delete only your own blog" });
  }

  await run("DELETE FROM blogs WHERE id = ?", [id]);
  return res.json({ message: "Blog deleted" });
});
