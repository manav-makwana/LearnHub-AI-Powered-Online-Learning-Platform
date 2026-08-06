import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../../api/api";
import "./VerifyOtpThenPassword.css";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";

export default function VerifyOtpThenPassword() {
  const userData = useSelector((state) => state.auth.userData);
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [courseinfo, setCourseinfo] = useState({});
  const { id: course_id } = useParams();

  const email = userData.email;
  const userid = userData._id;
  const navigate = useNavigate();

  // fetch course detail
  const fetchcourseinfo = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/course/getcourse/${course_id}`);
      setCourseinfo(res.data);
    } catch (error) {
      setLoading(false);
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // useEffect ffor fetchcourse
  useEffect(() => {
    fetchcourseinfo();
  }, []);

  // send otp function
  const send_otp = async () => {
    try {
      setLoading(true);
      const res = await api.post("/verification/send_otp", { email });
      if (res.data.success) {
        alert("OTP sent to your email expire in 5 minutes");
        setStep(2);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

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
      const res = await api.post("/verification/verify_password", {
        password,
        userid,
      });

      if (res.data.success) {
        // purchase entry in DB
        const res = await api.post("/purchaseHistory/purchase/buycourse", {
          course_id,
          userid,
        });
        if (res.data.success) {
          alert(" purchased course successfully");
          navigate(`/showpage/${course_id}`);
        }
        await api.post(
          `/verification/sendCoursePurchaseEmail/${userid}/${course_id}`,
        );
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

        {step === 1 && (
          <div className="course-box">
            <img
              src={
                courseinfo.image
                  ? `${import.meta.env.VITE_CLOUDFRONT_URL}/${courseinfo.image}`
                  : ""
              }
              alt={courseinfo.title}
              className="course-img"
            />

            <h3>{courseinfo.title}</h3>

            <p className="desc">{courseinfo.description}</p>

            <div className="course-details">
              <div>
                <small>Category</small>
                <strong>{courseinfo.category}</strong>
              </div>

              <div>
                <small>Topic</small>
                <strong>{courseinfo.mainContent}</strong>
              </div>
            </div>

            <div className="price-box">
              <span className="original">₹{courseinfo.Oprice}</span>

              <span className="discount">₹{courseinfo.Dprice}</span>
            </div>

            <button
              className="primary-btn"
              onClick={send_otp}
              disabled={loading}
            >
              Buy Course
            </button>

            <button className="secondary-btn" onClick={() => navigate(-1)}>
              Buy Later
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="step-box">
            <h3>Email Verification</h3>

            <input
              type="text"
              maxLength={6}
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              onKeyDown={handleKeyDownForOtp}
            />

            <button
              className="primary-btn"
              disabled={otpVerified}
              onClick={handleVerifyOtp}
            >
              Verify OTP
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

        {step === 3 && (
          <div className="step-box">
            <h3>Password Verification</h3>

            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDownForPassword}
            />

            <button className="primary-btn" onClick={handleVerifyPassword}>
              Verify Password
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
