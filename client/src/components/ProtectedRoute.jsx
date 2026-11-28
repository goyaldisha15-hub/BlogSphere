import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './Skeleton';
import EmptyState from './EmptyState';

// <ProtectedRoute>            -> any logged-in user
// <ProtectedRoute roles={[]}> -> role-based page (RBAC on the frontend)
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) {
    return <EmptyState icon="shield" title="403 – Access denied" text={`Your role (${user.role}) can’t open this page.`} />;
  }
  return children;
}
