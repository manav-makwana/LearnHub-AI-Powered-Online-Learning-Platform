import { Outlet } from "react-router-dom";
import { DashBoardHeader } from "../index";

export default function InstructorLayout() {
  return (
    <>
      <DashBoardHeader />
      <Outlet />
    </>
  );
}
