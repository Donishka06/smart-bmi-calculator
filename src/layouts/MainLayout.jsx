import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AlertCircle, Menu, RefreshCw } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ToastContainer from '../components/ToastContainer';
import { useAppData } from '../context/AppDataContext';

const PAGE_LABELS = {
  '/': 'Dashboard',
  '/history': 'BMI History',
  '/profile': 'My Profile',
};

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { profile, loading, error, reloadData } = useAppData();

  const currentLabel = PAGE_LABELS[pathname] || 'Dashboard';

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        profile={profile}
      />

      <div className="main-area">
        <header className="mobile-topbar">
          <div className="mobile-topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <span className="mobile-brand-text">Smart BMI</span>
          </div>
          <span className="mobile-page-tag">{currentLabel}</span>
        </header>

        <main className="page-content">
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>{error}</div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={reloadData}>
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="loading-state" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading your health dashboard…</span>
            </div>
          ) : (
            <Outlet />
          )}
        </main>

        <footer className="app-footer">
          <span>Smart BMI Calculator · Healthcare Analytics Dashboard</span>
          <span>Sample data mode active · Ready for Spring Boot REST API integration</span>
        </footer>
      </div>

      <ToastContainer />
    </div>
  );
}
