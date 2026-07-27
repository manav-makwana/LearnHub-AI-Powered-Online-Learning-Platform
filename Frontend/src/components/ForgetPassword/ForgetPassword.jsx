import "./ForgetPassword.css";
import { useState } from "react";
import api from "../../api/api";
import { emailSchema, passwordSchema } from "../../../../shared/validation/passwordSchema";

export default function ForgetPassword({ handleforgetpass }) {
  const [step1, setStep1] = useState(true);
  const [step2, setStep2] = useState(false);
  const [email, setEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errors, setErrors] = useState({});

  const handlelogin = () => {
    handleforgetpass();
  };

  const handleNext = async () => {
    const result = emailSchema.safeParse({ email });

    if (!result.success) {
      const err = {};

      result.error.issues.forEach((item) => {
        err[item.path[0]] = item.message;
      });

      setErrors(err);
      return;
    }

    setErrors({});

    try {
      if (!email) {
        alert("Please enter email");
        return;
      }

      const res = await api.post("/verification/exist_email", {
        email,
      });

      if (res.data.success) {
        alert(res.data.message);
        setStep1(false);
        setStep2(true);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const handlesubmit = async () => {
    const result = passwordSchema.safeParse({
      email,
      oldPassword,
      newPassword,
    });

    if (!result.success) {
      const err = {};

      result.error.issues.forEach((item) => {
        err[item.path[0]] = item.message;
      });

      setErrors(err);
      return;
    }

    setErrors({});
    try {
      if (!oldPassword || !newPassword) {
        alert("Please fill all fields");
        return;
      }

      const res = await api.post("/verification/change_password", {
        email,
        oldPassword,
        newPassword,
      });

      alert(res.data.message);
      handleforgetpass();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <div className="forget-password-overlay">
      <div className="forget-password-container">
        <h2>Forget Password</h2>

        {step1 && (
          <>
            <div className="forget-form-group">
              <label htmlFor="email">Enter your Email :</label>
              <input
                type="email"
                id="email"
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <p className="error">{errors.email}</p>}
            </div>

            <div className="button-group">
              <button className="back-btn" onClick={handlelogin}>
                Back to Login
              </button>
              <button
                className="back-btn"
                onClick={handleNext}
                disabled={email === ""}
              >
                go to next
              </button>
            </div>
          </>
        )}

        {step2 && (
          <>
            <div className="forget-form-group">
              <label htmlFor="oldPassword">Old Password :</label>
              <input
                type="password"
                id="oldPassword"
                onChange={(e) => setOldPassword(e.target.value)}
              />
              {errors.oldPassword && (
                <p className="error">{errors.oldPassword}</p>
              )}
            </div>

            <div className="forget-form-group">
              <label htmlFor="newPassword">New Password :</label>
              <input
                type="password"
                id="newPassword"
                onChange={(e) => setNewPassword(e.target.value)}
              />
              {errors.newPassword && (
                <p className="error">{errors.newPassword}</p>
              )}
            </div>

            <div className="forget-btn-group">
              <button className="back-btn" onClick={handlelogin}>
                Cancel
              </button>
              <button className="back-btn" onClick={handlesubmit}>
                Submit
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
