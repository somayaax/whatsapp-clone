import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config/index.js";
import { httpLogger } from "./middleware/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.js";
import { conversationsRouter } from "./routes/conversations.js";
import { usersRouter } from "./routes/users.js";

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: config.corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(cookieParser());

  if (config.env !== "test") {
    app.use(httpLogger);
  }

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/v1/auth", authRouter); // US1
  app.use("/api/v1/conversations", conversationsRouter); // US2/US3
  app.use("/api/v1/users", usersRouter); // US4

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
