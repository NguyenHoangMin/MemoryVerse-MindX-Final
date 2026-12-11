import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ImageIcon,
  FolderOpen,
  Clock3,
  Heart,
  Search,
  Users,
  MapPin,
  Sparkles,
  BookOpenText,
  UserCircle,
  Settings,
  ShieldCheck,
  LogOut
} from 'lucide-react';

const groups = [
  {
    title: 'MAIN',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/memories', label: 'Memories', icon: ImageIcon },
      { to: '/albums', label: 'Albums', icon: FolderOpen },
      { to: '/timeline', label: 'Timeline', icon: Clock3 },
      { to: '/favorites', label: 'Favorites', icon: Heart }
    ]
  },
  {
    title: 'EXPLORE',
    items: [
      { to: '/search', label: 'Search', icon: Search },
      { to: '/family', label: 'Family', icon: Users },
      { to: '/locations', label: 'Locations', icon: MapPin }
    ]
  },
  {
    title: 'AI',
    items: [
      { to: '/ai', label: 'AI Stories', icon: Sparkles }
    ]
  },
  {
    title: 'ACCOUNT',
    items: [
      { to: '/profile', label: 'Profile', icon: UserCircle },
      { to: '/settings', label: 'Settings', icon: Settings }
    ]
  }
];

export default function Sidebar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand-wrap">
        <div className="brand-mark">✦</div>
        <div>
          <p className="brand-label">MemoryVerse</p>
          <small>Personal archive</small>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {groups.map((group) => (
          <div key={group.title} className="nav-group">
            <span className="nav-group-label">{group.title}</span>
            {group.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/dashboard'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        ))}

        {user?.role === 'admin' && (
          <div className="nav-group">
            <span className="nav-group-label">ADMIN</span>
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShieldCheck size={18} />
              <span>Admin</span>
            </NavLink>
          </div>
        )}

        <div className="nav-group nav-group-utility">
          <NavLink to="/stories" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <BookOpenText size={18} />
            <span>Stories</span>
          </NavLink>
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="user-mini-card">
          <span className="user-mini-avatar">
            {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
          </span>
          <div>
            <strong>{user?.full_name || 'User'}</strong>
            <small>{user?.role || 'member'}</small>
          </div>
        </div>

        <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
