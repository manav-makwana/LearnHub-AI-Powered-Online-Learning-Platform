import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { api_fastapi } from "../../api/api";
import "./Summary.css";

export default function Summary() {
  const { course_id, video_id } = useParams();
  const navigate = useNavigate();

  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api_fastapi.post("/course/video/summary", {
          course_id,
          video_id,
        });

        setSummary(res.data);
      } catch (err) {
        console.error("Summary error:", err);

        setError(
          err.response?.data?.detail ||
            "Unable to load summary. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [course_id, video_id]);

  const handleDownload = () => {
    const blob = new Blob([summary], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "course-summary.txt";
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
            <h1>Video Summary</h1>
            <p>Review the important concepts covered in this lecture.</p>
          </div>

          <button
            className="study-download-btn"
            onClick={handleDownload}
            disabled={!summary || loading}
          >
            ↓ Download Summary
          </button>
        </div>
      </header>

      <main className="study-content">
        {loading ? (
          <div className="study-loading">
            <div className="study-spinner"></div>
            <h3>Generating Summary</h3>
            <p>Please wait while we prepare your lecture summary.</p>
          </div>
        ) : error ? (
          <div className="study-error">
            <h3>Unable to load summary</h3>
            <p>{error}</p>

            <button onClick={() => window.location.reload()}>Try Again</button>
          </div>
        ) : (
          <article className="study-document">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>
          </article>
        )}
      </main>
    </div>
  );
}
