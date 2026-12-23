import { createContext, useContext, useState } from "react";

const ChatbotContext = createContext(null);

export function ChatbotProvider({ children }) {
  const [conversation_id, setConversationId] = useState(() =>
    crypto.randomUUID(),
  );

  const newConversation = () => {
    setConversationId(crypto.randomUUID());
  };

  return (
    <ChatbotContext.Provider
      value={{
        conversation_id,
        setConversationId,
        newConversation,
      }}
    >
      {children}
    </ChatbotContext.Provider>
  );
}

export function useChatbot() {
  return useContext(ChatbotContext);
}
