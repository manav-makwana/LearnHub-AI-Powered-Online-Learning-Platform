import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./Universal_chatbot.css";
import { api_fastapi } from "../../api/api";

export default function Universal_chatbot({ conversation_id, onClose }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  // Auto scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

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
      const response = await api_fastapi.post("/chatbot/ask", {
        question: userMessage,
        conversation_id: conversation_id,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content:
            typeof response.data === "string"
              ? response.data
              : response.data.answer || response.data.response,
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

        <button
          className="chat-close"
          onClick={onClose}
          aria-label="Close chat"
        >
          ✕
        </button>
      </header>

      <main className="messages">
        {messages.length === 0 && (
          <div className="welcome">
            <div className="ai-logo">✦</div>
            <h1>How can I help you?</h1>
            <p>Ask me anything.</p>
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
                    img({ src, alt }) {
                      return (
                        <img
                          src={src}
                          alt={alt || "Course image"}
                          className="chat-course-image"
                          loading="lazy"
                        />
                      );
                    },
                  }}
                >
                  {msg.content || ""}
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

        <div ref={messagesEndRef} />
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
