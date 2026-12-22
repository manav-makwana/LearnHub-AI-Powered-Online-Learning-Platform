import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import api from "../../api/api.js";
import "./Login.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setAuth } from "../../context/authSlice.js";
import { Link } from "react-router-dom";
import { ForgetPassword } from "../../components/index.js";
import { loginSchema } from "../../../../shared/validation/loginSchema.js";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    role: "",
    password: "",
  });

  const [showForgetPassword, setShowForgetPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const from = location.state?.from?.pathname || "/";

  // LOGIN MUTATION
  const loginMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post("/auth/login", data);

      return res.data;
    },

    onSuccess: (data) => {
      console.log(data);

      dispatch(
        setAuth({
          userData: data.user,
          isAuthenticated: true,
          status: "authenticated",
        }),
      );

      toast.success(data.message);

      setTimeout(() => {
        navigate(from, {
          replace: true,
        });

        setFormData({
          email: "",
          role: "",
          password: "",
        });
      }, 1500);
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || "Login Failed! Try again");
    },
  });

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // SUBMIT LOGIN
  const handleSubmit = (e) => {
    e.preventDefault();
    const result = loginSchema.safeParse(formData);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        toast.error(issue.message);
      });

      return;
    }
    loginMutation.mutate(formData);
  };

  // FORGET PASSWORD
  const handleForgetPass = () => {
    setShowForgetPassword((prev) => !prev);
  };

  // LOADING
  const loading = loginMutation.isPending;

  return (
    <div className="login-container">
      <h2 className="login-title">Login to your account</h2>

      <p>
        Don&apos;t have any Account?&nbsp;
        <Link to="/auth/signup">Sign up</Link>
      </p>

      {/* Login Form */}

      <form className="login-form" onSubmit={handleSubmit}>
        <fieldset disabled={loading}>
          {/* Email */}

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

          {/* Role */}

          <div className="form-group">
            <label>Role : </label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="">Select your role</option>

              <option value="User">User</option>

              <option value="Instructor">Instructor</option>

              <option value="Admin">Admin</option>
            </select>
          </div>

          {/* Password */}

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

          {/* Login Button */}

          {formData.email !== "" &&
            formData.password !== "" &&
            formData.role !== "" && (
              <button
                type="submit"
                className="login-btn"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Logging in..." : "Login"}
              </button>
            )}
        </fieldset>
      </form>

      {/* Forget Password */}

      <button onClick={handleForgetPass}>Forget Password?</button>

      {showForgetPassword && (
        <ForgetPassword handleforgetpass={handleForgetPass} />
      )}

      {/* Toast */}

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
