import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import axios from "axios";
import "./Chatbot.css";

export default function Chatbot({
  onClose,
  conversation_id,
  course_id,
  video_id,
}) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const userMessage = message.trim();

    if (!userMessage || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "human",
        content: userMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8000/course/video/question",
        {
          question: userMessage,
          conversation_id,
          course_id,
          video_id,
        },
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: response.data,
        },
      ]);
    } catch (error) {
      console.error("Chatbot error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content:
            error.response?.data?.detail ||
            "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-container">
      <header className="chat-header">
        <h2>AI Chat</h2>

        {onClose && (
          <button
            className="chat-close"
            onClick={onClose}
            aria-label="Close chat"
          >
            ✕
          </button>
        )}
      </header>

      <main className="messages">
        {messages.length === 0 && (
          <div className="welcome">
            <div className="ai-logo">✦</div>
            <h1>How can I help you?</h1>
            <p>Ask me anything about this video.</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message-row ${
              msg.role === "human" ? "human-row" : "ai-row"
            }`}
          >
            <div className="message">
              {msg.role === "ai" ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table({ children }) {
                      return (
                        <div className="table-wrapper">
                          <table>{children}</table>
                        </div>
                      );
                    },

                    code({ className, children, ...props }) {
                      const isBlock =
                        /language-/.test(className || "") ||
                        String(children).includes("\n");

                      return isBlock ? (
                        <pre className="code-block">
                          <code className={className} {...props}>
                            {children}
                          </code>
                        </pre>
                      ) : (
                        <code className="inline-code" {...props}>
                          {children}
                        </code>
                      );
                    },

                    a({ children, ...props }) {
                      return (
                        <a {...props} target="_blank" rel="noopener noreferrer">
                          {children}
                        </a>
                      );
                    },
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="message-row ai-row">
            <div className="message typing">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
      </main>

      <div className="input-wrapper">
        <div className="input-box">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message AI..."
            rows={1}
            disabled={loading}
          />

          <button onClick={sendMessage} disabled={!message.trim() || loading}>
            ↑
          </button>
        </div>

        <p>AI can make mistakes. Check important information.</p>
      </div>
    </div>
  );
}
