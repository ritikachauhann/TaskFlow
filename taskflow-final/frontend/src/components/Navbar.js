import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_NOTIFICATIONS, MARK_ALL_READ } from '../utils/queries';
import { useSocket } from '../context/SocketContext';

export default function Navbar({ title }) {
  const [showNotifs, setShowNotifs] = useState(false);
  const { notifications: socketNotifs, setNotifications } = useSocket();

  const { data, refetch } = useQuery(GET_NOTIFICATIONS);
  const [markAllRead]     = useMutation(MARK_ALL_READ);

  const unreadCount = (data?.unreadCount || 0) + socketNotifs.length;

  const handleMarkAllRead = async () => {
    await markAllRead();
    setNotifications([]);
    refetch();
  };

  return (
    <header className="topbar">
      <h2 className="page-title">{title}</h2>
      <div className="topbar-right">
        <div className="notif-wrapper">
          <button className="btn-icon" onClick={() => setShowNotifs(!showNotifs)}>
            🔔
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </button>

          {showNotifs && (
            <div className="notif-panel">
              <div className="notif-header">
                <span>Notifications</span>
                <span className="notif-clear" onClick={handleMarkAllRead}>Mark all read</span>
              </div>
              {socketNotifs.map((n, i) => (
                <div key={i} className="notif-item unread">
                  <div className="notif-dot"></div>
                  <div>
                    <div className="notif-msg">{n.message}</div>
                    <div className="notif-time">Just now</div>
                  </div>
                </div>
              ))}
              {data?.notifications?.map(n => (
                <div key={n.id} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
                  {!n.isRead && <div className="notif-dot"></div>}
                  <div>
                    <div className="notif-msg">{n.message}</div>
                    <div className="notif-time">{n.createdAt}</div>
                  </div>
                </div>
              ))}
              {!data?.notifications?.length && !socketNotifs.length && (
                <div className="notif-empty">No notifications</div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
