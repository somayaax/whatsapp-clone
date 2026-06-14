import mongoose from "mongoose";
import { config } from "./index.js";
import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import { User } from "../models/User.js";
import { logger } from "../utils/logger.js";

/** Drop legacy indexes and align MongoDB with current Mongoose schemas. */
async function syncModelIndexes(): Promise<void> {
  await Promise.all([User.syncIndexes(), Conversation.syncIndexes(), Message.syncIndexes()]);
  logger.info("MongoDB indexes synced");
}

export async function connectDatabase(uri: string = config.mongoUri): Promise<typeof mongoose> {
  mongoose.set("strictQuery", true);
  const connection = await mongoose.connect(uri);
  logger.info("MongoDB connected");
  await syncModelIndexes();
  return connection;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  logger.info("MongoDB disconnected");
}
