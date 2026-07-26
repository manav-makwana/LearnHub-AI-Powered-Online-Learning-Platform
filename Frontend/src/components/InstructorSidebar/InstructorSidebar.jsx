import { useState } from "react";
import "./InstructorSidebar.css";
import { useNavigate, useLocation } from "react-router-dom";

export default function InstructorSidebar() {
  const [openDrawer, setOpenDrawer] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      name: "Instructor Dashboard",
      path: "/instructor/dashboard",
    },
    {
      name: "Earning Dashboard",
      path: "/instructor/earingdashboard",
    },
  ];

  const handleNavigate = (path) => {
    navigate(path);
    setOpenDrawer(false);
  };

  return (
    <>
      <button
        className="menu-btn"
        onClick={() => setOpenDrawer(true)}
      >
        ☰
      </button>

      <aside className={`drawer ${openDrawer ? "show" : ""}`}>
        <div className="drawer-header">
          <h2>Instructor Panel</h2>

          <span
            className="close-btn"
            onClick={() => setOpenDrawer(false)}
          >
            ✕
          </span>
        </div>

        <ul className="category-list">
          {menuItems.map((item) => (
            <li
              key={item.path}
              onClick={() => handleNavigate(item.path)}
              className={
                location.pathname === item.path
                  ? "categorybox active"
                  : "categorybox"
              }
            >
              {item.name}
            </li>
          ))}
        </ul>
      </aside>

      {openDrawer && (
        <div
          className="overlay"
          onClick={() => setOpenDrawer(false)}
        ></div>
      )}
    </>
  );
}