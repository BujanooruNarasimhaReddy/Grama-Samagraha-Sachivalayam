import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

import SignIn from '../pages/auth/SignIn';
import Register from '../pages/auth/Register';
import OtpVerify from '../pages/auth/OtpVerify';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

import Dashboard from '../pages/Dashboard';
import AadhaarServices from '../pages/AadhaarServices';
import RationServices from '../pages/RationServices';
import AgricultureServices from '../pages/AgricultureServices';
import LandRevenue from '../pages/LandRevenue';
import HealthServices from '../pages/HealthServices';
import Infrastructure from '../pages/Infrastructure';
import GreenVillage from '../pages/GreenVillage';
import Sanitation from '../pages/Sanitation';
import WelfareSchemes from '../pages/WelfareSchemes';
import HousingEmployment from '../pages/HousingEmployment';
import WomenChild from '../pages/WomenChild';
import Education from '../pages/Education';
import PanchayatAdmin from '../pages/PanchayatAdmin';
import Complaints from '../pages/Complaints';
import ApplicationTracking from '../pages/ApplicationTracking';
import EmployeeManagement from '../pages/EmployeeManagement';
import GisMap from '../pages/GisMap';
import Notifications from '../pages/Notifications';
import ReportsAnalytics from '../pages/ReportsAnalytics';
import SecurityAudit from '../pages/SecurityAudit';
import LeadershipDirectory from '../pages/LeadershipDirectory';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Authentication Routes */}
      <Route path="/auth/signin" element={<SignIn />} />
      <Route path="/auth/register" element={<Register />} />
      <Route path="/auth/otp-verify" element={<OtpVerify />} />
      <Route path="/auth/forgot-password" element={<ForgotPassword />} />
      <Route path="/auth/reset-password" element={<ResetPassword />} />

      {/* Protected Application Routes */}
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/aadhaar" element={<ProtectedRoute><AadhaarServices /></ProtectedRoute>} />
      <Route path="/ration" element={<ProtectedRoute><RationServices /></ProtectedRoute>} />
      <Route path="/agriculture" element={<ProtectedRoute><AgricultureServices /></ProtectedRoute>} />
      <Route path="/land-revenue" element={<ProtectedRoute><LandRevenue /></ProtectedRoute>} />
      <Route path="/health" element={<ProtectedRoute><HealthServices /></ProtectedRoute>} />
      <Route path="/infrastructure" element={<ProtectedRoute><Infrastructure /></ProtectedRoute>} />
      <Route path="/green-village" element={<ProtectedRoute><GreenVillage /></ProtectedRoute>} />
      <Route path="/sanitation" element={<ProtectedRoute><Sanitation /></ProtectedRoute>} />
      <Route path="/welfare" element={<ProtectedRoute><WelfareSchemes /></ProtectedRoute>} />
      <Route path="/housing-employment" element={<ProtectedRoute><HousingEmployment /></ProtectedRoute>} />
      <Route path="/women-child" element={<ProtectedRoute><WomenChild /></ProtectedRoute>} />
      <Route path="/education" element={<ProtectedRoute><Education /></ProtectedRoute>} />
      <Route path="/panchayat" element={<ProtectedRoute><PanchayatAdmin /></ProtectedRoute>} />
      <Route path="/complaints" element={<ProtectedRoute><Complaints /></ProtectedRoute>} />
      <Route path="/applications" element={<ProtectedRoute><ApplicationTracking /></ProtectedRoute>} />
      <Route path="/employees" element={<ProtectedRoute><EmployeeManagement /></ProtectedRoute>} />
      <Route path="/leadership" element={<ProtectedRoute><LeadershipDirectory /></ProtectedRoute>} />
      <Route path="/gis-map" element={<ProtectedRoute><GisMap /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><ReportsAnalytics /></ProtectedRoute>} />
      <Route path="/security" element={<ProtectedRoute><SecurityAudit /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
