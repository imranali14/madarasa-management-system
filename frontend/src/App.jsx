import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthContext from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Auth/Login';

// Pages
import UserManagement from './pages/Admin/UserManagement';
import Leaves from './pages/Student/Leaves';
import Results from './pages/Student/Results';
import Attendance from './pages/Attendance';
import Homework from './pages/Homework';

import MyStudents from './pages/Teacher/MyStudents';
import AddResult from './pages/Teacher/AddResult';
import Announcements from './pages/Announcements';
import Chat from './pages/Chat';
import OnlineClasses from './pages/OnlineClasses';
import ScheduleClass from './pages/Admin/ScheduleClass';

import JoinClass from './components/JoinClass';

// Placeholder Pages
const DashboardHome = () => {
  const { user } = useContext(AuthContext); // Ensure AuthContext is imported or passed
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
      </div>
      <p className="text-gray-600">Welcome to Madrasa Momina Management System.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-700">Total Students</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">Active</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-700">Today's Attendance</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">Good</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-700">Pending Leaves</h3>
          <p className="text-3xl font-bold text-yellow-600 mt-2">Check Leaves</p>
        </div>
      </div>
    </div>
  );
};

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<DashboardHome />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="leaves" element={<Leaves />} />
            <Route path="results" element={<Results />} />
            <Route path="homework" element={<Homework />} />
            <Route path="my-students" element={<MyStudents />} />
            <Route path="teacher/add-result" element={<AddResult />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="chat" element={<Chat />} />
            <Route path="online-classes" element={<OnlineClasses />} />
            <Route path="schedules" element={<ScheduleClass />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
