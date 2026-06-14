import { Message, toMessageDTO, type MessageDTO } from "../models/Message.js";
import { assertParticipant } from "./conversationService.js";
import { HttpError } from "../middleware/errorHandler.js";

export interface SendMessageInput {
  conversationId: string;
  senderId: string;
  content: string;
}

export interface SendMessageResult {
  message: MessageDTO;
  participantIds: string[];
}

export async function sendMessage(input: SendMessageInput): Promise<SendMessageResult> {
  const trimmed = (input.content ?? "").trim();
  if (!trimmed) {
    throw new HttpError(400, "VALIDATION_ERROR", "Message content cannot be empty");
  }
  if (trimmed.length > 4000) {
    throw new HttpError(400, "VALIDATION_ERROR", "Message content exceeds 4000 characters");
  }

  const conversation = await assertParticipant(input.conversationId, input.senderId);

  const message = await Message.create({
    conversationId: conversation._id,
    senderId: input.senderId,
    content: trimmed,
    status: "sent",
  });

  conversation.lastMessageAt = message.createdAt;
  conversation.lastMessagePreview = trimmed.slice(0, 120);
  await conversation.save();

  return {
    message: toMessageDTO(message),
    participantIds: conversation.participantIds.map(String),
  };
}

export async function listMessages(conversationId: string, userId: string): Promise<MessageDTO[]> {
  await assertParticipant(conversationId, userId);
  const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
  return messages.map(toMessageDTO);
}
