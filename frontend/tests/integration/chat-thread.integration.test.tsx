import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatThread } from "../../src/components/chat/ChatThread";
import type { Message } from "../../src/stores/chatStore";

const messages: Message[] = [
  {
    id: "m1",
    conversationId: "c1",
    senderId: "me",
    content: "Hello Bob",
    status: "read",
    createdAt: "2026-06-14T10:00:00.000Z",
  },
  {
    id: "m2",
    conversationId: "c1",
    senderId: "bob",
    content: "Hi Alice",
    status: "sent",
    createdAt: "2026-06-14T10:01:00.000Z",
  },
];

describe("ChatThread", () => {
  it("renders message bubbles in order", () => {
    render(
      <ChatThread
        messages={messages}
        currentUserId="me"
        participant={{ id: "bob", identifier: "bob", displayName: "Bob" }}
        onSend={vi.fn()}
      />
    );
    expect(screen.getByText("Hello Bob")).toBeInTheDocument();
    expect(screen.getByText("Hi Alice")).toBeInTheDocument();
  });

  it("renders a compose input and send button", () => {
    render(
      <ChatThread
        messages={messages}
        currentUserId="me"
        participant={{ id: "bob", identifier: "bob", displayName: "Bob" }}
        onSend={vi.fn()}
      />
    );
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /send/i })).toBeInTheDocument();
  });

  it("calls onSend with typed content", async () => {
    const onSend = vi.fn();
    render(
      <ChatThread
        messages={messages}
        currentUserId="me"
        participant={{ id: "bob", identifier: "bob", displayName: "Bob" }}
        onSend={onSend}
      />
    );

    await userEvent.type(screen.getByRole("textbox"), "New message");
    await userEvent.click(screen.getByRole("button", { name: /send/i }));

    expect(onSend).toHaveBeenCalledWith("New message");
  });

  it("does not send empty/whitespace content", async () => {
    const onSend = vi.fn();
    render(
      <ChatThread
        messages={messages}
        currentUserId="me"
        participant={{ id: "bob", identifier: "bob", displayName: "Bob" }}
        onSend={onSend}
      />
    );

    await userEvent.type(screen.getByRole("textbox"), "   ");
    await userEvent.click(screen.getByRole("button", { name: /send/i }));

    expect(onSend).not.toHaveBeenCalled();
  });
});
