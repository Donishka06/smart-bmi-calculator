import { NavLink } from 'react-router-dom';
import { History, LayoutDashboard, UserCircle2, X } from 'lucide-react';
import brandMark from '../assets/brand-mark.svg';
import { getInitials } from '../utils/bmiCalculator';
import { USE_MOCK_DATA } from '../services/api';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/history', label: 'BMI History', icon: History, end: false },
  { to: '/profile', label: 'My Profile', icon: UserCircle2, end: false },
];

export default function Sidebar({ isOpen, onClose, profile }) {
  return (
    <>
      <div
        className={`sidebar-backdrop${isOpen ? ' open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar${isOpen ? ' open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <img src={brandMark} alt="Smart BMI Calculator logo" className="sidebar-brand-icon" />
          <div className="sidebar-brand-text">
            <span className="sidebar-brand-title">Smart BMI</span>
            <span className="sidebar-brand-subtitle">Health Analytics</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">Navigation</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={19} className="nav-icon" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <NavLink to="/profile" onClick={onClose} className="sidebar-user-card">
          <div className="sidebar-user-avatar">{getInitials(profile?.fullName)}</div>
          <div className="sidebar-user-meta">
            <div className="sidebar-user-name">{profile?.fullName || 'Guest User'}</div>
            <div className="sidebar-user-email">{profile?.email || 'Manage profile'}</div>
          </div>
        </NavLink>

        <div className="sidebar-status-pill" title="Data source configuration in src/services/api.js">
          <span className={`status-dot${USE_MOCK_DATA ? ' mock' : ''}`} aria-hidden="true" />
          <span>{USE_MOCK_DATA ? 'Local Sample Data Mode' : 'Connected to REST API'}</span>
        </div>
      </aside>
    </>
  );
}
