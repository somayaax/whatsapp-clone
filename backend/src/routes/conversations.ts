import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import {
  getOrCreateConversation,
  listConversationsForUser,
  toConversationListItem,
} from "../services/conversationService.js";
import { messagesRouter } from "./messages.js";
import { HttpError } from "../middleware/errorHandler.js";

const createSchema = z.object({
  participantId: z.string().min(1),
});

export const conversationsRouter = Router();

conversationsRouter.use(requireAuth);

conversationsRouter.get("/", async (req, res, next) => {
  try {
    const items = await listConversationsForUser(req.userId!);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

conversationsRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "participantId is required");
    }
    const { conversation, created, participant } = await getOrCreateConversation(
      req.userId!,
      parsed.data.participantId
    );
    res.status(created ? 201 : 200).json(toConversationListItem(conversation, participant));
  } catch (err) {
    next(err);
  }
});

conversationsRouter.use("/:conversationId/messages", messagesRouter);
