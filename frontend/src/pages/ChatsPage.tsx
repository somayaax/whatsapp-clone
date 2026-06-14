import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChatList } from "../components/chat/ChatList";
import { ChatThread } from "../components/chat/ChatThread";
import { MobileShell } from "../components/layout/MobileShell";
import { DesktopShell } from "../components/layout/DesktopShell";
import { useChatStore } from "../stores/chatStore";
import { useAuthStore } from "../stores/authStore";
import { useWebSocket } from "../hooks/useWebSocket";
import { useIsDesktop } from "../hooks/useMediaQuery";
import styles from "./ChatsPage.module.css";

function ActiveThread({ conversationId, onBack }: { conversationId: string; onBack?: () => void }) {
  const user = useAuthStore((s) => s.user);
  const openConversation = useChatStore((s) => s.openConversation);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const messages = useChatStore((s) => s.messagesByConversation[conversationId] ?? []);
  const conversation = useChatStore((s) => s.conversations.find((c) => c.id === conversationId));

  useEffect(() => {
    void openConversation(conversationId);
  }, [conversationId, openConversation]);

  if (!user) return null;

  return (
    <ChatThread
      messages={messages}
      currentUserId={user.id}
      participant={conversation?.participant}
      onSend={(content) => void sendMessage(conversationId, content)}
      onBack={onBack}
    />
  );
}

function EmptyThread() {
  return (
    <div className={styles.placeholder}>
      <p className={styles.placeholderTitle}>WhatsApp Clone</p>
      <p className={styles.placeholderHint}>Select a conversation to start messaging.</p>
    </div>
  );
}

export default function ChatsPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();

  const conversations = useChatStore((s) => s.conversations);
  const loadConversations = useChatStore((s) => s.loadConversations);
  const userResults = useChatStore((s) => s.userResults);
  const searchUsers = useChatStore((s) => s.searchUsers);
  const clearSearch = useChatStore((s) => s.clearSearch);
  const createConversation = useChatStore((s) => s.createConversation);

  useWebSocket();

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  const handleSelect = (id: string) => {
    clearSearch();
    navigate(`/chats/${id}`);
  };

  const handleSearchChange = (query: string) => {
    void searchUsers(query);
  };

  const handleSelectUser = async (userId: string) => {
    const conversation = await createConversation(userId);
    clearSearch();
    navigate(`/chats/${conversation.id}`);
  };

  const list = (
    <ChatList
      conversations={conversations}
      onSelect={handleSelect}
      activeConversationId={conversationId ?? null}
      users={userResults}
      onSelectUser={(userId) => void handleSelectUser(userId)}
      onSearchChange={handleSearchChange}
    />
  );

  if (isDesktop) {
    return (
      <DesktopShell
        sidebar={list}
        main={conversationId ? <ActiveThread conversationId={conversationId} /> : <EmptyThread />}
      />
    );
  }

  // Mobile: show either the list or the active thread (not both).
  return (
    <MobileShell>
      {conversationId ? (
        <ActiveThread conversationId={conversationId} onBack={() => navigate("/chats")} />
      ) : (
        list
      )}
    </MobileShell>
  );
}
