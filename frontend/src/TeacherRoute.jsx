import { Navigate } from 'react-router-dom';
import { getToken, getRole } from './api/index';

export default function TeacherRoute({ children }) {
  const token = getToken();
  const role = getRole();
  return token && role === 'TEACHER' ? children : <Navigate to="/login" replace />;
}
