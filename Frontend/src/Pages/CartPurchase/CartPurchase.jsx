import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../../api/api";
import "./CartPurchase.css";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";

export default function CartPurchase() {
  const userData = useSelector((state) => state.auth.userData);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const { id: course_id } = useParams();

  const email = userData.email;
  const userid = userData._id;
  const navigate = useNavigate();

  // send otp function
  const sendOtp = async () => {
    try {
      setLoading(true);

      const res = await api.post("/verification/send_otp", {
        email,
      });

      if (res.data.success) {
        alert("OTP sent to your email. It expires in 5 minutes.");
      }
    } catch (error) {
      console.log(error);
      alert("Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    sendOtp();
  }, []);

  // handle verify otp
  const handleVerifyOtp = async () => {
    try {
      setLoading(true);
      const res = await api.post("/verification/verify_otp", { email, otp });
      if (res.data.success) {
        setOtpVerified(true);
        alert("OTP Verified");
      }
    } catch (err) {
      if (err.response) {
        alert(err.response.data.message || "Invalid OTP");
      } else {
        alert("Server error");
      }
    } finally {
      setLoading(false);
    }
  };

  // verify password
  const handleVerifyPassword = async () => {
    try {
      setLoading(true);

      // Verify Password
      const passwordRes = await api.post("/verification/verify_password", {
        password,
        userid,
      });

      if (!passwordRes.data.success) return;

      // Purchase Course
      const purchaseRes = await api.post(
        "/purchaseHistory/purchase/cartPurchase",
        {
          userid,
        },
      );

      if (purchaseRes.data.success) {
        // Remove from cart
        await api.post(`/verification/sendCoursePurchaseEmailCart/${userid}`);
        await api.delete(`/cart/removecart/${userid}`);
        alert("Course purchased successfully.");
        navigate(`/explore`);
      }
    } catch (err) {
      if (err.response) {
        alert(err.response.data.message || "Wrong Password");
      } else {
        alert("Server error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDownForOtp = (e) => {
    if (e.key === "Enter") {
      handleVerifyOtp();
    }
  };

  const handleKeyDownForPassword = (e) => {
    if (e.key === "Enter") {
      handleVerifyPassword();
    }
  };

  return (
    <div className="verify-container">
      <div className="verify-card">
        <h2 className="heading-main">Purchase Verification</h2>

        <p className="verify-text">
          We've sent a 6-digit OTP to your registered email.
        </p>

        <input
          type="text"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="verify-input"
          maxLength={6}
          onKeyDown={handleKeyDownForOtp}
        />

        <button className="button" onClick={handleVerifyOtp} disabled={loading}>
          {loading ? "Verifying..." : "Verify OTP"}
        </button>

        {otpVerified && (
          <div className="password-section">
            <input
              type="password"
              placeholder="Enter Account Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="verify-input"
              onKeyDown={handleKeyDownForPassword}
            />

            <button
              className="button purchase-btn"
              onClick={handleVerifyPassword}
              disabled={loading}
            >
              {loading ? "Processing..." : "Complete Purchase"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
