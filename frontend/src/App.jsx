import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/UserManagement';
import Programs from './pages/Programs';
import ProgramDetails from './pages/ProgramDetails';
import Batches from './pages/Batches';
import BatchDetails from './pages/BatchDetails';
import StudentProfile from './pages/StudentProfile';
import ChangePassword from './pages/ChangePassword';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;

  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="users" element={
              <PrivateRoute roles={['ADMIN']}>
                <UserManagement />
              </PrivateRoute>
            } />
            <Route path="programs" element={
              <PrivateRoute roles={['ADMIN', 'PROGRAM_MANAGER']}>
                <Programs />
              </PrivateRoute>
            } />
            <Route path="programs/:id" element={
              <PrivateRoute roles={['ADMIN', 'PROGRAM_MANAGER']}>
                <ProgramDetails />
              </PrivateRoute>
            } />
            <Route path="batches" element={
              <PrivateRoute roles={['ADMIN', 'PROGRAM_MANAGER']}>
                <Batches />
              </PrivateRoute>
            } />
            <Route path="batches/:id" element={
              <PrivateRoute roles={['ADMIN', 'PROGRAM_MANAGER']}>
                <BatchDetails />
              </PrivateRoute>
            } />
            <Route path="students/:id" element={
              <PrivateRoute roles={['ADMIN', 'PROGRAM_MANAGER']}>
                <StudentProfile />
              </PrivateRoute>
            } />
            <Route path="change-password" element={<ChangePassword />} />
            <Route path="thesis" element={<div>Thesis Page (Coming Soon)</div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
