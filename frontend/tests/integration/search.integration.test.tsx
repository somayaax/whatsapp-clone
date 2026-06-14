import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatList } from "../../src/components/chat/ChatList";
import type { ConversationListItem } from "../../src/stores/chatStore";
import type { User } from "../../src/stores/authStore";

const conversations: ConversationListItem[] = [
  {
    id: "c1",
    participant: { id: "bob", identifier: "bob", displayName: "Bob" },
    lastMessagePreview: "Hey",
    lastMessageAt: "2026-06-14T09:00:00.000Z",
  },
];

const users: User[] = [{ id: "carol", identifier: "carol", displayName: "Carol" }];

describe("Search in Chats header", () => {
  it("renders an always-visible search bar", () => {
    render(<ChatList conversations={conversations} onSelect={vi.fn()} />);
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
  });

  it("reports query changes for remote user discovery", async () => {
    const onSearchChange = vi.fn();
    render(
      <ChatList conversations={conversations} onSelect={vi.fn()} onSearchChange={onSearchChange} />
    );
    await userEvent.type(screen.getByRole("searchbox"), "ca");
    expect(onSearchChange).toHaveBeenLastCalledWith("ca");
  });

  it("shows a discovered-users section when users are provided", () => {
    render(
      <ChatList
        conversations={conversations}
        users={users}
        onSelect={vi.fn()}
        onSelectUser={vi.fn()}
      />
    );
    expect(screen.getByText("Carol")).toBeInTheDocument();
  });

  it("opens a thread when a discovered user is selected", async () => {
    const onSelectUser = vi.fn();
    render(
      <ChatList
        conversations={conversations}
        users={users}
        onSelect={vi.fn()}
        onSelectUser={onSelectUser}
      />
    );
    await userEvent.click(screen.getByText("Carol"));
    expect(onSelectUser).toHaveBeenCalledWith("carol");
  });
});
