import dotenv from "dotenv";

dotenv.config();

const parsePort = (value: string | undefined): number => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return 3001;
  }
  return parsed;
};

export const env = {
  port: parsePort(process.env.PORT),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  dbFile: process.env.DB_FILE || "./data/blog-app.db"
};
