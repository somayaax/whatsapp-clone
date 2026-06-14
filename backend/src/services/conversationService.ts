import { Types } from "mongoose";
import {
  Conversation,
  type ConversationDocument,
  type ConversationHydrated,
} from "../models/Conversation.js";
import { User, toUserPublic, type UserPublic } from "../models/User.js";
import { HttpError } from "../middleware/errorHandler.js";

export interface ConversationListItem {
  id: string;
  participant: UserPublic;
  lastMessagePreview: string | null;
  lastMessageAt: string;
}

function sortPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

export function otherParticipantId(conversation: ConversationDocument, userId: string): string {
  const found = conversation.participantIds.map(String).find((id) => id !== userId);
  return found ?? userId;
}

export async function getOrCreateConversation(
  userId: string,
  otherUserId: string
): Promise<{ conversation: ConversationHydrated; created: boolean; participant: UserPublic }> {
  if (userId === otherUserId) {
    throw new HttpError(400, "SELF_CONVERSATION", "Cannot start a conversation with yourself");
  }

  const other = await User.findById(otherUserId).catch(() => null);
  if (!other) {
    throw new HttpError(404, "USER_NOT_FOUND", "User not found");
  }

  const [lo, hi] = sortPair(userId, otherUserId);
  const pairKey = `${lo}_${hi}`;
  const participantIds = [new Types.ObjectId(lo), new Types.ObjectId(hi)];

  let created = false;
  let conversation = await Conversation.findOne({ pairKey });
  if (!conversation) {
    try {
      conversation = await Conversation.create({
        participantIds,
        pairKey,
        lastMessageAt: new Date(),
      });
      created = true;
    } catch (err) {
      // Concurrent create → unique index violation; fetch the winner.
      conversation = await Conversation.findOne({ pairKey });
      if (!conversation) throw err;
    }
  }

  return { conversation, created, participant: toUserPublic(other) };
}

export async function assertParticipant(
  conversationId: string,
  userId: string
): Promise<ConversationHydrated> {
  const conversation = await Conversation.findById(conversationId).catch(() => null);
  if (!conversation) {
    throw new HttpError(404, "CONVERSATION_NOT_FOUND", "Conversation not found");
  }
  const isParticipant = conversation.participantIds.map(String).includes(userId);
  if (!isParticipant) {
    throw new HttpError(403, "FORBIDDEN", "Not a participant in this conversation");
  }
  return conversation;
}

export function toConversationListItem(
  conversation: ConversationDocument,
  participant: UserPublic
): ConversationListItem {
  return {
    id: String(conversation._id),
    participant,
    lastMessagePreview: conversation.lastMessagePreview ?? null,
    lastMessageAt: new Date(conversation.lastMessageAt).toISOString(),
  };
}

export async function listConversationsForUser(userId: string): Promise<ConversationListItem[]> {
  const conversations = await Conversation.find({
    participantIds: new Types.ObjectId(userId),
  }).sort({ lastMessageAt: -1 });

  const items = await Promise.all(
    conversations.map(async (conversation) => {
      const otherId = otherParticipantId(conversation, userId);
      const other = await User.findById(otherId);
      const participant: UserPublic = other
        ? toUserPublic(other)
        : { id: otherId, identifier: "unknown", displayName: "Unknown" };
      return toConversationListItem(conversation, participant);
    })
  );

  return items;
}
