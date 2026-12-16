
import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plane,
  Plus,
  RefreshCw,
  X,
  Search,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  IndianRupee,
  Users,
  Clock,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminFlights.css";



const initialForm = {
  airline: "",
  flightNumber: "",
  source: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  duration: "",
  price: "",
  stops: 0,
  availableSeats: 100,
  isActive: true,
};

const formatDateTime = (date) => {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  const localDate = new Date(
    value.getTime() - value.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
};

const AdminFlights = () => {
  const { token } = useAuth();

  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  

  const fetchFlights = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/flights");
      setFlights(response.data.flights || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load flights."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchFlights();
    }
  }, [token]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (flight) => {
    setEditingId(flight._id);

    setForm({
      airline: flight.airline || "",
      flightNumber: flight.flightNumber || "",
      source: flight.source || "",
      destination: flight.destination || "",
      departureTime: formatDateTime(flight.departureTime),
      arrivalTime: formatDateTime(flight.arrivalTime),
      duration: flight.duration || "",
      price: flight.price ?? "",
      stops: flight.stops ?? 0,
      availableSeats: flight.availableSeats ?? 100,
      isActive: flight.isActive,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        price: Number(form.price),
        stops: Number(form.stops),
        availableSeats: Number(form.availableSeats),
        departureTime: new Date(form.departureTime).toISOString(),
        arrivalTime: new Date(form.arrivalTime).toISOString(),
      };

      if (new Date(payload.arrivalTime) <= new Date(payload.departureTime)) {
        setError("Arrival time must be after departure time.");
        return;
      }

      if (editingId) {
        await api.put(`/admin/flights/${editingId}`, payload);

        setMessage("Flight updated successfully.");
      } else {
        await api.post("/admin/flights", payload);

        setMessage("Flight added successfully.");
      }

      closeForm();
      await fetchFlights();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save flight."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this flight?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

     await api.delete(`/admin/flights/${id}`);

      setMessage("Flight deleted successfully.");
      await fetchFlights();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete flight."
      );
    }
  };

  const handleToggleStatus = async (flight) => {
    try {
      setError("");
      setMessage("");

      await api.put(
  `/admin/flights/${flight._id}`,
  { isActive: !flight.isActive }
);

      setMessage(
        `Flight ${flight.isActive ? "deactivated" : "activated"} successfully.`
      );

      await fetchFlights();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update flight status."
      );
    }
  };

  const filteredFlights = flights.filter((flight) => {
    const searchText = search.toLowerCase();

    return (
      flight.airline?.toLowerCase().includes(searchText) ||
      flight.flightNumber?.toLowerCase().includes(searchText) ||
      flight.source?.toLowerCase().includes(searchText) ||
      flight.destination?.toLowerCase().includes(searchText)
    );
  });

  const activeFlights = flights.filter(
    (flight) => flight.isActive
  ).length;

  const inactiveFlights = flights.length - activeFlights;

  return (
    <div className="admin-flights-page">
      <div className="admin-flights-container">

        <Link
          to="/admin"
          className="admin-flights-back"
        >
          <ArrowLeft size={17} />
          Back to Admin Dashboard
        </Link>

        <div className="admin-flights-header">
          <div>
            <span className="admin-flights-eyebrow">
              PACKGO ADMINISTRATION
            </span>

            <h1>Manage Flights</h1>

            <p>
              Add, edit, delete and manage your flight records.
            </p>
          </div>

          <button
            type="button"
            className="admin-flight-add-btn"
            onClick={openAddForm}
          >
            <Plus size={19} />
            Add New Flight
          </button>
        </div>

        {message && (
          <div className="admin-flight-message success">
            <CheckCircle size={18} />
            {message}
            <button
              type="button"
              onClick={() => setMessage("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {error && !showForm && (
          <div className="admin-flight-message error">
            {error}
            <button
              type="button"
              onClick={() => setError("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="admin-flight-stats">

          <div className="admin-flight-stat-card">
            <div className="admin-flight-stat-icon">
              <Plane size={22} />
            </div>
            <div>
              <span>Total Flights</span>
              <h2>{flights.length}</h2>
            </div>
          </div>

          <div className="admin-flight-stat-card">
            <div className="admin-flight-stat-icon active">
              <CheckCircle size={22} />
            </div>
            <div>
              <span>Active Flights</span>
              <h2>{activeFlights}</h2>
            </div>
          </div>

          <div className="admin-flight-stat-card">
            <div className="admin-flight-stat-icon inactive">
              <XCircle size={22} />
            </div>
            <div>
              <span>Inactive Flights</span>
              <h2>{inactiveFlights}</h2>
            </div>
          </div>

        </div>

        {showForm && (
          <div className="admin-flight-form-card">

            <div className="admin-flight-form-heading">
              <div>
                <h2>
                  {editingId ? "Edit Flight" : "Add New Flight"}
                </h2>
                <p>
                  Enter the flight information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="admin-flight-close-btn"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="admin-flight-message error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="admin-flight-form-grid">

                <div className="admin-flight-form-group">
                  <label>Airline Name *</label>
                  <input
                    name="airline"
                    value={form.airline}
                    onChange={handleChange}
                    placeholder="e.g. IndiGo"
                    required
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Flight Number *</label>
                  <input
                    name="flightNumber"
                    value={form.flightNumber}
                    onChange={handleChange}
                    placeholder="e.g. 6E 203"
                    required
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Source *</label>
                  <input
                    name="source"
                    value={form.source}
                    onChange={handleChange}
                    placeholder="e.g. Mumbai"
                    required
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Destination *</label>
                  <input
                    name="destination"
                    value={form.destination}
                    onChange={handleChange}
                    placeholder="e.g. Delhi"
                    required
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Departure Date & Time *</label>
                  <input
                    type="datetime-local"
                    name="departureTime"
                    value={form.departureTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Arrival Date & Time *</label>
                  <input
                    type="datetime-local"
                    name="arrivalTime"
                    value={form.arrivalTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Duration *</label>
                  <input
                    name="duration"
                    value={form.duration}
                    onChange={handleChange}
                    placeholder="e.g. 2h 30m"
                    required
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Ticket Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="e.g. 4500"
                    required
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Number of Stops</label>
                  <input
                    type="number"
                    name="stops"
                    min="0"
                    value={form.stops}
                    onChange={handleChange}
                  />
                </div>

                <div className="admin-flight-form-group">
                  <label>Available Seats</label>
                  <input
                    type="number"
                    name="availableSeats"
                    min="0"
                    value={form.availableSeats}
                    onChange={handleChange}
                  />
                </div>

              </div>

              <label className="admin-flight-checkbox">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                />
                Flight is active and available for search
              </label>

              <div className="admin-flight-form-actions">
                <button
                  type="button"
                  className="admin-flight-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-flight-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Flight"
                    : "Add Flight"}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="admin-flight-table-card">

          <div className="admin-flight-table-heading">
            <div>
              <h2>All Flights</h2>
              <p>Manage your available flight records.</p>
            </div>

            <button
              type="button"
              className="admin-flight-refresh-btn"
              onClick={fetchFlights}
              disabled={loading}
            >
              <RefreshCw
                size={16}
                className={loading ? "spinning" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="admin-flight-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search airline, flight number or route..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="admin-flight-empty">
              <RefreshCw size={25} className="spinning" />
              <p>Loading flights...</p>
            </div>
          ) : filteredFlights.length === 0 ? (
            <div className="admin-flight-empty">
              <Plane size={38} />
              <h3>No Flights Found</h3>
              <p>
                {search
                  ? "Try another search."
                  : "Add your first flight to get started."}
              </p>
            </div>
          ) : (
            <div className="admin-flight-table-wrapper">
              <table className="admin-flight-table">
                <thead>
                  <tr>
                    <th>Flight</th>
                    <th>Route</th>
                    <th>Departure</th>
                    <th>Arrival</th>
                    <th>Duration</th>
                    <th>Price</th>
                    <th>Seats</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredFlights.map((flight) => (
                    <tr key={flight._id}>
                      <td>
                        <div className="admin-flight-airline">
                          <div className="admin-flight-icon">
                            <Plane size={17} />
                          </div>
                          <div>
                            <strong>{flight.airline}</strong>
                            <span>{flight.flightNumber}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <strong>{flight.source}</strong>
                        <span className="admin-flight-route-arrow">
                          {" → "}
                        </span>
                        <strong>{flight.destination}</strong>
                      </td>

                      <td>
                        {new Date(
                          flight.departureTime
                        ).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>

                      <td>
                        {new Date(
                          flight.arrivalTime
                        ).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>

                      <td>
                        <Clock size={14} />
                        {flight.duration}
                      </td>

                      <td>
                        <strong>
                          ₹{Number(flight.price).toLocaleString("en-IN")}
                        </strong>
                      </td>

                      <td>
                        <Users size={14} />
                        {flight.availableSeats}
                      </td>

                      <td>
                        <span
                          className={`admin-flight-status ${
                            flight.isActive ? "active" : "inactive"
                          }`}
                        >
                          {flight.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-flight-actions">

                          <button
                            type="button"
                            title="Edit flight"
                            className="admin-flight-edit-btn"
                            onClick={() => openEditForm(flight)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title={
                              flight.isActive
                                ? "Deactivate flight"
                                : "Activate flight"
                            }
                            className="admin-flight-toggle-btn"
                            onClick={() => handleToggleStatus(flight)}
                          >
                            {flight.isActive ? (
                              <XCircle size={16} />
                            ) : (
                              <CheckCircle size={16} />
                            )}
                          </button>

                          <button
                            type="button"
                            title="Delete flight"
                            className="admin-flight-delete-btn"
                            onClick={() => handleDelete(flight._id)}
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-flight-table-footer">
            Showing {filteredFlights.length} of {flights.length} flights
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminFlights;
