
import "./NoInternetPage.css";

export default function NoInternetPage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="offline-page">
      <nav className="offline-navbar">
        <div className="offline-logo">
          <span className="logo-icon">L</span>
          <span>LearnHub</span>
        </div>
      </nav>

      <main className="offline-content">
        <div className="offline-illustration">
          <img
            src="/images/no-internet.png"
            alt="No internet connection"
          />
        </div>

        <div className="offline-text">
          <span className="offline-badge">
            <span className="offline-dot"></span>
            YOU ARE OFFLINE
          </span>

          <h1>No Internet Connection</h1>

          <p>
            Oops! It looks like you've lost your internet
            connection. Please check your Wi-Fi or mobile
            data and try again.
          </p>

          <button
            className="retry-button"
            onClick={handleRetry}
          >
            <span>↻</span>
            Try Again
          </button>

          <div className="offline-hint">
            <span>Check your connection</span>
            <span className="hint-divider">•</span>
            <span>Stay connected with LearnHub</span>
          </div>
        </div>
      </main>

      <footer className="offline-footer">
        © {new Date().getFullYear()} LearnHub. All rights reserved.
      </footer>
    </div>
  );
}