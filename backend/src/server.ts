import { app } from "./app.js";
import { env } from "./config/env.js";
import { initDb } from "./db/database.js";

const start = async (): Promise<void> => {
  await initDb();
  app.listen(env.port, () => {
    console.log(`Backend server running on http://localhost:${env.port}`);
  });
};

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
