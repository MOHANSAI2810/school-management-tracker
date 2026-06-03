import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import AdminRegister from './pages/AdminRegister';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import ManageClasses from './pages/ManageClasses';
import ManageStaff from './pages/ManageStaff';
import ManageStudents from './pages/ManageStudents';
import LoginDebug from './components/LoginDebug';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<AdminRegister />} 
          />
          <Route path="/debug" element={<LoginDebug />} />
          <Route path="/admin" element={
            <PrivateRoute role="admin">
              <AdminDashboard />
            </PrivateRoute>
          } />
          <Route path="/admin/classes" element={
            <PrivateRoute role="admin">
              <ManageClasses />
            </PrivateRoute>
          } />
          <Route path="/admin/staff" element={
            <PrivateRoute role="admin">
              <ManageStaff />
            </PrivateRoute>
          } />
          <Route path="/admin/students" element={
            <PrivateRoute role="admin">
              <ManageStudents />
            </PrivateRoute>
          } />
          <Route path="/staff" element={
            <PrivateRoute role="staff">
              <StaffDashboard />
            </PrivateRoute>
          } />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;