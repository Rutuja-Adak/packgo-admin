
import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  Hotel,
  MapPin,
  Power,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminHotels.css";



const initialForm = {
  name: "",
  destination: "",
  location: "",
  description: "",
  pricePerNight: "",
  rating: "0",
  totalReviews: "0",
  amenities: "",
  contactNumber: "",
  address: "",
  isActive: true,
};

const AdminHotels = () => {
  const { token } = useAuth();

  const [hotels, setHotels] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);

  

  const fetchHotels = async () => {
    try {
      setLoading(true);
      setError("");

     const response = await api.get("/admin/hotels");

      setHotels(response.data.hotels || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load hotels."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDestinations = async () => {
    try {
      const response = await api.get("/destinations?page=1&limit=100");

      setDestinations(response.data.destinations || []);
    } catch (err) {
      console.error("Destination loading error:", err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchHotels();
      fetchDestinations();
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setImage(null);
    setShowForm(true);
    setMessage("");
  };

  const openEditForm = (hotel) => {
    setEditingId(hotel._id);

    setForm({
      name: hotel.name || "",
      destination:
        hotel.destination?._id || hotel.destination || "",
      location: hotel.location || "",
      description: hotel.description || "",
      pricePerNight: hotel.pricePerNight ?? "",
      rating: hotel.rating ?? "0",
      totalReviews: hotel.totalReviews ?? "0",
      amenities: Array.isArray(hotel.amenities)
        ? hotel.amenities.join(", ")
        : "",
      contactNumber: hotel.contactNumber || "",
      address: hotel.address || "",
      isActive: hotel.isActive ?? true,
    });

    setImage(null);
    setShowForm(true);
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const hotelData = {
        ...form,
        pricePerNight: Number(form.pricePerNight),
        rating: Number(form.rating),
        totalReviews: Number(form.totalReviews),
        amenities: form.amenities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      let savedHotel;

      if (editingId) {
        const response = await api.put(
  `/admin/hotels/${editingId}`,
  hotelData
);

        savedHotel = response.data.hotel;
      } else {
        const response = await api.post(
  "/admin/hotels",
  hotelData
);

        savedHotel = response.data.hotel;
      }

      if (image && savedHotel?._id) {
        const imageData = new FormData();
        imageData.append("image", image);

         await api.put(
  `/admin/hotels/${savedHotel._id}/image`,
  imageData
);
      }

      setMessage(
        editingId
          ? "Hotel updated successfully."
          : "Hotel added successfully."
      );

      setShowForm(false);
      setForm(initialForm);
      setImage(null);
      setEditingId(null);

      await fetchHotels();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save hotel."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this hotel?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/admin/hotels/${id}`);

      setMessage("Hotel deleted successfully.");
      await fetchHotels();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete hotel."
      );
    }
  };

  const handleToggleStatus = async (hotel) => {
    try {
      setError("");
      setMessage("");

      await api.put(
  `/admin/hotels/${hotel._id}`,
  { isActive: !hotel.isActive }
);

      setMessage(
        hotel.isActive
          ? "Hotel deactivated successfully."
          : "Hotel activated successfully."
      );

      await fetchHotels();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update hotel status."
      );
    }
  };

  const filteredHotels = hotels.filter((hotel) => {
    const searchText = search.toLowerCase();

    return (
      hotel.name?.toLowerCase().includes(searchText) ||
      hotel.location?.toLowerCase().includes(searchText) ||
      hotel.destination?.name?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="admin-hotels-page">
      <div className="admin-hotels-header">
        <div>
          <Link to="/admin" className="admin-hotels-back">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1>Hotel Management</h1>
          <p>Manage hotels, details, images and availability.</p>
        </div>

        <button
          className="admin-hotels-add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add New Hotel
        </button>
      </div>

      <div className="admin-hotels-summary">
        <div>
          <Hotel size={24} />
          <span>Total Hotels</span>
          <strong>{hotels.length}</strong>
        </div>

        <div>
          <Power size={24} />
          <span>Active Hotels</span>
          <strong>
            {hotels.filter((hotel) => hotel.isActive).length}
          </strong>
        </div>

        <div>
          <Power size={24} />
          <span>Inactive Hotels</span>
          <strong>
            {hotels.filter((hotel) => !hotel.isActive).length}
          </strong>
        </div>
      </div>

      {message && (
        <div className="admin-hotels-message">{message}</div>
      )}

      {error && (
        <div className="admin-hotels-error">{error}</div>
      )}

      {showForm && (
        <div className="admin-hotel-form-card">
          <div className="admin-hotel-form-heading">
            <div>
              <h2>{editingId ? "Edit Hotel" : "Add New Hotel"}</h2>
              <p>Enter the hotel information below.</p>
            </div>

            <button
              type="button"
              className="admin-hotel-close-btn"
              onClick={() => setShowForm(false)}
            >
              <X size={21} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="admin-hotel-form-grid">
              <div className="admin-hotel-field">
                <label>Hotel Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter hotel name"
                  required
                />
              </div>

              <div className="admin-hotel-field">
                <label>Destination *</label>
                <select
                  name="destination"
                  value={form.destination}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select destination</option>
                  {destinations.map((destination) => (
                    <option
                      key={destination._id}
                      value={destination._id}
                    >
                      {destination.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-hotel-field">
                <label>Location *</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="City, State"
                  required
                />
              </div>

              <div className="admin-hotel-field">
                <label>Price Per Night (₹) *</label>
                <input
                  type="number"
                  name="pricePerNight"
                  value={form.pricePerNight}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              <div className="admin-hotel-field">
                <label>Rating</label>
                <input
                  type="number"
                  name="rating"
                  value={form.rating}
                  onChange={handleChange}
                  min="0"
                  max="5"
                  step="0.1"
                />
              </div>

              <div className="admin-hotel-field">
                <label>Total Reviews</label>
                <input
                  type="number"
                  name="totalReviews"
                  value={form.totalReviews}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              <div className="admin-hotel-field">
                <label>Contact Number</label>
                <input
                  name="contactNumber"
                  value={form.contactNumber}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                />
              </div>

              <div className="admin-hotel-field">
                <label>Address</label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter full address"
                />
              </div>

              <div className="admin-hotel-field admin-hotel-full">
                <label>Amenities</label>
                <input
                  name="amenities"
                  value={form.amenities}
                  onChange={handleChange}
                  placeholder="WiFi, Swimming Pool, Restaurant"
                />
                <small>Separate amenities with commas.</small>
              </div>

              <div className="admin-hotel-field admin-hotel-full">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Enter hotel description"
                  required
                />
              </div>

              <div className="admin-hotel-field admin-hotel-full">
                <label>
                  <Upload size={16} />
                  Hotel Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setImage(e.target.files?.[0] || null)
                  }
                />

                <small>
                  Maximum image size: 5 MB. Image uploads to Cloudinary.
                  {editingId && " Leave empty to keep the current image."}
                </small>
              </div>

              <div className="admin-hotel-active-field">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  id="hotel-active"
                />
                <label htmlFor="hotel-active">
                  Hotel is active and visible to customers
                </label>
              </div>
            </div>

            <div className="admin-hotel-form-actions">
              <button
                type="button"
                className="admin-hotel-cancel-btn"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-hotels-add-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Hotel"
                  : "Save Hotel"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-hotels-table-card">
        <div className="admin-hotels-table-heading">
          <div>
            <h2>All Hotels</h2>
            <p>View and manage your hotel listings.</p>
          </div>

          <button
            className="admin-hotels-refresh-btn"
            onClick={fetchHotels}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="admin-hotels-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search hotels, locations or destinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="admin-hotels-empty">Loading hotels...</div>
        ) : filteredHotels.length === 0 ? (
          <div className="admin-hotels-empty">
            No hotels found.
          </div>
        ) : (
          <div className="admin-hotels-table-wrapper">
            <table className="admin-hotels-table">
              <thead>
                <tr>
                  <th>Hotel</th>
                  <th>Destination</th>
                  <th>Price / Night</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredHotels.map((hotel) => (
                  <tr key={hotel._id}>
                    <td>
                      <div className="admin-hotel-name-cell">
                        {hotel.image ? (
                          <img
                            src={hotel.image}
                            alt={hotel.name}
                          />
                        ) : (
                          <div className="admin-hotel-no-image">
                            <Hotel size={22} />
                          </div>
                        )}

                        <div>
                          <strong>{hotel.name}</strong>
                          <span>
                            <MapPin size={13} />
                            {hotel.location}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      {hotel.destination?.name || "—"}
                    </td>

                    <td>
                      ₹{Number(hotel.pricePerNight || 0).toLocaleString("en-IN")}
                    </td>

                    <td>{hotel.rating || 0} / 5</td>

                    <td>
                      <span
                        className={
                          hotel.isActive
                            ? "admin-hotel-status active"
                            : "admin-hotel-status inactive"
                        }
                      >
                        {hotel.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-hotel-actions">
                       <button
  type="button"
  title="Edit hotel"
  className="admin-hotel-edit-btn"
  onClick={() => {
    console.log("Edit clicked:", hotel);
    openEditForm(hotel);
  }}
>
  <Pencil size={16} />
</button>

                        <button
                          title={
                            hotel.isActive
                              ? "Deactivate hotel"
                              : "Activate hotel"
                          }
                          className="admin-hotel-toggle-btn"
                          onClick={() => handleToggleStatus(hotel)}
                        >
                          <Power size={16} />
                        </button>

                        <button
                          title="Delete hotel"
                          className="admin-hotel-delete-btn"
                          onClick={() => handleDelete(hotel._id)}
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
      </div>
    </div>
  );
};

export default AdminHotels;
