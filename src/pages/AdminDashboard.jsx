
import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Users,
  MapPin,
  Hotel,
  Plane,
  Ticket,
  IndianRupee,
  RefreshCw,
  Settings,
  ArrowRight,
} from "lucide-react";
import "./AdminDashboard.css";



const AdminDashboard = () => {
  const { token } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

   const response = await api.get("/admin/stats");

      setStats(response.data.stats);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load admin statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchStats();
  }, [token]);

  const cards = stats
    ? [
        { title: "Total Users", value: stats.totalUsers, icon: Users },
        { title: "Destinations", value: stats.totalDestinations, icon: MapPin },
        { title: "Hotels", value: stats.totalHotels, icon: Hotel },
        { title: "Flights", value: stats.totalFlights, icon: Plane },
        { title: "Hotel Bookings", value: stats.totalHotelBookings, icon: Ticket },
        { title: "Flight Bookings", value: stats.totalFlightBookings, icon: Plane },
      ]
    : [];

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-header">
        <div>
          <span className="admin-label">ADMIN PANEL</span>
          <h1>Admin Dashboard</h1>
          <p>Manage and monitor your PackGo platform.</p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={fetchStats}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="admin-message">Loading dashboard statistics...</div>
      ) : error ? (
        <div className="admin-error">{error}</div>
      ) : (
        <>
          <div className="admin-stats-grid">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div className="admin-stat-card" key={card.title}>
                  <div className="admin-stat-icon">
                    <Icon size={23} />
                  </div>
                  <p>{card.title}</p>
                  <h2>{card.value}</h2>
                </div>
              );
            })}
          </div>

          <div className="admin-revenue-card">
            <div className="admin-revenue-icon">
              <IndianRupee size={25} />
            </div>
            <div>
              <p>Total Booking Revenue</p>
              <h2>
                ₹{Number(stats.totalRevenue || 0).toLocaleString("en-IN")}
              </h2>
            </div>
          </div>
        </>
      )}

      <div className="admin-management-section">
        <div>
          <span className="admin-label">MANAGEMENT</span>
          <h2>Manage Your Platform</h2>
          <p>Manage destinations, hotels, users and bookings.</p>
        </div>

        <Link to="/admin/destinations" className="admin-management-link">
          <MapPin size={20} />
          <span>Manage Destinations</span>
          <ArrowRight size={18} />
        </Link>
        <Link to="/admin/hotels" className="admin-management-link">
  <Hotel size={20} />
  <div>
    <h3>Manage Hotels</h3>
   
  </div>
  <ArrowRight size={18} />

</Link>
<Link to="/admin/flights" className="admin-management-link">
  <Plane size={20} />
  <div>
    <h3>Manage Flights</h3>
   
  </div>
  <ArrowRight size={18} />
</Link>
<Link to="/admin/bookings" className="admin-management-link">
  <Ticket size={20} />
  <div>
    <h3>Manage Bookings</h3>
   
  </div>
  <ArrowRight size={18} />
</Link>
<Link to="/admin/users" className="admin-management-link">
  <Users size={20} />
  <div>
    <h3>Manage Users</h3>
    
  </div>
  <ArrowRight size={18} />
</Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
