import { useState, useEffect, useRef } from "react";
import api from "../../api/api";
import "./PasswordVerifyBox.css";
import { useSelector } from "react-redux";

export default function PasswordVerifyBox({ open, onClose, onSuccess }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const userData = useSelector((state) => state.auth.userData);
  const userid = userData?._id;

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const closeModal = () => {
    setPassword("");
    setError("");
    onClose();
  };

  const handleVerify = async () => {
    if (!password.trim()) {
      setError("Password required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/verification/verify_password", {
        password,
        userid,
      });

      if (res.data.success) {
        closeModal();
        onSuccess();
      }
    } catch (error) {
      setError("Wrong Password");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleVerify();
    }
  };

  if (!open) return null;

  return (
    <div onClick={closeModal} className="password-overlay">
      <div onClick={(e) => e.stopPropagation()} className="password-modal">
        <h2 className="password-title">Verify Password</h2>

        <input
          ref={inputRef}
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={handleKeyDown}
          className="password-input"
        />

        {error && <p className="password-error">{error}</p>}

        <div className="password-actions">
          <button onClick={closeModal} className="password-back-btn">
            Back
          </button>

          <button
            onClick={handleVerify}
            disabled={loading}
            className="password-verify-btn"
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
        </div>
      </div>
    </div>
  );
}
