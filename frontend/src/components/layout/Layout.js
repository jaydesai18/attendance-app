import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navConfig = {
  admin: [
    { section: 'Main', items: [{ to: '/dashboard', icon: '🏠', label: 'Dashboard' }] },
    { section: 'Management', items: [
      { to: '/users', icon: '👥', label: 'Users' },
      { to: '/staff', icon: '👤', label: 'Staff List' },
    ]},
    { section: 'Reports', items: [
      { to: '/attendance-history', icon: '📋', label: 'Attendance Log' },
      { to: '/reports', icon: '📊', label: 'Staff Reports' },
    ]},
    { section: 'Account', items: [{ to: '/profile', icon: '⚙️', label: 'Settings' }] },
  ],
  manager: [
    { section: 'Main', items: [{ to: '/dashboard', icon: '🏠', label: 'Dashboard' }] },
    { section: 'Staff', items: [{ to: '/staff', icon: '👥', label: 'Staff List' }] },
    { section: 'Reports', items: [
      { to: '/attendance-history', icon: '📋', label: 'Attendance Log' },
      { to: '/reports', icon: '📊', label: 'Staff Reports' },
    ]},
    { section: 'Account', items: [{ to: '/profile', icon: '⚙️', label: 'My Profile' }] },
  ],
  staff: [
    { section: 'Main', items: [{ to: '/dashboard', icon: '🏠', label: 'Dashboard' }] },
    { section: 'Attendance', items: [
      { to: '/attendance', icon: '⏰', label: 'Check-In / Check-Out' },
      { to: '/attendance-history', icon: '📋', label: 'Attendance History' },
    ]},
    { section: 'Account', items: [{ to: '/profile', icon: '👤', label: 'My Profile' }] },
  ],
};

const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Welcome back!' },
  '/users': { title: 'User Management', subtitle: 'Manage all system users' },
  '/staff': { title: 'Staff List', subtitle: 'View and manage staff members' },
  '/attendance': { title: 'Check-In / Check-Out', subtitle: 'Mark your attendance' },
  '/attendance-history': { title: 'Attendance History', subtitle: 'View attendance records' },
  '/reports': { title: 'Staff Reports', subtitle: 'Attendance analytics & reports' },
  '/profile': { title: 'My Profile', subtitle: 'View and edit your profile' },
};

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  const nav = navConfig[user?.role] || [];
  const pageInfo = pageTitles[location.pathname] || { title: 'Page', subtitle: '' };
  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <div className="app-layout">
      {/* Sidebar overlay on mobile */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">📅</div>
          <div>
            <h2>AttendTrack</h2>
            <span>Management System</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {nav.map((section) => (
            <div className="nav-section" key={section.section}>
              <div className="nav-section-label">{section.section}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
            <button className="logout-btn" onClick={handleLogout} title="Logout">🚪</button>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              style={{ display: 'none', background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >☰</button>
            <div>
              <div className="topbar-title">{pageInfo.title}</div>
              <div className="topbar-subtitle">{pageInfo.subtitle}</div>
            </div>
          </div>
          <div className="topbar-right">
            <span className={`badge badge-${user?.role}`}>{user?.role}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
