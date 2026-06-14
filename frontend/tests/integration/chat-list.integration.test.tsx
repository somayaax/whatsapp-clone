import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatList } from "../../src/components/chat/ChatList";
import type { ConversationListItem } from "../../src/stores/chatStore";

const conversations: ConversationListItem[] = [
  {
    id: "c1",
    participant: { id: "bob", identifier: "bob", displayName: "Bob" },
    lastMessagePreview: "See you tomorrow",
    lastMessageAt: "2026-06-14T09:00:00.000Z",
  },
  {
    id: "c2",
    participant: { id: "carol", identifier: "carol", displayName: "Carol" },
    lastMessagePreview: "Thanks!",
    lastMessageAt: "2026-06-13T18:30:00.000Z",
  },
];

describe("ChatList", () => {
  it("renders a header search bar", () => {
    render(<ChatList conversations={conversations} onSelect={vi.fn()} />);
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
  });

  it("renders a row per conversation with name and preview", () => {
    render(<ChatList conversations={conversations} onSelect={vi.fn()} />);
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("See you tomorrow")).toBeInTheDocument();
    expect(screen.getByText("Carol")).toBeInTheDocument();
    expect(screen.getByText("Thanks!")).toBeInTheDocument();
  });

  it("shows an empty state with search guidance when there are no conversations", () => {
    render(<ChatList conversations={[]} onSelect={vi.fn()} />);
    expect(screen.getByText(/search/i)).toBeInTheDocument();
  });

  it("calls onSelect with the conversation id when a row is clicked", async () => {
    const onSelect = vi.fn();
    render(<ChatList conversations={conversations} onSelect={onSelect} />);

    await userEvent.click(screen.getByText("Bob"));
    expect(onSelect).toHaveBeenCalledWith("c1");
  });

  it("filters rows by the search query", async () => {
    render(<ChatList conversations={conversations} onSelect={vi.fn()} />);

    await userEvent.type(screen.getByRole("searchbox"), "carol");
    expect(screen.queryByText("Bob")).not.toBeInTheDocument();
    expect(screen.getByText("Carol")).toBeInTheDocument();
  });
});
