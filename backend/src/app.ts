import express from "express";
import cors from "cors";
import morgan from "morgan";
import { authRouter } from "./modules/auth/auth.routes.js";
import { blogRouter } from "./modules/blog/blog.routes.js";

export const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/blogs", blogRouter);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({
    message: "Internal server error",
    error: error.message
  });
});
