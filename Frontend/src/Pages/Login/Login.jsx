import { useState } from "react";
import api from "../../api/api.js";
import "./Login.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useLocation, NavLink } from "react-router-dom";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../../context/authSlice.js";
import { ForgetPassword } from "../../components/index.js";
import { loginSchema } from "../../../../shared/validation/loginSchema.js";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    role: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const from = location.state?.from?.pathname || "/";

  const [showForgetPassword, setShowForgetPassword] = useState(false);

  const handleforgetpass = () => {
    setShowForgetPassword((prev) => !prev);
  };

  // handle input fileds change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // handle submit to login
  let handlesubmit = async (e) => {
    e.preventDefault();

    const result = loginSchema.safeParse(formData);

    if (!result.success) {
      let fieldErrors = {};
      result.error.issues.forEach((err) => {
        fieldErrors = err.message;
      });

      alert(fieldErrors);
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/login", formData);
      toast.success(res.data.message);
      dispatch(login(res.data.user));
      setTimeout(() => {
        navigate(from, { replace: true });
        setFormData({
          email: "",
          role: "",
          password: "",
        });
      }, 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || "login Falied! try again");
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h2 className="login-title">login to your account</h2>
      <p>
        Don&apos;t have any Account?&nbsp;
        <Link to="/auth/signup">Sign up</Link>
      </p>
      <form className="login-form" onSubmit={handlesubmit}>
        <fieldset disabled={loading}>
          <div className="form-group">
            <label>Email ID : </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Role : </label>
            <select name="role" onChange={handleChange} required>
              <option value="">Select your role</option>
              <option value="User">User</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="form-group">
            <label>Password : </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {formData.email !== "" &&
            formData.password !== "" &&
            formData.role !== "" && (
              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? "login..." : "Login"}
              </button>
            )}
        </fieldset>
      </form>
      <button onClick={handleforgetpass}>Forget Password?</button>

      {showForgetPassword && (
        <ForgetPassword handleforgetpass={handleforgetpass} />
      )}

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
  );
}
