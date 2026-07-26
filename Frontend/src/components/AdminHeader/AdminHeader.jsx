import { AdminSideBar } from "../index";
import { useNavigate } from "react-router-dom";
import "./AdminHeader.css";

export default function AdminHeader() {
  const navigate = useNavigate();

  return (
    <div className="adminbacktopage">
      <div className="adminsidebar">
        <AdminSideBar />
      </div>
      <h1>Admin DashBoard</h1>
      <button
        className="admindashboardback-btn"
        onClick={() => navigate("/explore")}
      >
        Back
      </button>
    </div>
  );
}
