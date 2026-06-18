import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from './Loader';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader fullPage />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    // Redirect to appropriate dashboard based on role
    const dest =
      user.role === 'admin'
        ? '/admin'
        : user.role === 'agent'
        ? '/agent'
        : '/dashboard';
    return <Navigate to={dest} replace />;
  }

  return children;
};

export default ProtectedRoute;
