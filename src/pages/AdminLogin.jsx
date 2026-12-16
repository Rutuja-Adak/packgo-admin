
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, Lock, Mail } from "lucide-react";
import "./AdminLogin.css";

const AdminLogin = () => {
  const { login, isAuthenticated, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-loader"></div>
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        {/* HEADER */}
        <div className="admin-login-header">

          <div className="admin-login-icon">
            <ShieldCheck size={34} strokeWidth={1.8} />
          </div>

          <span className="admin-login-tag">
            PACKGO MANAGEMENT
          </span>

          <h1>Welcome Back</h1>

          <p>
            Sign in to manage and monitor your platform.
          </p>

        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="admin-login-form">

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          <div className="admin-form-group">

            <label htmlFor="admin-email">
              Email Address
            </label>

            <div className="admin-input-wrapper">
              <Mail size={19} />

              <input
                id="admin-email"
                type="email"
                placeholder="Enter your admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

          </div>

          <div className="admin-form-group">

            <label htmlFor="admin-password">
              Password
            </label>

            <div className="admin-input-wrapper">
              <Lock size={19} />

              <input
                id="admin-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

          </div>

          <button
            type="submit"
            className="admin-login-button"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Login to Admin Panel"}
          </button>

        </form>

        {/* FOOTER */}
        <div className="admin-login-footer">
          <ShieldCheck size={15} />
          <span>Secure Admin Access</span>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;
