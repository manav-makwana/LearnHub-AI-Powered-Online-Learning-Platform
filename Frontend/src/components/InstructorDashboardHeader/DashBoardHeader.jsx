import "./DashBoardHeader.css";
import { InstructorSidebar } from "../index";
import { useNavigate } from "react-router-dom";

export default function DashBoardHeader() {
  const navigate = useNavigate();

  return (
    <div className="backtopage">
      <div className="instructorSidebar">
        <InstructorSidebar />
      </div>

      <h1>Instructor DashBoard</h1>
      <button
        className="dashboardback-btn"
        onClick={() => navigate("/explore")}
      >
        Back
      </button>
    </div>
  );
}
