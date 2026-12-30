import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);

  const fetchUnread = () => {
    if (!user) {
      setUnread(0);
      return;
    }
    api
      .get('/notifications/my/unread-count')
      .then((res) => setUnread(Number(res.data?.count || 0)))
      .catch(() => {});
  };

  useEffect(() => {
    fetchUnread();
    if (!user) return undefined;
    const timer = setInterval(fetchUnread, 8000);
    return () => clearInterval(timer);
  }, [user]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const toggleOpen = async () => {
    const next = !open;
    setOpen(next);
    if (next && user) {
      setLoading(true);
      try {
        const res = await api.get('/notifications/my');
        setItems(res.data || []);
        setUnread((res.data || []).filter((n) => !n.readFlag).length);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, readFlag: true } : n)));
      setUnread((prev) => Math.max(0, prev - 1));
    } catch {
      // ignore quietly
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/my/read-all');
      setItems((prev) => prev.map((n) => ({ ...n, readFlag: true })));
      setUnread(0);
    } catch {
      // ignore quietly
    }
  };

  return (
    <div className="bell-wrap" ref={boxRef}>
      <button
        type="button"
        className={`nav-circle-badge ${unread > 0 ? 'has-unread' : ''}`}
        onClick={toggleOpen}
        title="Notifications"
        aria-label={`Notifications (${unread} unread)`}
      >
        <span aria-hidden="true">🔔</span>
        {unread > 0 && <span className="bell-count">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="bell-dropdown" role="dialog" aria-label="Notifications list">
          <div className="bell-head">
            <strong>Notifications</strong>
            {user && unread > 0 && (
              <button type="button" className="bell-clear-btn" onClick={markAllRead}>
                Mark all read
              </button>
            )}
          </div>

          {!user ? (
            <p className="bell-empty">
              <Link to="/login" onClick={() => setOpen(false)} style={{ color: 'var(--kumkum)', fontWeight: 700 }}>
                Login
              </Link>{' '}
              to see your live enquiry and visit notifications.
            </p>
          ) : loading ? (
            <p className="bell-empty">Loading notifications...</p>
          ) : items.length === 0 ? (
            <p className="bell-empty">No notifications yet. Events arrive via Kafka.</p>
          ) : (
            <div className="bell-list">
              {items.map((n) => (
                <div
                  key={n.id}
                  className={`bell-item ${n.readFlag ? '' : 'unread'}`}
                  onClick={() => !n.readFlag && markRead(n.id)}
                >
                  <div className="bell-item-top">
                    <span className={`bell-topic ${n.eventType === 'visit-booked' ? 'topic-visit' : 'topic-enq'}`}>
                      {n.eventType}
                    </span>
                    {!n.readFlag && <span className="bell-unread-dot" />}
                  </div>
                  <div className="bell-item-title">{n.title}</div>
                  <div className="bell-item-msg">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
