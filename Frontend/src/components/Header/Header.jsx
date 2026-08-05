import "./Header.css";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useCallback } from "react";
import { VscAccount } from "react-icons/vsc";
import { IoMdHeartEmpty } from "react-icons/io";
import { MdOutlineWorkHistory } from "react-icons/md";
import { IoCartOutline } from "react-icons/io5";

import api from "../../api/api";
import { logout } from "../../context/authSlice";
import { persistor } from "../../context/store";
import { CategarySideBar, SearchBox } from "../index";

function Header() {
  const auth = useSelector((state) => state.auth.status);
  const userData = useSelector((state) => state.auth.userData);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const handleLogoClick = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const handlelogout = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/logout");
      dispatch(logout());
      await persistor.purge();
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Logout failed");
    }
  };

  const protectedNavigate = (e, path) => {
    e.preventDefault();

    if (auth) {
      navigate(path);
    } else {
      navigate("/auth/login", {
        state: { from: { pathname: path } },
      });
    }
  };

  return (
    <header className="header">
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
          <NavLink
            onClick={(e) => protectedNavigate(e, "/explore")}
            className={
              location.pathname === "/explore"
                ? "nav-link active-link"
                : "nav-link"
            }
          >
            Explore
          </NavLink>

          <NavLink
            onClick={(e) => protectedNavigate(e, "/instructor/dashboard")}
            className={
              location.pathname === "/instructor/dashboard"
                ? "nav-link active-link"
                : "nav-link"
            }
          >
            Instructor Dashboard
          </NavLink>

          {userData?.role === "Admin" && (
            <NavLink
              onClick={(e) => protectedNavigate(e, "/admin/alluser")}
              className={
                location.pathname === "/admin/alluser"
                  ? "nav-link active-link"
                  : "nav-link"
              }
            >
              Admin Dashboard
            </NavLink>
          )}
        </nav>
      </div>

      <div className="header-center">
        {location.pathname === "/explore" || location.pathname === "/admin/alluser"   && <SearchBox />}
      </div>

      <div className="header-right">
        {!auth ? (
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
            <NavLink
              to="/wishlist"
              className={
                location.pathname === "/wishlist"
                  ? "nav-icon active-link"
                  : "nav-icon"
              }
            >
              <IoMdHeartEmpty />
            </NavLink>

            <NavLink
              to="/cart"
              className={
                location.pathname === "/cart"
                  ? "nav-icon active-link"
                  : "nav-icon"
              }
            >
              <IoCartOutline />
            </NavLink>

            <NavLink
              to="/history"
              className={
                location.pathname === "/history"
                  ? "nav-icon active-link"
                  : "nav-icon"
              }
            >
              <MdOutlineWorkHistory />
            </NavLink>

            <NavLink
              to="/profile"
              className={
                location.pathname === "/profile"
                  ? "nav-icon active-link"
                  : "nav-icon"
              }
            >
              <VscAccount />
            </NavLink>

            <NavLink onClick={handlelogout} className="nav-link">
              Logout
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Header;
