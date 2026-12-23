import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { api_fastapi } from "../../api/api";
import "./Notes.css";

export default function Notes() {
  const { course_id, video_id } = useParams();
  const navigate = useNavigate();

  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api_fastapi.post("/course/video/note", {
          course_id,
          video_id,
        });

        setNotes(res.data);
      } catch (err) {
        console.error("Notes error:", err);

        setError(
          err.response?.data?.detail ||
            "Unable to load notes. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, [course_id, video_id]);

  const handleDownload = () => {
    const blob = new Blob([notes], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "course-notes.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="study-page">
      <header className="study-header">
        <button className="study-back-btn" onClick={() => navigate(-1)}>
          ← Back to Course
        </button>

        <div className="study-header-content">
          <div>
            <span className="study-label">LEARNHUB STUDY MATERIAL</span>
            <h1>Detailed Lecture Notes</h1>
            <p>
              Study detailed explanations and important points from this
              lecture.
            </p>
          </div>

          <button
            className="study-download-btn"
            onClick={handleDownload}
            disabled={!notes || loading}
          >
            ↓ Download Notes
          </button>
        </div>
      </header>

      <main className="study-content">
        {loading ? (
          <div className="study-loading">
            <div className="study-spinner"></div>
            <h3>Preparing Your Notes</h3>
            <p>Please wait while we prepare your lecture notes.</p>
          </div>
        ) : error ? (
          <div className="study-error">
            <h3>Unable to load notes</h3>
            <p>{error}</p>

            <button onClick={() => window.location.reload()}>Try Again</button>
          </div>
        ) : (
          <article className="study-document">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{notes}</ReactMarkdown>
          </article>
        )}
      </main>
    </div>
  );
}
