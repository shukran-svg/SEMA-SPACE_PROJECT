
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ProtectedRoute from './components/ProtectedRoute';

import StudentLayout from './layouts/StudentLayout';
import CounsellorLayout from './layouts/CounsellorLayout';
import AdminLayout from './layouts/AdminLayout';

import StudentDashboard from './pages/student/Dashboard';
import Checkins from './pages/student/Checkins';
import Progress from './pages/student/Progress';
import Journal from './pages/student/Journal';
import CounsellingStudent from './pages/student/Counselling';
import Resources from './pages/student/Resources';
import Fund from './pages/student/Fund';

import CounsellorDashboard from './pages/counsellor/Dashboard';
import CounsellorCases from './pages/counsellor/Cases';

import AdminDashboard from './pages/admin/Dashboard';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-5 text-center">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          user ? (
            <Navigate
              to={
                user.role === 'ADMIN'
                  ? '/admin'
                  : user.role === 'COUNSELLOR'
                    ? '/counsellor'
                    : '/student'
              }
            />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      {/* STUDENT ROUTES */}
      <Route
        path="/student"
        element={
          <ProtectedRoute role="STUDENT">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="checkins" element={<Checkins />} />
        <Route path="progress" element={<Progress />} />
        <Route path="journal" element={<Journal />} />
        <Route path="counselling" element={<CounsellingStudent />} />
        <Route path="resources" element={<Resources />} />
        <Route path="fund" element={<Fund />} />
      </Route>

      {/* COUNSELLOR ROUTES */}
      <Route
        path="/counsellor"
        element={
          <ProtectedRoute role="COUNSELLOR">
            <CounsellorLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<CounsellorDashboard />} />
        <Route path="cases" element={<CounsellorCases />} />
        <Route path="fund" element={<Fund />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="ADMIN">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="fund" element={<Fund />} />
      </Route>
    </Routes>
  );
}
