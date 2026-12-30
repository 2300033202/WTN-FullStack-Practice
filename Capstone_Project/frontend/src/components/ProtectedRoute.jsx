import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, checking } = useAuth();

  if (checking) {
    return (
      <div className="page-container state-box">
        <div className="state-arch">...</div>
        <h3>Opening the doorway</h3>
        <p>Checking your login session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="page-container state-box">
        <div className="state-arch">!</div>
        <h3>Access restricted</h3>
        <p>This page is only for {allowedRoles.join(' or ')} accounts.</p>
      </div>
    );
  }

  return children;
}
