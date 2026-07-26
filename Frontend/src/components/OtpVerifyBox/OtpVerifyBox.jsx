import { useEffect, useRef, useState } from "react";
import api from "../../api/api";
import "./OtpVerifyBox.css";

export default function OtpVerifyBox({ open, onClose, onSuccess, email }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [open]);

  const closeModal = () => {
    setOtp(["", "", "", "", "", ""]);
    setError("");
    onClose();
  };

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const finalOtp = otp.join("");

    if (finalOtp.length !== 6) {
      setError("Enter full OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/verification/verify_otp", {
        email,
        otp: finalOtp,
      });

      if (res.data.success) {
        closeModal();
        onSuccess();
      }
    } catch (error) {
      setError("Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div onClick={closeModal} className="otp-overlay">
      <div onClick={(e) => e.stopPropagation()} className="otp-modal">
        <h2 className="otp-title">Verify OTP</h2>

        <div className="otp-input-group">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleBackspace(e, index)}
              className="otp-input"
            />
          ))}
        </div>

        {error && <p className="otp-error">{error}</p>}

        <div className="otp-actions">
          <button onClick={closeModal} className="otp-back-btn">
            Back
          </button>

          <button
            onClick={handleVerify}
            disabled={loading}
            className="otp-verify-btn"
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
        </div>
      </div>
    </div>
  );
}
