import Redis from "ioredis";
import { config } from "./index.js";
import { logger } from "../utils/logger.js";

let client: Redis | null = null;

export function getRedis(): Redis {
  if (!client) {
    client = new Redis(config.redisUrl, {
      lazyConnect: false,
      maxRetriesPerRequest: 3,
    });
    client.on("connect", () => logger.info("Redis connected"));
    client.on("error", (err) => logger.error({ err }, "Redis error"));
  }
  return client;
}

export async function disconnectRedis(): Promise<void> {
  if (client) {
    await client.quit();
    client = null;
    logger.info("Redis disconnected");
  }
}
