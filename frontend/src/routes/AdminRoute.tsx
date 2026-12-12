import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

/** UX guard only: the API enforces admin rights on every admin request regardless. */
export function AdminRoute() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}
