import { useState } from 'react';
import { Outlet } from 'react-router';
import Sidebar from './Sidebar';
import { Menu, Workflow } from 'lucide-react';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main">
        {/* Mobile header */}
        <header className="mobile-header">
          <button
            className="btn-icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 24, height: 24,
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              borderRadius: 'var(--radius-sm)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <Workflow size={14} />
            </div>
            <span className="mobile-header-title">TaskFlow</span>
          </div>
          <div style={{ width: 36 }} />
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>

      <style>{`
        .app-layout {
          min-height: 100vh;
        }

        .app-main {
          margin-left: var(--sidebar-width);
          min-height: 100vh;
          transition: margin-left 0.3s ease;
        }
        @media (max-width: 768px) {
          .app-main {
            margin-left: 0;
          }
        }

        .mobile-header {
          display: none;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border-default);
          position: sticky;
          top: 0;
          z-index: 30;
        }
        @media (max-width: 768px) {
          .mobile-header { display: flex; }
        }

        .mobile-header-title {
          font-weight: 800;
          font-size: 1.1rem;
          background: linear-gradient(135deg, var(--text-primary), var(--accent-primary-hover));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .app-content {
          padding: 32px;
          max-width: 1200px;
        }
        @media (max-width: 768px) {
          .app-content {
            padding: 20px 16px;
          }
        }
      `}</style>
    </div>
  );
}
