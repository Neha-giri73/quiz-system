import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getNotificationsApi, markAllReadApi, markReadApi } from '../api/index';
import './NotificationsPage.css';

const iconByType = {
  QUIZ_SCHEDULED: '📝',
  QUIZ_RESULT: '🏆',
  REMINDER: '⏰',
  ACHIEVEMENT: '🏅',
};

const formatTimeAgo = (timestamp) => {
  if (!timestamp) return 'Unknown';
  const now = new Date();
  const date = new Date(timestamp);
  const diffSeconds = Math.floor((now - date) / 1000);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  const days = Math.floor(diffSeconds / 86400);
  return `${days}d ago`;
};

const groupNotifications = (items) => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a, b) => {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  };

  const groups = { Today: [], Yesterday: [], Earlier: [] };

  items.forEach((item) => {
    const created = new Date(item.createdAt || item.timestamp || item.date);
    if (isSameDay(created, today)) {
      groups.Today.push(item);
    } else if (isSameDay(created, yesterday)) {
      groups.Yesterday.push(item);
    } else {
      groups.Earlier.push(item);
    }
  });

  return groups;
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    const loadNotifications = async () => {
      setLoading(true);
      try {
        const response = await getNotificationsApi();
        setNotifications(response?.data?.data || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load notifications');
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const grouped = useMemo(() => groupNotifications(notifications), [notifications]);
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const handleMarkAll = async () => {
    if (!notifications.length || unreadCount === 0) return;
    setMarkingAll(true);
    try {
      await markAllReadApi();
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to mark notifications read');
    } finally {
      setMarkingAll(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await markReadApi(notification.id);
        setNotifications((current) => current.map((item) => (item.id === notification.id ? { ...item, isRead: true } : item)));
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to mark notification read');
      }
    }

    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
  };

  return (
    <main className="notifications-page page-enter">
      <div className="notifications-shell glass-card">
        <header className="notifications-header">
          <div>
            <p className="section-label">Notifications</p>
            <h1>Recent updates</h1>
            <p className="section-copy">Stay up to date with quiz schedules, results, reminders, and achievements.</p>
          </div>
          <button className="ghost-button" type="button" onClick={handleMarkAll} disabled={markingAll || unreadCount === 0}>
            Mark all as read
          </button>
        </header>

        {loading ? (
          <div className="notifications-loading">Loading notifications…</div>
        ) : notifications.length === 0 ? (
          <div className="empty-state notification-empty">🔔 You're all caught up!</div>
        ) : (
          <div className="notification-groups">
            {Object.entries(grouped).map(([groupName, items]) =>
              items.length ? (
                <section key={groupName} className="notification-group">
                  <h2>{groupName}</h2>
                  <div className="notification-list">
                    {items.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        className={`notification-card ${notification.isRead ? '' : 'unread'}`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <span className="notification-icon">{iconByType[notification.type] || '🔔'}</span>
                        <div className="notification-body">
                          <h3 className={notification.isRead ? '' : 'notification-title-unread'}>{notification.title || 'Notification'}</h3>
                          <p>{notification.message || notification.description || 'Tap to view details.'}</p>
                        </div>
                        <div className="notification-meta">
                          {!notification.isRead && <span className="unread-dot" />}
                          <span>{formatTimeAgo(notification.createdAt || notification.timestamp)}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null,
            )}
          </div>
        )}
      </div>
    </main>
  );
}
