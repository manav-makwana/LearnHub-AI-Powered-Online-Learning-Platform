import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";

import api from "../../api/api";
import "./VerifyOtpThenPassword.css";

export default function VerifyOtpThenPassword() {
  const userData = useSelector((state) => state.auth.userData);

  const { id: course_id } = useParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);

  const email = userData.email;
  const userid = userData._id;

  // 1. GET COURSE DETAILS
  const {
    data: courseinfo,
    isLoading: isCourseLoading,
    isError: isCourseError,
  } = useQuery({
    queryKey: ["course", course_id],

    queryFn: async () => {
      const res = await api.get(`/course/getcourse/${course_id}`);

      return res.data;
    },
    enabled: !!course_id,
    staleTime: 5 * 60 * 1000,
  });

  // 2. SEND OTP
  const sendOtpMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/verification/send_otp", {
        email,
      });
      return res.data;
    },

    onSuccess: (data) => {
      if (data.success) {
        alert("OTP sent to your email. It expires in 5 minutes.");

        setStep(2);
      }
    },

    onError: (error) => {
      console.log(error);

      alert(error.response?.data?.message || "Failed to send OTP");
    },
  });

  // 3. VERIFY OTP
  const verifyOtpMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/verification/verify_otp", {
        email,
        otp,
      });
      return res.data;
    },

    onSuccess: (data) => {
      if (data.success) {
        setOtpVerified(true);
        alert("OTP Verified");
      }
    },

    onError: (error) => {
      console.log(error);
      alert(error.response?.data?.message || "Invalid OTP");
    },
  });

  // 4. VERIFY PASSWORD + PURCHASE
  const purchaseMutation = useMutation({
    mutationFn: async () => {
      const passwordRes = await api.post("/verification/verify_password", {
        password,
        userid,
      });

      if (!passwordRes.data.success) {
        throw new Error(passwordRes.data.message || "Wrong Password");
      }

      const purchaseRes = await api.post(
        "/purchaseHistory/purchase/buycourse",
        {
          course_id,
          userid,
        },
      );

      if (!purchaseRes.data.success) {
        throw new Error(purchaseRes.data.message || "Course purchase failed");
      }

      await api.post(
        `/verification/sendCoursePurchaseEmail/${userid}/${course_id}`,
      );

      return purchaseRes.data;
    },

    onSuccess: (data) => {
      if (data.success) {
        alert("Purchased course successfully");

        navigate(`/showpage/${course_id}`);
      }
    },

    onError: (error) => {
      console.log(error);

      alert(
        error.response?.data?.message || error.message || "Purchase failed",
      );
    },
  });

  // LOADING STATE
  const loading =
    sendOtpMutation.isPending ||
    verifyOtpMutation.isPending ||
    purchaseMutation.isPending;

  // SEND OTP
  const sendOtp = () => {
    sendOtpMutation.mutate();
  };

  // VERIFY OTP
  const handleVerifyOtp = () => {
    if (!otp) {
      alert("Please enter OTP");
      return;
    }

    if (otp.length !== 6) {
      alert("OTP must be 6 digits");
      return;
    }

    verifyOtpMutation.mutate();
  };

  // VERIFY PASSWORD + PURCHASE
  const handleVerifyPassword = () => {
    if (!password) {
      alert("Please enter your password");
      return;
    }
    purchaseMutation.mutate();
  };

  // ENTER KEY - OTP
  const handleKeyDownForOtp = (e) => {
    if (e.key === "Enter") {
      handleVerifyOtp();
    }
  };

  // ENTER KEY - PASSWORD
  const handleKeyDownForPassword = (e) => {
    if (e.key === "Enter") {
      handleVerifyPassword();
    }
  };

  // COURSE LOADING
  if (isCourseLoading) {
    return (
      <div className="verify-page">
        <div className="verify-card">
          <h3>Loading course...</h3>
        </div>
      </div>
    );
  }

  // COURSE ERROR
  if (isCourseError) {
    return (
      <div className="verify-page">
        <div className="verify-card">
          <h3>Failed to load course.</h3>

          <button className="secondary-btn" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // UI
  return (
    <div className="verify-page">
      <div className="verify-card">
        {/* Header */}
        <div className="verify-header">
          <h2>Secure Purchase</h2>

          <p>Complete verification to buy this course.</p>
        </div>

        {/* Progress */}
        <div className="progress">
          <div className={`step ${step >= 1 ? "active" : ""}`}>
            <span>1</span>
            <p>Course</p>
          </div>

          <div className="line"></div>

          <div className={`step ${step >= 2 ? "active" : ""}`}>
            <span>2</span>
            <p>OTP</p>
          </div>

          <div className="line"></div>

          <div className={`step ${step >= 3 ? "active" : ""}`}>
            <span>3</span>
            <p>Password</p>
          </div>
        </div>

        {/* =================================================
            STEP 1 - COURSE
        ================================================= */}

        {step === 1 && (
          <div className="course-box">
            <img
              src={
                courseinfo?.image
                  ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${courseinfo.image}`
                  : ""
              }
              alt={courseinfo?.title || "Course"}
              className="course-img"
            />

            <h3>{courseinfo?.title}</h3>

            <p className="desc">{courseinfo?.description}</p>

            <div className="course-details">
              <div>
                <small>Category</small>

                <strong>{courseinfo?.category}</strong>
              </div>

              <div>
                <small>Topic</small>

                <strong>{courseinfo?.mainContent}</strong>
              </div>
            </div>

            <div className="price-box">
              <span className="original">₹{courseinfo?.Oprice}</span>

              <span className="discount">₹{courseinfo?.Dprice}</span>
            </div>

            <button
              className="primary-btn"
              onClick={sendOtp}
              disabled={loading}
            >
              {sendOtpMutation.isPending ? "Sending OTP..." : "Buy Course"}
            </button>

            <button
              className="secondary-btn"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Buy Later
            </button>
          </div>
        )}

        {/* =================================================
            STEP 2 - OTP
        ================================================= */}

        {step === 2 && (
          <div className="step-box">
            <h3>Email Verification</h3>

            <input
              type="text"
              maxLength={6}
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => {
                const value = e.target.value;

                if (/^\d*$/.test(value)) {
                  setOtp(value);
                }
              }}
              onKeyDown={handleKeyDownForOtp}
              disabled={verifyOtpMutation.isPending}
            />

            <button
              className="primary-btn"
              disabled={otpVerified || verifyOtpMutation.isPending}
              onClick={handleVerifyOtp}
            >
              {verifyOtpMutation.isPending
                ? "Verifying..."
                : otpVerified
                  ? "OTP Verified"
                  : "Verify OTP"}
            </button>

            <button
              className="success-btn"
              disabled={!otpVerified}
              onClick={() => setStep(3)}
            >
              Continue
            </button>
          </div>
        )}

        {/* =================================================
            STEP 3 - PASSWORD
        ================================================= */}

        {step === 3 && (
          <div className="step-box">
            <h3>Password Verification</h3>

            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDownForPassword}
              disabled={purchaseMutation.isPending}
            />

            <button
              className="primary-btn"
              onClick={handleVerifyPassword}
              disabled={purchaseMutation.isPending}
            >
              {purchaseMutation.isPending
                ? "Processing Purchase..."
                : "Verify Password"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
