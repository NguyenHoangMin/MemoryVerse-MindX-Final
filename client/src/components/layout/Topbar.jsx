import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Search } from 'lucide-react';

export default function Topbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <header className="app-topbar">
      <div className="topbar-search">
        <Search size={16} />
        <input type="text" placeholder="Search memories, places, stories..." readOnly />
      </div>

      <div className="topbar-actions">
        <button type="button" className="icon-btn" aria-label="Notifications">
          <Bell size={16} />
        </button>

        <div className="user-badge" onClick={() => navigate('/profile')}>
          <span className="user-badge-avatar">
            {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
          </span>
          <div>
            <strong>{user?.full_name || 'User'}</strong>
            <small>{user?.email || 'memory@example.com'}</small>
          </div>
        </div>

        <button type="button" className="logout-btn" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
