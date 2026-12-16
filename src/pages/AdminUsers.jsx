
import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Search,
  RefreshCw,
  UserCheck,
  UserX,
  Hotel,
  Plane,
  Mail,
  CalendarDays,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminUsers.css";



const AdminUsers = () => {
  const { token } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchUsers = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

    const response = await api.get("/admin/users");

      setUsers(response.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  const toggleUserStatus = async (user) => {
    const nextStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${user.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user._id);
      setError("");
      setMessage("");

  const response = await api.put(
  `/admin/users/${user._id}/status`,
  { isActive: nextStatus }
);
      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === user._id
            ? { ...item, isActive: response.data.user.isActive }
            : item
        )
      );

      if (selectedUser?._id === user._id) {
        setSelectedUser((previous) => ({
          ...previous,
          isActive: response.data.user.isActive,
        }));
      }

      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update user status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      user.name?.toLowerCase().includes(searchText) ||
      user.email?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && user.isActive) ||
      (statusFilter === "inactive" && !user.isActive);

    return matchesSearch && matchesStatus;
  });

  const activeUsers = users.filter((user) => user.isActive).length;
  const inactiveUsers = users.length - activeUsers;
  const verifiedUsers = users.filter(
    (user) => user.isEmailVerified
  ).length;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="admin-users-page">
      <div className="admin-users-container">

        <Link to="/admin/dashboard" className="admin-users-back">
          <ArrowLeft size={17} />
          Back to Admin Dashboard
        </Link>

        <div className="admin-users-header">
          <div>
            <span className="admin-users-eyebrow">
              PACKGO ADMINISTRATION
            </span>
            <h1>User Management</h1>
            <p>View and manage registered PackGo users.</p>
          </div>

          <button
            type="button"
            className="admin-users-refresh"
            onClick={() => fetchUsers(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "admin-users-spinning" : ""}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="admin-users-error">{error}</div>
        )}

        {message && (
          <div className="admin-users-success">{message}</div>
        )}

        <div className="admin-users-stats">
          <div className="admin-users-stat">
            <div className="admin-users-stat-icon">
              <Users size={21} />
            </div>
            <span>Total Users</span>
            <strong>{users.length}</strong>
          </div>

          <div className="admin-users-stat">
            <div className="admin-users-stat-icon active">
              <UserCheck size={21} />
            </div>
            <span>Active Users</span>
            <strong>{activeUsers}</strong>
          </div>

          <div className="admin-users-stat">
            <div className="admin-users-stat-icon inactive">
              <UserX size={21} />
            </div>
            <span>Inactive Users</span>
            <strong>{inactiveUsers}</strong>
          </div>

          <div className="admin-users-stat">
            <div className="admin-users-stat-icon verified">
              <Mail size={21} />
            </div>
            <span>Verified Emails</span>
            <strong>{verifiedUsers}</strong>
          </div>
        </div>

        <div className="admin-users-toolbar">
          <div className="admin-users-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Users</option>
            <option value="active">Active Users</option>
            <option value="inactive">Inactive Users</option>
          </select>
        </div>

        <div className="admin-users-table-wrapper">
          {loading ? (
            <div className="admin-users-loading">
              Loading users...
            </div>
          ) : (
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email Verification</th>
                  <th>Hotel Bookings</th>
                  <th>Flight Bookings</th>
                  <th>Joined</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="admin-user-name">
                        <div className="admin-user-avatar">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{user.name}</strong>
                          <small>{user.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`admin-user-verification ${
                          user.isEmailVerified ? "verified" : "unverified"
                        }`}
                      >
                        {user.isEmailVerified
                          ? "Verified"
                          : "Not Verified"}
                      </span>
                    </td>

                    <td>
                      <span className="admin-user-booking-count">
                        <Hotel size={15} />
                        {user.hotelBookings || 0}
                      </span>
                    </td>

                    <td>
                      <span className="admin-user-booking-count">
                        <Plane size={15} />
                        {user.flightBookings || 0}
                      </span>
                    </td>

                    <td>{formatDate(user.createdAt)}</td>

                    <td>
                      <span
                        className={`admin-user-status ${
                          user.isActive ? "active" : "inactive"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-user-actions">
                        <button
                          type="button"
                          className="admin-user-view-btn"
                          onClick={() => setSelectedUser(user)}
                        >
                          View
                        </button>

                        <button
                          type="button"
                          className={`admin-user-toggle-btn ${
                            user.isActive ? "deactivate" : "activate"
                          }`}
                          onClick={() => toggleUserStatus(user)}
                          disabled={updatingId === user._id}
                        >
                          {updatingId === user._id
                            ? "Saving..."
                            : user.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!loading && filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="7" className="admin-users-empty">
                      {users.length === 0
                        ? "No registered users found."
                        : "No users match your search."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {selectedUser && (
          <div
            className="admin-user-modal-overlay"
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="admin-user-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-user-modal-header">
                <div>
                  <span>USER DETAILS</span>
                  <h2>{selectedUser.name}</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="admin-user-modal-content">
                <div>
                  <span>Full Name</span>
                  <strong>{selectedUser.name}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{selectedUser.email}</strong>
                </div>

                <div>
                  <span>Email Verification</span>
                  <strong>
                    {selectedUser.isEmailVerified
                      ? "Verified"
                      : "Not Verified"}
                  </strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong>
                    {selectedUser.isActive ? "Active" : "Inactive"}
                  </strong>
                </div>

                <div>
                  <span>Hotel Bookings</span>
                  <strong>{selectedUser.hotelBookings || 0}</strong>
                </div>

                <div>
                  <span>Flight Bookings</span>
                  <strong>{selectedUser.flightBookings || 0}</strong>
                </div>

                <div>
                  <span>Registration Date</span>
                  <strong>{formatDate(selectedUser.createdAt)}</strong>
                </div>
              </div>

              <div className="admin-user-modal-footer">
                <button
                  type="button"
                  className={`admin-user-toggle-btn ${
                    selectedUser.isActive ? "deactivate" : "activate"
                  }`}
                  onClick={() => toggleUserStatus(selectedUser)}
                  disabled={updatingId === selectedUser._id}
                >
                  {selectedUser.isActive
                    ? "Deactivate Account"
                    : "Activate Account"}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminUsers;
