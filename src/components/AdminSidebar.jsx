
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  MapPin,
  Hotel,
  Plane,
  Ticket,
  LogOut,
  Package,
} from "lucide-react";
import "./AdminSidebar.css";

const AdminSidebar = ({ onNavigate }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Users", path: "/admin/users", icon: Users },
    { name: "Destinations", path: "/admin/destinations", icon: MapPin },
    { name: "Hotels", path: "/admin/hotels", icon: Hotel },
    { name: "Flights", path: "/admin/flights", icon: Plane },
    { name: "Bookings", path: "/admin/bookings", icon: Ticket },
  ];

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-logo">
        <Package size={27} />
        <h2>PackGo</h2>
      </div>

      <p className="admin-sidebar-label">MAIN MENU</p>

      <nav className="admin-sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                `admin-sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="admin-sidebar-bottom">
        <button
          type="button"
          className="admin-sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
