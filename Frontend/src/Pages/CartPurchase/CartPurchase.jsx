import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import api from "../../api/api";
import "./CartPurchase.css";

export default function CartPurchase() {
  const userData = useSelector((state) => state.auth.userData);

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);

  const navigate = useNavigate();

  const email = userData?.email;
  const userid = userData?._id;

  // SEND OTP
  const sendOtpMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/verification/send_otp", {
        email,
      });

      if (!res.data.success) {
        throw new Error("Failed to send OTP");
      }

      return res.data;
    },

    onSuccess: () => {
      alert("OTP sent to your email. It expires in 5 minutes.");
    },

    onError: (error) => {
      alert(error.response?.data?.message || "Failed to send OTP");
    },
  });

  // Send OTP when page opens
  useEffect(() => {
    if (email) {
      sendOtpMutation.mutate();
    }
  }, [email]);

  // VERIFY OTP
  const verifyOtpMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/verification/verify_otp", {
        email,
        otp,
      });

      if (!res.data.success) {
        throw new Error(res.data.message || "Invalid OTP");
      }

      return res.data;
    },

    onSuccess: () => {
      setOtpVerified(true);
      alert("OTP Verified");
    },

    onError: (error) => {
      alert(error.response?.data?.message || "Invalid OTP");
    },
  });

  // PURCHASE
  const purchaseMutation = useMutation({
    mutationFn: async () => {
      // 1. Verify password
      const passwordRes = await api.post("/verification/verify_password", {
        password,
        userid,
      });

      if (!passwordRes.data.success) {
        throw new Error("Wrong Password");
      }

      // 2. Purchase cart
      const purchaseRes = await api.post(
        "/purchaseHistory/purchase/cartPurchase",
        {
          userid,
        },
      );

      if (!purchaseRes.data.success) {
        throw new Error("Purchase failed");
      }

      // 3. Send email
      await api.post(`/verification/sendCoursePurchaseEmailCart/${userid}`);

      // 4. Remove cart
      await api.delete(`/cart/removecart/${userid}`);

      return purchaseRes.data;
    },

    onSuccess: () => {
      alert("Course purchased successfully.");
      navigate("/explore");
    },

    onError: (error) => {
      alert(
        error.response?.data?.message || error.message || "Purchase failed",
      );
    },
  });
  
  // HANDLERS
  const handleVerifyOtp = () => {
    if (!otp) {
      alert("Enter OTP");
      return;
    }

    verifyOtpMutation.mutate();
  };

  const handleVerifyPassword = () => {
    if (!password) {
      alert("Enter password");
      return;
    }

    purchaseMutation.mutate();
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

  const loading =
    sendOtpMutation.isPending ||
    verifyOtpMutation.isPending ||
    purchaseMutation.isPending;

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

        <button
          className="button"
          onClick={handleVerifyOtp}
          disabled={loading || verifyOtpMutation.isPending}
        >
          {verifyOtpMutation.isPending ? "Verifying..." : "Verify OTP"}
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
              disabled={loading || purchaseMutation.isPending}
            >
              {purchaseMutation.isPending
                ? "Processing..."
                : "Complete Purchase"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
