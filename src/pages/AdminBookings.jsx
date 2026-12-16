
import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Hotel,
  Plane,
  RefreshCw,
  Search,
  CalendarDays,
  Users,
  IndianRupee,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminBookings.css";



const AdminBookings = () => {
  const { token } = useAuth();

  const [activeTab, setActiveTab] = useState("hotels");
  const [hotelBookings, setHotelBookings] = useState([]);
  const [flightBookings, setFlightBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

 

  const fetchBookings = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const [hotelResponse, flightResponse] = await Promise.all([
  api.get("/admin/bookings/hotels"),
  api.get("/admin/bookings/flights"),
]);

      setHotelBookings(hotelResponse.data.bookings || []);
      setFlightBookings(flightResponse.data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load bookings."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (token) fetchBookings();
  }, [token]);

  const updateStatus = async (booking, status) => {
    const type = activeTab;

    const confirmed = window.confirm(
      `Are you sure you want to ${status} this booking?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.put(
  `/admin/bookings/${type}/${booking._id}/status`,
  { status }
);

      setMessage(`Booking ${status} successfully.`);
      setSelectedBooking(null);
      await fetchBookings(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update booking."
      );
    }
  };

  const bookings =
    activeTab === "hotels" ? hotelBookings : flightBookings;

  const filteredBookings = bookings.filter((booking) => {
    const searchText = search.toLowerCase();

    const searchable = [
      booking._id,
      booking.user?.name,
      booking.user?.email,
      booking.hotel?.name,
      booking.airline,
      booking.flightNumber,
      booking.source,
      booking.destination,
      booking.passengerName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchable.includes(searchText);
    const matchesStatus =
      statusFilter === "all" || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalHotelRevenue = hotelBookings
    .filter((booking) => booking.status !== "cancelled")
    .reduce((sum, booking) => sum + Number(booking.totalPrice || 0), 0);

  const totalFlightRevenue = flightBookings
    .filter((booking) => booking.status !== "cancelled")
    .reduce((sum, booking) => sum + Number(booking.totalPrice || 0), 0);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const getStatusIcon = (status) => {
    if (status === "confirmed") return <CheckCircle size={14} />;
    if (status === "cancelled") return <XCircle size={14} />;
    return <Clock size={14} />;
  };

  return (
    <div className="admin-bookings-page">
      <div className="admin-bookings-container">
       <Link to="/admin" className="admin-bookings-back">
          <ArrowLeft size={17} />
          Back to Admin Dashboard
        </Link>

        <div className="admin-bookings-header">
          <div>
            <span className="admin-bookings-eyebrow">
              PACKGO ADMINISTRATION
            </span>
            <h1>Booking Management</h1>
            <p>Manage hotel and flight reservations.</p>
          </div>

          <button
            type="button"
            className="admin-bookings-refresh"
            onClick={() => fetchBookings(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "admin-bookings-spinning" : ""}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="admin-bookings-error">{error}</div>
        )}

        {message && (
          <div className="admin-bookings-success">{message}</div>
        )}

        <div className="admin-bookings-stats">
          <div className="admin-bookings-stat">
            <span>Total Hotel Bookings</span>
            <strong>{hotelBookings.length}</strong>
          </div>

          <div className="admin-bookings-stat">
            <span>Total Flight Bookings</span>
            <strong>{flightBookings.length}</strong>
          </div>

          <div className="admin-bookings-stat">
            <span>Hotel Revenue</span>
            <strong>{formatCurrency(totalHotelRevenue)}</strong>
          </div>

          <div className="admin-bookings-stat">
            <span>Flight Revenue</span>
            <strong>{formatCurrency(totalFlightRevenue)}</strong>
          </div>
        </div>

        <div className="admin-bookings-tabs">
          <button
            type="button"
            className={activeTab === "hotels" ? "active" : ""}
            onClick={() => {
              setActiveTab("hotels");
              setSearch("");
              setStatusFilter("all");
              setSelectedBooking(null);
              setMessage("");
            }}
          >
            <Hotel size={18} />
            Hotel Bookings ({hotelBookings.length})
          </button>

          <button
            type="button"
            className={activeTab === "flights" ? "active" : ""}
            onClick={() => {
              setActiveTab("flights");
              setSearch("");
              setStatusFilter("all");
              setSelectedBooking(null);
              setMessage("");
            }}
          >
            <Plane size={18} />
            Flight Bookings ({flightBookings.length})
          </button>
        </div>

        <div className="admin-bookings-toolbar">
          <div className="admin-bookings-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search booking, customer or details..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="admin-bookings-loading">
            Loading bookings...
          </div>
        ) : (
          <div className="admin-bookings-table-wrapper">
            <table className="admin-bookings-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>
                    {activeTab === "hotels" ? "Hotel" : "Flight"}
                  </th>
                  <th>Date</th>
                  <th>Guests</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <span className="admin-booking-id">
                        #{booking._id.slice(-8).toUpperCase()}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {booking.user?.name ||
                          booking.passengerName ||
                          "Customer"}
                      </strong>
                      <small>
                        {booking.user?.email ||
                          booking.passengerEmail ||
                          ""}
                      </small>
                    </td>

                    <td>
                      {activeTab === "hotels" ? (
                        <>
                          <strong>
                            {booking.hotel?.name || "Hotel unavailable"}
                          </strong>
                          <small>
                            {booking.hotel?.destination?.name ||
                              booking.hotel?.location ||
                              ""}
                          </small>
                        </>
                      ) : (
                        <>
                          <strong>{booking.airline}</strong>
                          <small>
                            {booking.flightNumber} · {booking.source} →{" "}
                            {booking.destination}
                          </small>
                        </>
                      )}
                    </td>

                    <td>
                      {activeTab === "hotels" ? (
                        <>
                          <strong>{formatDate(booking.checkIn)}</strong>
                          <small>
                            to {formatDate(booking.checkOut)}
                          </small>
                        </>
                      ) : (
                        <>
                          <strong>
                            {formatDate(booking.departureTime)}
                          </strong>
                          <small>Departure</small>
                        </>
                      )}
                    </td>

                    <td>
                      <span className="admin-booking-guests">
                        <Users size={14} />
                        {activeTab === "hotels"
                          ? `${booking.guests} · ${booking.rooms} room(s)`
                          : booking.passengers}
                      </span>
                    </td>

                    <td className="admin-booking-price">
                      {formatCurrency(booking.totalPrice)}
                    </td>

                    <td>
                      <span
                        className={`admin-booking-status ${booking.status}`}
                      >
                        {getStatusIcon(booking.status)}
                        {booking.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-booking-view-btn"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan="8" className="admin-bookings-empty">
                      No bookings found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {selectedBooking && (
          <div
            className="admin-booking-modal-overlay"
            onClick={() => setSelectedBooking(null)}
          >
            <div
              className="admin-booking-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-booking-modal-header">
                <div>
                  <span>BOOKING DETAILS</span>
                  <h2>
                    #{selectedBooking._id.slice(-8).toUpperCase()}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                >
                  ×
                </button>
              </div>

              <div className="admin-booking-modal-content">
                <div>
                  <span>Customer</span>
                  <strong>
                    {selectedBooking.user?.name ||
                      selectedBooking.passengerName ||
                      "Customer"}
                  </strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>
                    {selectedBooking.user?.email ||
                      selectedBooking.passengerEmail ||
                      "—"}
                  </strong>
                </div>

                {activeTab === "hotels" ? (
                  <>
                    <div>
                      <span>Hotel</span>
                      <strong>
                        {selectedBooking.hotel?.name || "Unavailable"}
                      </strong>
                    </div>

                    <div>
                      <span>Destination</span>
                      <strong>
                        {selectedBooking.hotel?.destination?.name ||
                          selectedBooking.hotel?.location ||
                          "—"}
                      </strong>
                    </div>

                    <div>
                      <span>Check-in</span>
                      <strong>
                        {formatDate(selectedBooking.checkIn)}
                      </strong>
                    </div>

                    <div>
                      <span>Check-out</span>
                      <strong>
                        {formatDate(selectedBooking.checkOut)}
                      </strong>
                    </div>

                    <div>
                      <span>Guests / Rooms</span>
                      <strong>
                        {selectedBooking.guests} guests /{" "}
                        {selectedBooking.rooms} rooms
                      </strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <span>Airline</span>
                      <strong>{selectedBooking.airline}</strong>
                    </div>

                    <div>
                      <span>Flight Number</span>
                      <strong>{selectedBooking.flightNumber}</strong>
                    </div>

                    <div>
                      <span>Route</span>
                      <strong>
                        {selectedBooking.source} →{" "}
                        {selectedBooking.destination}
                      </strong>
                    </div>

                    <div>
                      <span>Departure</span>
                      <strong>
                        {formatDate(selectedBooking.departureTime)}
                      </strong>
                    </div>

                    <div>
                      <span>Passengers</span>
                      <strong>{selectedBooking.passengers}</strong>
                    </div>

                    <div>
                      <span>Passenger Phone</span>
                      <strong>
                        {selectedBooking.passengerPhone || "—"}
                      </strong>
                    </div>

                    <div>
                      <span>Price per person</span>
                      <strong>
                        {formatCurrency(selectedBooking.pricePerPerson)}
                      </strong>
                    </div>
                  </>
                )}

                <div>
                  <span>Total Amount</span>
                  <strong className="admin-booking-modal-price">
                    {formatCurrency(selectedBooking.totalPrice)}
                  </strong>
                </div>

                <div>
                  <span>Booking Created</span>
                  <strong>
                    {formatDate(selectedBooking.createdAt)}
                  </strong>
                </div>

                <div>
                  <span>Current Status</span>
                  <strong
                    className={`admin-booking-status ${selectedBooking.status}`}
                  >
                    {selectedBooking.status}
                  </strong>
                </div>
              </div>

              {selectedBooking.status !== "cancelled" && (
                <div className="admin-booking-modal-actions">
                  {activeTab === "hotels" &&
                    selectedBooking.status === "pending" && (
                      <button
                        type="button"
                        className="admin-booking-confirm-btn"
                        onClick={() =>
                          updateStatus(selectedBooking, "confirmed")
                        }
                      >
                        <CheckCircle size={16} />
                        Confirm Booking
                      </button>
                    )}

                  <button
                    type="button"
                    className="admin-booking-cancel-btn"
                    onClick={() =>
                      updateStatus(selectedBooking, "cancelled")
                    }
                  >
                    <XCircle size={16} />
                    Cancel Booking
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBookings;
