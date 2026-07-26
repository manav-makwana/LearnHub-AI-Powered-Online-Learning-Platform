import { Outlet } from "react-router-dom";
import { AdminHeader } from "../index";

export default function AdminLayout() {
  return (
    <>
      <AdminHeader />
      <Outlet />
    </>
  );
}
