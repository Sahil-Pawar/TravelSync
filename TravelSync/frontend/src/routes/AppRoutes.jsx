import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

// Public Pages
import Landing from "../pages/Landing";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import ForgotPassword from "../pages/Auth/ForgotPassword";

// Dedicated Tourist / Passenger Portal
import TouristPortal from "../pages/Tourist/TouristPortal";

// Protected Agency Dashboard & Features
import Dashboard from "../pages/Dashboard";
import Trips from "../pages/Trips/Trips";
import CreateTrip from "../pages/Trips/CreateTrip";
import MyTrips from "../pages/Trips/MyTrips";
import TripDetails from "../pages/Trips/TripDetails";
import Budget from "../pages/Budget";
import Checklist from "../pages/Checklist";
import Memories from "../pages/Memories";
import Profile from "../pages/Profile";
import Settings from "../pages/Settings";
import Journey from "../pages/Journey";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Tourist / Passenger Portal Routes */}
        <Route path="/tourist" element={<TouristPortal />} />
        <Route path="/passenger" element={<TouristPortal />} />

        {/* Protected Agency Suite Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/create" element={<CreateTrip />} />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route path="/trip/:id" element={<TripDetails />} />
          <Route path="/budget" element={<Budget />} />
          <Route path="/journey" element={<Journey />} />
          <Route path="/checklist" element={<Checklist />} />
          <Route path="/memories" element={<Memories />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;