import { create } from "zustand";
import { api } from "../services/api";
import type { User } from "./authStore";

export type MessageStatus = "sent" | "delivered" | "read";

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  status: MessageStatus;
  createdAt: string;
  deliveredAt?: string;
  readAt?: string;
}

export interface ConversationListItem {
  id: string;
  participant: User;
  lastMessagePreview: string | null;
  lastMessageAt: string;
}

interface SearchResult {
  conversations: ConversationListItem[];
  users: User[];
}

interface ChatState {
  conversations: ConversationListItem[];
  activeConversationId: string | null;
  messagesByConversation: Record<string, Message[]>;
  userResults: User[];
  loadConversations: () => Promise<void>;
  openConversation: (conversationId: string) => Promise<void>;
  createConversation: (participantId: string) => Promise<ConversationListItem>;
  sendMessage: (conversationId: string, content: string) => Promise<void>;
  receiveMessage: (message: Message) => void;
  applyConversationUpdate: (update: {
    id: string;
    lastMessagePreview: string | null;
    lastMessageAt: string;
  }) => void;
  setActiveConversation: (conversationId: string | null) => void;
  searchUsers: (query: string) => Promise<void>;
  clearSearch: () => void;
}

function upsertMessage(list: Message[], message: Message): Message[] {
  const idx = list.findIndex((m) => m.id === message.id);
  if (idx >= 0) {
    const next = list.slice();
    next[idx] = message;
    return next;
  }
  return [...list, message].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messagesByConversation: {},
  userResults: [],

  loadConversations: async () => {
    const conversations = await api.get<ConversationListItem[]>("/conversations");
    set({ conversations });
  },

  openConversation: async (conversationId) => {
    set({ activeConversationId: conversationId });
    const messages = await api.get<Message[]>(`/conversations/${conversationId}/messages`);
    set((state) => ({
      messagesByConversation: { ...state.messagesByConversation, [conversationId]: messages },
    }));
  },

  createConversation: async (participantId) => {
    const conversation = await api.post<ConversationListItem>("/conversations", { participantId });
    set((state) => {
      const exists = state.conversations.some((c) => c.id === conversation.id);
      return {
        conversations: exists ? state.conversations : [conversation, ...state.conversations],
      };
    });
    return conversation;
  },

  sendMessage: async (conversationId, content) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const message = await api.post<Message>(`/conversations/${conversationId}/messages`, {
      content: trimmed,
    });
    get().receiveMessage(message);
  },

  receiveMessage: (message) => {
    set((state) => {
      const list = state.messagesByConversation[message.conversationId] ?? [];
      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [message.conversationId]: upsertMessage(list, message),
        },
      };
    });
  },

  applyConversationUpdate: (update) => {
    set((state) => {
      const conversations = state.conversations
        .map((c) =>
          c.id === update.id
            ? {
                ...c,
                lastMessagePreview: update.lastMessagePreview,
                lastMessageAt: update.lastMessageAt,
              }
            : c
        )
        .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
      return { conversations };
    });
  },

  setActiveConversation: (conversationId) => set({ activeConversationId: conversationId }),

  searchUsers: async (query) => {
    const q = query.trim();
    if (!q) {
      set({ userResults: [] });
      return;
    }
    try {
      const result = await api.get<SearchResult>(`/users/search?q=${encodeURIComponent(q)}`);
      set({ userResults: result.users });
    } catch {
      set({ userResults: [] });
    }
  },

  clearSearch: () => set({ userResults: [] }),
}));
