import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/',         label: 'Dashboard', icon: '⬡' },
  { path: '/board',    label: 'Board',     icon: '▦' },
  { path: '/projects', label: 'Projects',  icon: '◈' },
  { path: '/activity', label: 'Activity',  icon: '◷' },
];

export default function Sidebar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleColor = {
    admin:           '#6c7bff',
    project_manager: '#3ecf8e',
    team_member:     '#f5a623',
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">TF</div>
        <div>
          <div className="logo-name">TaskFlow</div>
          <div className="logo-tag">v1.0.0</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-label">Navigation</div>
        {navItems.map(item => (
          <div
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="user-card">
          <div className="avatar" style={{ background: roleColor[user?.role] + '22', color: roleColor[user?.role] }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role?.replace('_', ' ')}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">⏻</button>
        </div>
      </div>
    </aside>
  );
}
