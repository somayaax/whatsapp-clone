import { createServer } from "node:http";
import { createApp } from "./app.js";
import { config } from "./config/index.js";
import { connectDatabase } from "./config/database.js";
import { getRedis } from "./config/redis.js";
import { attachWebSocketServer } from "./ws/gateway.js";
import { logger } from "./utils/logger.js";

async function bootstrap(): Promise<void> {
  await connectDatabase();
  getRedis();

  const app = createApp();
  const httpServer = createServer(app);

  attachWebSocketServer(httpServer);

  httpServer.listen(config.port, () => {
    logger.info(`API listening on http://localhost:${config.port}`);
  });

  const shutdown = () => {
    logger.info("Shutting down");
    httpServer.close(() => process.exit(0));
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

bootstrap().catch((err) => {
  logger.error({ err }, "Failed to start server");
  process.exit(1);
});
