import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout, isAgentOrAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand-mark" aria-label="Gadapa Home">
        Gadapa
        <span className="brand-dot" />
      </Link>

      <nav className="nav-links" aria-label="Main navigation">
        <NavLink to="/?type=SALE" className="nav-link">Buy</NavLink>
        <NavLink to="/?type=RENT" className="nav-link">Rent</NavLink>
        <NavLink to="/saved" className="nav-link">Saved</NavLink>
        <NavLink to="/compare" className="nav-link">Compare</NavLink>

        {user?.role === 'CUSTOMER' && (
          <NavLink to="/my-activity" className="nav-link">My Visits</NavLink>
        )}

        {isAgentOrAdmin && (
          <>
            <NavLink to="/agent-desk" className="nav-link">Agent Desk</NavLink>
            <NavLink to="/my-listings" className="nav-link">Listings</NavLink>
            <NavLink to="/properties/new" className="btn-pill btn-kumkum btn-sm">+ Add Home</NavLink>
          </>
        )}

        {user?.role === 'ADMIN' && (
          <NavLink to="/admin" className="nav-link">Admin</NavLink>
        )}

        {user ? (
          <div className="nav-user-pill">
            <Link to="/profile" style={{ fontWeight: 600 }}>{user.name.split(' ')[0]}</Link>
            <span className="nav-role-tag">{user.role}</span>
            <button type="button" onClick={handleLogout} className="btn-pill btn-outline btn-sm">
              Logout
            </button>
          </div>
        ) : (
          <>
            <NavLink to="/login" className="nav-link">Login</NavLink>
            <NavLink to="/register" className="btn-pill btn-indigo btn-sm">Register</NavLink>
          </>
        )}

        <NotificationBell />
      </nav>
    </header>
  );
}
