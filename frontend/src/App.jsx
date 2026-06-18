import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Sidebar from './components/common/Sidebar';
import Navbar from './components/common/Navbar';
import Loader from './components/common/Loader';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User pages
import UserDashboard from './pages/user/UserDashboard';
import SubmitComplaint from './pages/user/SubmitComplaint';
import MyComplaints from './pages/user/MyComplaints';
import ComplaintView from './pages/user/ComplaintView';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageComplaints from './pages/admin/ManageComplaints';
import ManageUsers from './pages/admin/ManageUsers';
import AdminComplaintDetail from './pages/admin/AdminComplaintDetail';

// Agent pages
import AgentDashboard from './pages/agent/AgentDashboard';

// Shared
import NotFound from './pages/NotFound';

// Layout wrapper for authenticated pages
const AppLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <div className="bg-decoration" />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Navbar onMenuToggle={() => setSidebarOpen((o) => !o)} />
        <main style={{ position: 'relative', zIndex: 1 }}>
          {children}
        </main>
      </div>
    </div>
  );
};

const App = () => {
  const { loading, user } = useAuth();

  if (loading) return <Loader fullPage />;

  const defaultDash =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'agent'
      ? '/agent'
      : '/dashboard';

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a2e',
            color: '#f1f5f9',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '10px',
            fontSize: '0.875rem',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* Public routes */}
        <Route path="/login" element={user ? <Navigate to={defaultDash} replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={defaultDash} replace /> : <Register />} />

        {/* Root redirect */}
        <Route path="/" element={<Navigate to={user ? defaultDash : '/login'} replace />} />

        {/* ── User routes ── */}
        <Route path="/dashboard" element={
          <ProtectedRoute roles={['user']}>
            <AppLayout><UserDashboard /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/submit-complaint" element={
          <ProtectedRoute roles={['user']}>
            <AppLayout><SubmitComplaint /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/my-complaints" element={
          <ProtectedRoute roles={['user']}>
            <AppLayout><MyComplaints /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/complaints/:id" element={
          <ProtectedRoute roles={['user']}>
            <AppLayout><ComplaintView /></AppLayout>
          </ProtectedRoute>
        } />

        {/* ── Admin routes ── */}
        <Route path="/admin" element={
          <ProtectedRoute roles={['admin']}>
            <AppLayout><AdminDashboard /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/complaints" element={
          <ProtectedRoute roles={['admin']}>
            <AppLayout><ManageComplaints /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/complaints/:id" element={
          <ProtectedRoute roles={['admin']}>
            <AppLayout><AdminComplaintDetail /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute roles={['admin']}>
            <AppLayout><ManageUsers /></AppLayout>
          </ProtectedRoute>
        } />

        {/* ── Agent routes ── */}
        <Route path="/agent" element={
          <ProtectedRoute roles={['agent']}>
            <AppLayout><AgentDashboard /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/agent/complaints" element={
          <ProtectedRoute roles={['agent']}>
            <AppLayout><MyComplaints /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/agent/complaints/:id" element={
          <ProtectedRoute roles={['agent']}>
            <AppLayout><AdminComplaintDetail /></AppLayout>
          </ProtectedRoute>
        } />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
