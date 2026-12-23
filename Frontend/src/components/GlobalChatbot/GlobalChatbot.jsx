import { useState } from "react";
import { Universal_chatbot } from "../index";
import { useChatbot } from "../../context/ChatbotContext";
import "./GlobalChatbot.css";

export default function GlobalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const { conversation_id, newConversation } = useChatbot();

  return (
    <>
      {/* Floating Ask AI Button */}
      <button
        className={`ask-ai-button ${isOpen ? "hide" : ""}`}
        onClick={() => setIsOpen(true)}
      >
        <span>✦</span>
        Ask AI
      </button>

      {/* Overlay */}
      <div
        className={`chatbot-overlay ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Right Side Drawer */}
      <aside className={`chatbot-drawer ${isOpen ? "open" : ""}`}>
        <Universal_chatbot
          conversation_id={conversation_id}
          onClose={() => setIsOpen(false)}
        />
      </aside>
    </>
  );
}
