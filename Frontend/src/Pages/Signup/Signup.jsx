import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import api from "../../api/api";
import "./Signup.css";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../../context/authSlice.js";

import { OtpVerifyBox } from "../../components/index.js";
import { signupSchema } from "../../../../shared/validation/signupSchema.js";

export default function Signup() {
  const [formData, setFormData] = useState({
    username: "",
    role: "",
    email: "",
    password: "",
  });

  const [openOtp, setOpenOtp] = useState(false);
  const [otpverified, setOtpVerified] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // SIGNUP MUTATION
  const signupMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post("/auth/signup", data);

      return res.data;
    },

    onSuccess: (data) => {
      toast.success(data.message);
      dispatch(login(data.newuser));

      setTimeout(() => {
        navigate("/");

        setFormData({
          username: "",
          email: "",
          password: "",
          role: "",
        });
      }, 2000);
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || "Signup Failed!");
    },
  });

  // SEND OTP MUTATION
  const sendOtpMutation = useMutation({
    mutationFn: async (email) => {
      const res = await api.post("/verification/send_otp", {
        email,
      });
      return res.data;
    },

    onSuccess: (data) => {
      if (data.success) {
        toast.success("OTP sent to your email. It expires in 5 minutes.");
        setOpenOtp(true);
      }
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to send OTP");
    },
  });

  // HANDLE INPUT CHANGE

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // VALIDATE SIGNUP FORM
  const validateForm = () => {
    const result = signupSchema.safeParse(formData);
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        toast.error(issue.message);
      });
      return false;
    }
    return true;
  };

  // HANDLE SIGNUP
  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!validateForm()) {
      return;
    }
    signupMutation.mutate(formData);
  };

  // HANDLE OTP VERIFY BUTTON
  const handleVerify = () => {
    if (!validateForm()) {
      return;
    }
    sendOtpMutation.mutate(formData.email);
  };

  // LOADING STATE
  const loading = signupMutation.isPending || sendOtpMutation.isPending;

  return (
    <>
      <div className="signup-container">
        <h2 className="signup-title">Sign up to create account</h2>

        <p>
          Already have an Account?&nbsp;
          <Link to="/auth/login">Login</Link>
        </p>

        <form onSubmit={handleSubmit} className="signup-form">
          <fieldset disabled={loading}>
            {/* Username */}
            <div className="signform-group">
              <label>Username : </label>

              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            {/* Role */}
            <div className="signform-group">
              <label>Role : </label>

              <select name="role" value={formData.role} onChange={handleChange}>
                <option value="">Select your role</option>

                <option value="User">User</option>

                <option value="Admin">Admin</option>
              </select>
            </div>

            {/* Email */}
            <div className="signform-group">
              <label>Email : </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* Password */}
            <div className="signform-group">
              <label>Password : </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            {/* Verify Button */}
            {!otpverified &&
              formData.email !== "" &&
              formData.username !== "" &&
              formData.password !== "" &&
              formData.role !== "" && (
                <button
                  type="button"
                  className="signup-btn"
                  onClick={handleVerify}
                  disabled={sendOtpMutation.isPending}
                >
                  {sendOtpMutation.isPending ? "Verifying..." : "Verify"}
                </button>
              )}

            {/* Signup Button */}
            {otpverified && (
              <button
                type="submit"
                className="signup-btn"
                disabled={signupMutation.isPending}
              >
                {signupMutation.isPending ? "Signup..." : "Signup"}
              </button>
            )}
          </fieldset>
        </form>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="colored"
          className="custom-toast-container"
          toastClassName="custom-toast"
          bodyClassName="custom-toast-body"
        />
      </div>

      <OtpVerifyBox
        open={openOtp}
        onClose={() => setOpenOtp(false)}
        onSuccess={() => {
          setOtpVerified(true);
          setOpenOtp(false);
        }}
        email={formData.email}
      />
    </>
  );
}
