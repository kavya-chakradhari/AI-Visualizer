import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import apiRouter from "./api/index.js";
import {
  authMiddleware,
  errorHandler,
  notFoundHandler,
  requestIdMiddleware,
} from "./middleware/index.js";
import { logger } from "./utils/index.js";

dotenv.config();

export const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;

// Global process exception handlers to prevent unhandled crashes
process.on("uncaughtException", (error: Error) => {
  logger.error("Uncaught Exception caught safely:", error.message);
});

process.on("unhandledRejection", (reason: unknown) => {
  logger.error("Unhandled Promise Rejection caught safely:", reason);
});

function buildCorsOriginChecker(rawOrigin: string | undefined) {
  const entries = (rawOrigin || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const allowAll = entries.includes("*");
  const exactOrigins = new Set(entries.filter((o) => !o.includes("*")));
  const wildcardRegexes = entries
    .filter((o) => o.includes("*"))
    .map((pattern) => {
      const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
      return new RegExp(`^${escaped}$`);
    });

  return (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) => {
    if (!origin || allowAll) {
      return callback(null, true);
    }
    const normalized = origin.trim().replace(/\/+$/, "");
    if (exactOrigins.has(normalized) || wildcardRegexes.some((re) => re.test(normalized))) {
      return callback(null, true);
    }
    return callback(new Error(`Origin '${origin}' not allowed by CORS`));
  };
}

// Middleware
app.use(
  cors({
    origin: buildCorsOriginChecker(process.env.CORS_ORIGIN),
    credentials: true,
  })
);
app.use(express.json());
app.use(requestIdMiddleware);
app.use(authMiddleware);

// Root info endpoint (useful for Render browser checks)
app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "ai-visualizer-backend", health: "/api/health" });
});

// Routes
app.use("/api", apiRouter);

// 404 Catch-all
app.use(notFoundHandler);

// Global Error Handler (must be last)
app.use(errorHandler);

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, "0.0.0.0", () => {
    logger.info(`Server running on http://localhost:${PORT}`);
    logger.info(`Health check available at http://localhost:${PORT}/api/health`);
  });
}

export default app;
