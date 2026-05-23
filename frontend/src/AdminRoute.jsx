import { Navigate } from 'react-router-dom';
import { getToken, getRole } from './api/index';

export default function AdminRoute({ children }) {
  const token = getToken();
  const role = getRole();
  return token && role === 'ADMIN' ? children : <Navigate to="/login" replace />;
}
