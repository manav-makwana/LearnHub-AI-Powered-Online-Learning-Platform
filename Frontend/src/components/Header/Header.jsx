import "./Header.css";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import { VscAccount } from "react-icons/vsc";
import { IoMdHeartEmpty } from "react-icons/io";
import { MdOutlineWorkHistory } from "react-icons/md";
import { IoCartOutline } from "react-icons/io5";

import api from "../../api/api";
import { logout } from "../../context/authSlice";
import { CategarySideBar, SearchBox } from "../index";

export default function Header() {
  const { isAuthenticated, status, userData } = useSelector(
    (state) => state.auth,
  );

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const handleLogoClick = () => {
    navigate("/");
  };

  const handleLogout = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/logout");

      dispatch(logout());

      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Logout failed");
    }
  };

  return (
    <header className="header">
      {/* LEFT */}
      <div className="header-left">
        {location.pathname === "/explore" && (
          <div className="sidebar_icon">
            <CategarySideBar />
          </div>
        )}

        <div className="logo" onClick={handleLogoClick}>
          MyLogo
        </div>

        <nav className="nav">
          {/* Explore */}
          <NavLink
            to="/explore"
            className={({ isActive }) =>
              isActive ? "nav-link active-link" : "nav-link"
            }
          >
            Explore
          </NavLink>

          {/* top course */}
          <NavLink
            to="/topcourses"
            className={({ isActive }) =>
              isActive ? "nav-link active-link" : "nav-link"
            }
          >
            Top course
          </NavLink>

          {/* Instructor Dashboard */}
          {(userData?.role === "Instructor" || userData?.role === "Admin") && (
            <NavLink
              to="/instructor/dashboard"
              className={({ isActive }) =>
                isActive ? "nav-link active-link" : "nav-link"
              }
            >
              Instructor Dashboard
            </NavLink>
          )}

          {/* Admin Dashboard */}
          {userData?.role === "Admin" && (
            <NavLink
              to="/admin/alluser"
              className={({ isActive }) =>
                isActive ? "nav-link active-link" : "nav-link"
              }
            >
              Admin Dashboard
            </NavLink>
          )}
        </nav>
      </div>

      {/* CENTER */}
      <div className="header-center">
        {(location.pathname === "/explore" ||
          location.pathname === "/admin/alluser") && <SearchBox />}
      </div>

      {/* RIGHT */}
      <div className="header-right">
        {status === "checking" ? (
          <div className="nav">{/* Authentication checking */}</div>
        ) : !isAuthenticated ? (
          <nav className="nav">
            <NavLink
              to="/auth/login"
              className={({ isActive }) =>
                isActive ? "nav-link active-link" : "nav-link"
              }
            >
              Login
            </NavLink>

            <NavLink
              to="/auth/signup"
              className={({ isActive }) =>
                isActive ? "nav-link active-link" : "nav-link"
              }
            >
              Signup
            </NavLink>
          </nav>
        ) : (
          <nav className="nav">
            {/* Wishlist */}
            <NavLink
              to="/wishlist"
              className={({ isActive }) =>
                isActive ? "nav-icon active-link" : "nav-icon"
              }
            >
              <IoMdHeartEmpty />
            </NavLink>

            {/* Cart */}
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                isActive ? "nav-icon active-link" : "nav-icon"
              }
            >
              <IoCartOutline />
            </NavLink>

            {/* History */}
            <NavLink
              to="/history"
              className={({ isActive }) =>
                isActive ? "nav-icon active-link" : "nav-icon"
              }
            >
              <MdOutlineWorkHistory />
            </NavLink>

            {/* Profile */}
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                isActive ? "nav-icon active-link" : "nav-icon"
              }
            >
              <VscAccount />
            </NavLink>

            {/* Logout */}
            <NavLink onClick={handleLogout} className="nav-link" to="/">
              Logout
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}
