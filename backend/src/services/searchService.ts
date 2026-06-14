import { Types } from "mongoose";
import { User, toUserPublic, type UserPublic } from "../models/User.js";
import {
  listConversationsForUser,
  type ConversationListItem,
} from "./conversationService.js";

export interface SearchResult {
  conversations: ConversationListItem[];
  users: UserPublic[];
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Dual search (FR-008/FR-009):
 *  - `conversations`: existing threads whose partner matches the query
 *  - `users`: registered users matching the query with NO existing thread,
 *    excluding the current user (dedupe per spec edge cases)
 */
export async function search(userId: string, rawQuery: string): Promise<SearchResult> {
  const query = rawQuery.trim();
  if (!query) {
    return { conversations: [], users: [] };
  }

  const regex = new RegExp(escapeRegex(query), "i");

  const allConversations = await listConversationsForUser(userId);
  const conversations = allConversations.filter(
    (c) => regex.test(c.participant.displayName) || regex.test(c.participant.identifier)
  );

  // Partners we already have a conversation with (any match or not) → excluded from discovery.
  const existingPartnerIds = allConversations.map((c) => c.participant.id);
  const excludeIds = [userId, ...existingPartnerIds]
    .filter((id) => Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id));

  const matchedUsers = await User.find({
    _id: { $nin: excludeIds },
    $or: [{ identifier: regex }, { displayName: regex }],
  }).limit(20);

  return {
    conversations,
    users: matchedUsers.map(toUserPublic),
  };
}
