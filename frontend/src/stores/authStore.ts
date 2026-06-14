import { create } from "zustand";
import { api, ApiRequestError } from "../services/api";

export interface User {
  id: string;
  identifier: string;
  displayName: string;
  online?: boolean;
}

export interface SignUpInput {
  identifier: string;
  displayName: string;
  password: string;
}

export interface SignInInput {
  identifier: string;
  password: string;
}

interface AuthResponse {
  user: User;
}

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  signUp: (input: SignUpInput) => Promise<void>;
  signIn: (input: SignInInput) => Promise<void>;
  signOut: () => Promise<void>;
  loadSession: () => Promise<void>;
  clearError: () => void;
}

function messageFor(err: unknown): string {
  if (err instanceof ApiRequestError) {
    return err.message;
  }
  return "Something went wrong. Please try again.";
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",
  error: null,

  clearError: () => set({ error: null }),

  signUp: async (input) => {
    set({ status: "loading", error: null });
    try {
      const { user } = await api.post<AuthResponse>("/auth/register", input);
      set({ user, status: "authenticated", error: null });
    } catch (err) {
      set({ status: "unauthenticated", error: messageFor(err) });
      throw err;
    }
  },

  signIn: async (input) => {
    set({ status: "loading", error: null });
    try {
      const { user } = await api.post<AuthResponse>("/auth/login", input);
      set({ user, status: "authenticated", error: null });
    } catch (err) {
      set({ status: "unauthenticated", error: messageFor(err) });
      throw err;
    }
  },

  signOut: async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      set({ user: null, status: "unauthenticated", error: null });
    }
  },

  loadSession: async () => {
    set({ status: "loading" });
    try {
      const user = await api.get<User>("/auth/me");
      set({ user, status: "authenticated", error: null });
    } catch {
      set({ user: null, status: "unauthenticated" });
    }
  },
}));
