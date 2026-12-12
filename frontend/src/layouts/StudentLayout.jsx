import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const loadNotifications = async () => {
    try {
      const response = await api.get('/counselling/notifications/');
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unread_count || 0);
    } catch (error) {
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markNotificationRead = async (notificationId) => {
    await api.post(`/counselling/notifications/${notificationId}/read/`);
    await loadNotifications();
  };

  const markAllNotificationsRead = async () => {
    await api.post('/counselling/notifications/read-all/');
    await loadNotifications();
  };

  const doLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navigation = [
    { name: 'Dashboard', path: '/student/dashboard', icon: '⌂' },
    { name: 'Check-ins', path: '/student/checkins', icon: '♡' },
    { name: 'My Progress', path: '/student/progress', icon: '↗' },
    { name: 'Private Journal', path: '/student/journal', icon: '▤' },
    { name: 'Counselling', path: '/student/counselling', icon: '☏' },
    { name: 'Resources', path: '/student/resources', icon: '▣' },
    { name: 'Wellness Support Fund', path: '/student/fund', icon: '💙' },
  ];

  return (
    <div className="app-layout">

      {/* Mobile menu button */}
      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        ☰
      </button>

      {/* Sidebar */}
      <aside className={`app-sidebar ${menuOpen ? 'sidebar-open' : ''}`}>

        <div className="sidebar-brand">
          <div className="brand-logo">S</div>

          <div>
            <h4>SemaSpace</h4>
            <small>Your wellbeing matters</small>
          </div>
        </div>

        <div className="sidebar-section-title">
          MAIN MENU
        </div>

        <nav className="sidebar-navigation">

          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-support">
            <div className="support-icon">✦</div>
            <h6>Your wellbeing comes first.</h6>
            <p>Small steps can make a meaningful difference.</p>
          </div>

          <button
            className="sidebar-logout"
            onClick={doLogout}
          >
            <span>↪</span> Sign Out
          </button>

        </div>

      </aside>

      {/* Main content */}
      <main className="app-main">

        <header className="app-topbar">

          <div>
            <span className="topbar-label">STUDENT WELLNESS PORTAL</span>
            <h5>Welcome back, {user?.username || 'Student'}!</h5>
          </div>

          <div className="topbar-notifications">
            <button
              type="button"
              className="notification-button"
              onClick={() => setNotificationsOpen((open) => !open)}
              aria-label="Notifications"
            >
              Notifications
              {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
            </button>

            {notificationsOpen && (
              <div className="notification-menu">
                <div className="notification-menu-heading">
                  <strong>Notifications</strong>
                  {unreadCount > 0 && (
                    <button type="button" onClick={markAllNotificationsRead}>Mark all read</button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <p className="notification-empty">No notifications</p>
                ) : notifications.map((notification) => (
                  <button
                    type="button"
                    className={`notification-item ${notification.is_read ? '' : 'unread'}`}
                    key={notification.id}
                    onClick={() => markNotificationRead(notification.id)}
                  >
                    <strong>{notification.title}</strong>
                    <span>{notification.message}</span>
                    <small>{new Date(notification.created_at).toLocaleString()}</small>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="topbar-profile">
            <div className="profile-avatar">
              {user?.username?.charAt(0).toUpperCase() || 'S'}
            </div>

            <div className="profile-details">
              <strong>{user?.username || 'Student'}</strong>
              <small>Student Account</small>
            </div>
          </div>

        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer className="app-footer">
          <span>© 2026 SemaSpace</span>
          <span>Your wellbeing. Your journey. Your space.</span>
        </footer>

      </main>

    </div>
  );
}
