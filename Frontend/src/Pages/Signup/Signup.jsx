import { useState } from "react";
import api from "../../api/api";
import "./Signup.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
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
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [openOtp, setOpenOtp] = useState();
  const [otpverified, setotpVerified] = useState(false);

  // handle fileds change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // handle submit signup button
  const handlesubmit = async (e) => {
    e?.preventDefault();

    const result = signupSchema.safeParse(formData);

    if (!result.success) {
      let fieldErrors = {};
      result.error.issues.forEach((err) => {
        fieldErrors = err.message;
      });

      alert(fieldErrors);
      return;
    }

    setotpVerified(true);
    setLoading(true);

    try {
      const res = await api.post("/auth/signup", formData);

      toast.success(res.data.message);

      dispatch(login(res.data.newuser));

      setTimeout(() => {
        navigate("/");

        setFormData({
          username: "",
          email: "",
          password: "",
          role: "",
        });
      }, 2000);
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup Failed!");
    } finally {
      setLoading(false);
    }
  };

  // handle verify and send otp to user
  const handleverify = async () => {
    const result = signupSchema.safeParse(formData);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        alert(issue.message);
      });
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/verification/send_otp", {
        email: formData.email,
      });

      if (res.data.success) {
        toast.success("OTP sent to your email. It expires in 5 minutes.");
        setOpenOtp(true);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="signup-container">
        <h2 className="signup-title"> Sign up to craete account</h2>
        <p>
          Already have an Account?&nbsp;
          <Link to="/auth/login">Login</Link>
        </p>
        <form onSubmit={handlesubmit} className="signup-form">
          <fieldset disabled={loading}>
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

            <div className="signform-group">
              <label>Role : </label>
              <select name="role" onChange={handleChange}>
                <option value="">Select your role</option>
                <option value="User">User</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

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

            {!otpverified &&
              formData.email !== "" &&
              formData.username !== "" &&
              formData.password !== "" &&
              formData.role !== "" && (
                <button
                  type="button"
                  className="signup-btn"
                  onClick={handleverify}
                >
                  {loading ? "verifying..." : "verify"}
                </button>
              )}

            {otpverified && (
              <button type="submit" className="signup-btn" disabled={loading}>
                {loading ? "Signup..." : "Signup"}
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
        onSuccess={handlesubmit}
        email={formData.email}
      />
    </>
  );
}
