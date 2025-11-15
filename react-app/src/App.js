import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.js";
import LoginPage from "./pages/LoginNew.js";
import SignupPage from "./pages/Signup.js";
import VefifyEmail from "./pages/VefifyEmail.js";
import SearchTrips from "./pages/SearchTrips.js";
import Booking from "./pages/Booking.js";
import Payment from "./pages/Payment.js";
import MyBookings from "./pages/MyBookings.js";
import Support from "./pages/Support.js";
import AdminAddBus from "./pages/AdminAddBus.js";
import AdminApproveRequests from "./pages/AdminApproveRequests.js";
import AdminScheduling from "./pages/AdminScheduling.js";
import BusOperatorDashboard from "./pages/BusOperatorDashboardAddBus.js";
import OperatorScheduleRequest from "./pages/OperatorScheduleRequest.js";
import OperatorMyBuses from "./pages/OperatorMyBuses.js";
import OperatorMyDrivers from "./pages/OperatorMyDrivers.js";
import OperatorTripAudit from "./pages/OperatorTripAudit.js";

import Profile from "./pages/Profile.js";


import ProtectedRoute from "./Components/ProtectedRoute.js";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/verify/:email/:token" element={<VefifyEmail />} />
          

          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          {/* User Routes */}
          <Route path="/search-trips" element={
            <ProtectedRoute requiredRole="customer">
              <SearchTrips />
            </ProtectedRoute>
          } />
          <Route path="/booking" element={
            <ProtectedRoute requiredRole="customer">
              <Booking />
            </ProtectedRoute>
          } />
          <Route path="/booking/:tripId" element={
            <ProtectedRoute requiredRole="customer">
              <Booking />
            </ProtectedRoute>
          } />
          <Route path="/payment/:bookingId" element={
            <ProtectedRoute requiredRole="customer">
              <Payment />
            </ProtectedRoute>
          } />
          <Route path="/my-bookings" element={
            <ProtectedRoute requiredRole="customer">
              <MyBookings />
            </ProtectedRoute>
          } />
          <Route path="/support" element={
            <ProtectedRoute>
              <Support />
            </ProtectedRoute>
          } />
          
          {/* Admin Routes */}
          <Route path="/admin/add-bus" element={
            <ProtectedRoute requiredRole="admin">
              <AdminAddBus />
            </ProtectedRoute>
          } />
          <Route path="/admin/approve-requests" element={
            <ProtectedRoute requiredRole="admin">
              <AdminApproveRequests />
            </ProtectedRoute>
          } />
          <Route path="/admin/scheduling" element={
            <ProtectedRoute requiredRole="admin">
              <AdminScheduling />
            </ProtectedRoute>
          } />
          
          {/* Bus Operator Routes */}
          <Route path="/operator/dashboard" element={
            <ProtectedRoute requiredRole="operator">
              <BusOperatorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/operator/schedule-request" element={
            <ProtectedRoute requiredRole="operator">
              <OperatorScheduleRequest />
            </ProtectedRoute>
          } />
          <Route path="/operator/my-buses" element={
            <ProtectedRoute requiredRole="operator">
              <OperatorMyBuses />
            </ProtectedRoute>
          } />
          <Route path="/operator/my-drivers" element={
            <ProtectedRoute requiredRole="operator">
              <OperatorMyDrivers />
            </ProtectedRoute>
          } />
          <Route path="/operator/trip-audit" element={
            <ProtectedRoute requiredRole="operator">
              <OperatorTripAudit />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;