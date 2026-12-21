import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RequireRole({ role, roles }) {
  const { role: currentRole } = useAuth();

  if (!currentRole) return <Navigate to="/" replace />;

  const allowedRoles = roles || [role];
  if (!allowedRoles.includes(currentRole)) {
    return <Navigate to={currentRole === 'student' ? '/issues' : '/admin'} replace />;
  }

  return <Outlet />;
}
