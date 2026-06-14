import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChatThread } from "../components/chat/ChatThread";
import { useChatStore } from "../stores/chatStore";
import { useAuthStore } from "../stores/authStore";
import { useWebSocket } from "../hooks/useWebSocket";

export default function ChatPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const openConversation = useChatStore((s) => s.openConversation);
  const loadConversations = useChatStore((s) => s.loadConversations);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const messages = useChatStore((s) =>
    conversationId ? (s.messagesByConversation[conversationId] ?? []) : []
  );
  const conversation = useChatStore((s) => s.conversations.find((c) => c.id === conversationId));

  useWebSocket();

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (conversationId) {
      void openConversation(conversationId);
    }
  }, [conversationId, openConversation]);

  if (!conversationId || !user) {
    return null;
  }

  return (
    <div style={{ height: "100vh" }}>
      <ChatThread
        messages={messages}
        currentUserId={user.id}
        participant={conversation?.participant}
        onSend={(content) => void sendMessage(conversationId, content)}
        onBack={() => navigate("/chats")}
      />
    </div>
  );
}
