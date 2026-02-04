import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const AdminLayout: React.FC = () => {
  return (
    <>
      <Sidebar />
      <main style={{ background: "#02050e", minHeight: "100vh", overflow: "auto" }} className="md:ml-[260px]">
        <Outlet />
      </main>
    </>
  );
};

export default AdminLayout;
