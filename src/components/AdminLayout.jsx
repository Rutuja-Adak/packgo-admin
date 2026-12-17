
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import "./AdminLayout.css";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={`admin-layout ${sidebarOpen ? "sidebar-open" : ""}`}>
      <header className="admin-mobile-header">
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
        >
          {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <span>PackGo Admin</span>
      </header>

      <div
        className="admin-sidebar-overlay"
        onClick={() => setSidebarOpen(false)}
      />

      <div className="admin-sidebar-wrapper">
        <AdminSidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      <main className="admin-layout-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
