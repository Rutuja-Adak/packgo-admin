
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminDestinations from "./pages/AdminDestinations";
import AdminHotels from "./pages/AdminHotels";
import AdminFlights from "./pages/AdminFlights";
import AdminBookings from "./pages/AdminBookings";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Admin Login */}
          <Route path="/login" element={<AdminLogin />} />

          {/* Protected Admin Pages */}
          <Route element={<ProtectedRoute />}>
            <Route
              element={
                <AdminLayout>
                  <></>
                </AdminLayout>
              }
            >
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/destinations" element={<AdminDestinations />} />
              <Route path="/admin/hotels" element={<AdminHotels />} />
              <Route path="/admin/flights" element={<AdminFlights />} />
              <Route path="/admin/bookings" element={<AdminBookings />} />
            </Route>
          </Route>

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
