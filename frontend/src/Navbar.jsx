import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getRole, getUsername, getToken, getUnreadCountApi } from './api/index';
import './Navbar.css';

const linkSets = {
  STUDENT: [
    { to: '/quizzes', label: 'Quizzes' },
    { to: '/my-results', label: 'My Results' },
    { to: '/performance', label: 'Performance' },
  ],
  TEACHER: [
    { to: '/teacher/dashboard', label: 'Dashboard' },
    { to: '/teacher/quizzes', label: 'My Quizzes' },
    { to: '/teacher/quiz/create', label: 'Create Quiz' },
  ],
  ADMIN: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/quizzes', label: 'Quizzes' },
  ],
};

export default function Navbar() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const role = getRole();
  const username = getUsername();
  const initials = useMemo(() => {
    if (!username) return 'Q';
    return username
      .split(/\s|_/)
      .map((part) => part[0]?.toUpperCase())
      .slice(0, 2)
      .join('');
  }, [username]);

  useEffect(() => {
    let interval;
    const fetchUnread = async () => {
      try {
        const response = await getUnreadCountApi();
        setUnreadCount(response?.data?.data || 0);
      } catch (error) {
        setUnreadCount(0);
      }
    };

    if (getToken()) {
      fetchUnread();
      interval = setInterval(fetchUnread, 30000);
    }
    return () => clearInterval(interval);
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('quizToken');
    localStorage.removeItem('quizUser');
    sessionStorage.removeItem('quizToken');
    sessionStorage.removeItem('quizUser');
    navigate('/login', { replace: true });
  };

  if (!getToken()) {
    return null;
  }

  const links = linkSets[role] || linkSets.STUDENT;

  return (
    <header className="app-navbar">
      <div className="navbar-left">
        <Link to={role === 'ADMIN' ? '/admin' : role === 'TEACHER' ? '/teacher/dashboard' : '/dashboard'} className="navbar-logo">
          <span className="logo-icon">🧠</span> QuizAI
        </Link>
      </div>
      <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'navbar-link active' : 'navbar-link')}>
            {link.label}
          </NavLink>
        ))}
        <button className="nav-close" type="button" onClick={() => { setMenuOpen(false); setDropdownOpen(false); }}>
          Close
        </button>
      </nav>
      <div className="navbar-right">
        <button className="notification-button" type="button" onClick={() => navigate('/notifications')}>
          <span className="bell">🔔</span>
          {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
        </button>
        <div className="avatar-menu">
          <button className="avatar-button" type="button" onClick={() => setDropdownOpen((o) => !o)}>
            {initials}
          </button>
          {dropdownOpen && (
            <div className="avatar-dropdown">
              <Link to="/profile" className="dropdown-link" onClick={() => setDropdownOpen(false)}>
                Profile
              </Link>
              <button className="dropdown-link" type="button" onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          )}
        </div>
        <button className="hamburger" type="button" onClick={() => setMenuOpen((open) => !open)}>
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
