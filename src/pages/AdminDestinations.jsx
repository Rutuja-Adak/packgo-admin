
import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Plus,
  RefreshCw,
  X,
  Upload,
  Search,
  Pencil,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminDestinations.css";



const initialForm = {
  name: "",
  city: "",
  state: "",
  country: "India",
  region: "",
  category: "",
  description: "",
  bestTimeToVisit: "",
  entryFee: "",
  tags: "",
  popular: false,
  featured: false,
};

const AdminDestinations = () => {
  const { token } = useAuth();

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [totalDestinations, setTotalDestinations] = useState(0);

  
  const fetchDestinations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/destinations?limit=100");

      setDestinations(response.data.destinations || []);
setTotalDestinations(response.data.totalDestinations || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load destinations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchDestinations();
  }, [token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setImage(selectedFile);
    setMessage("");
  };

  // Open form for adding a new destination
  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setImage(null);
    setMessage("");
    setShowForm(true);
  };

  // Open form with existing destination information
  const openEditForm = (destination) => {
    setEditingId(destination._id);

    setForm({
      name: destination.name || "",
      city: destination.city || "",
      state: destination.state || "",
      country: destination.country || "India",
      region: destination.region || "",
      category: destination.category || "",
      description: destination.description || "",
      bestTimeToVisit: destination.bestTimeToVisit || "",
      entryFee: destination.entryFee || "",
      tags: Array.isArray(destination.tags)
        ? destination.tags.join(", ")
        : "",
      popular: Boolean(destination.popular),
      featured: Boolean(destination.featured),
    });

    setImage(null);
    setMessage("");
    setShowForm(true);
  };

  // Create or update destination
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      const payload = {
        ...form,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      let response;

      if (editingId) {
      response = await api.put(`/destinations/${editingId}`, payload);
      } else {
        response = await api.post("/destinations", payload);
      }

      const savedDestination = response.data.destination;

      // Upload or replace image only when a new image is selected
      if (image && savedDestination?.slug) {
        const imageData = new FormData();
        imageData.append("image", image);

        await api.put(`/destinations/${savedDestination.slug}/image`, imageData);
      }

      setMessage(
        editingId
          ? "Destination updated successfully!"
          : "Destination created successfully!"
      );

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);
      setImage(null);

      await fetchDestinations();
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Unable to save destination. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a destination
  const handleDelete = async (destination) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${destination.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setMessage("");
      setError("");

      await api.delete(`/destinations/${destination._id}`);

      setMessage(`${destination.name} deleted successfully.`);
      await fetchDestinations();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to delete destination."
      );
    }
  };

  const filteredDestinations = destinations.filter((destination) => {
    const searchText = search.toLowerCase();

    return (
      destination.name?.toLowerCase().includes(searchText) ||
      destination.city?.toLowerCase().includes(searchText) ||
      destination.region?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="admin-destinations-page">
      <div className="admin-destinations-header">
        <div>
         <Link to="/admin" className="admin-back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <span className="admin-label">DESTINATION MANAGEMENT</span>
          <h1>Manage Destinations</h1>
          <p>View and manage all destinations available on PackGo.</p>
        </div>

        <div className="admin-destination-header-actions">
          <button
            className="admin-refresh-btn"
            onClick={fetchDestinations}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="admin-add-destination-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Destination
          </button>
        </div>
      </div>

      {message && (
        <div className="admin-form-message">{message}</div>
      )}

      <div className="admin-destination-toolbar">
        <div className="admin-destination-count">
          <MapPin size={21} />
          <div>
           <h3>{totalDestinations}</h3>
            <p>Total Destinations</p>
          </div>
        </div>

        <div className="admin-destination-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search destinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="admin-message">Loading destinations...</div>
      ) : error ? (
        <div className="admin-error">{error}</div>
      ) : filteredDestinations.length === 0 ? (
        <div className="admin-message">No destinations found.</div>
      ) : (
        <div className="admin-destinations-table-wrapper">
          <table className="admin-destinations-table">
            <thead>
              <tr>
                <th>Destination</th>
                <th>City</th>
                <th>Region</th>
                <th>Category</th>
                <th>Featured</th>
                <th>Popular</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredDestinations.map((destination) => (
                <tr key={destination._id}>
                  <td>
                    <div className="admin-destination-name">
                      {destination.image ? (
                        <img
                          src={destination.image}
                          alt={destination.name}
                        />
                      ) : (
                        <div className="admin-destination-placeholder">
                          <MapPin size={20} />
                        </div>
                      )}

                      <div>
                        <strong>{destination.name}</strong>
                        <small>{destination.slug}</small>
                      </div>
                    </div>
                  </td>

                  <td>{destination.city}</td>
                  <td>{destination.region}</td>
                  <td>{destination.category}</td>
                  <td>{destination.featured ? "Yes" : "No"}</td>
                  <td>{destination.popular ? "Yes" : "No"}</td>

                  <td>
                    <div className="admin-destination-actions">
                      <button
                        type="button"
                        className="admin-edit-destination-btn"
                        onClick={() => openEditForm(destination)}
                        title="Edit destination"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="admin-delete-destination-btn"
                        onClick={() => handleDelete(destination)}
                        title="Delete destination"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="admin-modal-overlay">
          <div className="admin-destination-modal">
            <div className="admin-modal-header">
              <div>
                <span className="admin-label">
                  {editingId ? "EDIT DESTINATION" : "NEW DESTINATION"}
                </span>

                <h2>
                  {editingId ? "Edit Destination" : "Add Destination"}
                </h2>

                <p>
                  {editingId
                    ? "Update the existing destination information."
                    : "Enter the destination information below."}
                </p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-form-grid">
                <div className="admin-form-group">
                  <label>Destination Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>City *</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>State *</label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>Country</label>
                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>Region *</label>
                  <select
                    name="region"
                    value={form.region}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Region</option>
                    <option value="North India">North India</option>
                    <option value="South India">South India</option>
                    <option value="East India">East India</option>
                    <option value="West India">West India</option>
                    <option value="Central India">Central India</option>
                    <option value="Northeast India">Northeast India</option>
                  </select>
                </div>

                <div className="admin-form-group">
                  <label>Category *</label>
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>Best Time to Visit</label>
                  <input
                    name="bestTimeToVisit"
                    value={form.bestTimeToVisit}
                    onChange={handleChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>Entry Fee</label>
                  <input
                    name="entryFee"
                    value={form.entryFee}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Tags / Highlights</label>
                <input
                  name="tags"
                  value={form.tags}
                  onChange={handleChange}
                  placeholder="Nature, Adventure, Photography"
                />
                <small>Separate each tag with a comma.</small>
              </div>

              <div className="admin-form-group">
                <label>
                  {editingId ? "Replace Destination Image (optional)" : "Destination Image"}
                </label>

                <label className="admin-image-upload">
                  <Upload size={21} />
                  <span>
                    {image
                      ? image.name
                      : editingId
                        ? "Choose a new image to replace the existing one"
                        : "Choose destination image"}
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>

                <small>
                  {editingId
                    ? "Leave empty to keep the current image."
                    : "Image will be uploaded to Cloudinary."}
                </small>
              </div>

              <div className="admin-form-checkboxes">
                <label>
                  <input
                    type="checkbox"
                    name="featured"
                    checked={form.featured}
                    onChange={handleChange}
                  />
                  Featured Destination
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="popular"
                    checked={form.popular}
                    onChange={handleChange}
                  />
                  Popular Destination
                </label>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Save Destination"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDestinations;
