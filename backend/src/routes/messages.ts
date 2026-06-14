import { Router } from "express";
import { z } from "zod";
import { listMessages, sendMessage } from "../services/messageService.js";
import { broadcastNewMessage } from "../ws/events.js";
import { HttpError } from "../middleware/errorHandler.js";

const sendSchema = z.object({
  content: z.string().min(1).max(4000),
});

// mergeParams so :conversationId from the parent router is available.
export const messagesRouter = Router({ mergeParams: true });

messagesRouter.get("/", async (req, res, next) => {
  try {
    const { conversationId } = req.params as { conversationId: string };
    const messages = await listMessages(conversationId, req.userId!);
    res.json(messages);
  } catch (err) {
    next(err);
  }
});

messagesRouter.post("/", async (req, res, next) => {
  try {
    const { conversationId } = req.params as { conversationId: string };
    const parsed = sendSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Message content cannot be empty");
    }
    const { message, participantIds } = await sendMessage({
      conversationId,
      senderId: req.userId!,
      content: parsed.data.content,
    });
    // REST send also triggers real-time delivery.
    broadcastNewMessage(participantIds, message);
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
});
