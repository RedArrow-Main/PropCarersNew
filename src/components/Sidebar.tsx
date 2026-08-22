'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthProvider';

interface SidebarProps {
  firstName?: string;
  lastName?: string;
  userAvatar?: string;
}

export default function Sidebar({ firstName, lastName, userAvatar }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const avatar =
    userAvatar ||
    user?.avatarUrl ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80';
  const fullName =
    firstName && lastName
      ? `${firstName} ${lastName}`
      : user?.firstName
      ? `${user.firstName} ${user.lastName || ''}`.trim()
      : 'Ali Ahmed Khan';

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    if (href === '/dashboard/properties')
      return pathname.startsWith('/dashboard/properties') || pathname.startsWith('/dashboard/property');
    if (href.startsWith('/dashboard?')) return pathname === '/dashboard';
    return pathname === href;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        h1, h2, h3, h4, h5, h6, p, ul, li, button, input {
          margin: 0;
          padding: 0;
          list-style: none;
          font-family: inherit;
          font-size: inherit;
          font-weight: inherit;
        }

        /* ── Sidebar (274px, White) ── */
        .pc-sidebar {
          width: 274px;
          min-width: 274px;
          max-width: 274px;
          flex-shrink: 0;
          align-self: flex-start;
          background-color: #FFFFFF;
          border-right: 1px solid #E5E7EB;
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100dvh;
          overflow-y: auto;
          scrollbar-width: none;
          font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
          color: #172033;
          z-index: 50;
          box-sizing: border-box;
          padding: 16px 12px;
        }

        .pc-sidebar::-webkit-scrollbar { display: none; }

        /* Brand / Logo */
        .pc-sb-brand {
          display: flex;
          align-items: center;
          padding: 6px 8px 14px;
        }

        .pc-sb-logo-link {
          display: flex;
          align-items: center;
          text-decoration: none;
          width: 100%;
        }

        .pc-sb-logo-img {
          height: 38px;
          width: auto;
          max-width: 170px;
          object-fit: contain;
          display: block;
        }

        .pc-sb-logo-text {
          font-size: 18px;
          font-weight: 700;
          color: #172033;
          white-space: nowrap;
        }

        .pc-sb-logo-text span { color: #2563EB; }

        /* User Profile Card */
        .pc-sb-user-box {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          margin-bottom: 12px;
          background: #F8FAFC;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          box-sizing: border-box;
          width: 100%;
        }

        .pc-sb-avatar-wrap {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 2px solid #FFFFFF;
          box-shadow: 0 0 0 1px #E5E7EB;
          overflow: hidden;
          flex-shrink: 0;
        }

        .pc-sb-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .pc-sb-user-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
          flex: 1;
        }

        .pc-sb-user-greet {
          font-size: 11px;
          font-weight: 400;
          color: #94A3B8;
        }

        .pc-sb-user-name {
          font-size: 14px;
          font-weight: 600;
          color: #172033;
        }

        .pc-sb-user-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 30px;
          padding: 0 12px;
          border: 1px solid #2563EB;
          border-radius: 7px;
          background: #FFFFFF;
          color: #2563EB;
          font-size: 11px;
          font-weight: 500;
          text-decoration: none;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.15s ease;
        }

        .pc-sb-user-btn:hover { background: #EEF4FF; }

        /* Navigation */
        .pc-sb-nav-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }

        .pc-sb-nav-item {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 46px;
          padding: 0 12px;
          border-radius: 8px;
          color: #334155;
          text-decoration: none;
          font-size: 16px;
          font-weight: 500;
          transition: all 0.15s ease;
          box-sizing: border-box;
        }

        .pc-sb-nav-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%) scaleY(0);
          width: 3px;
          height: 22px;
          background: #1463E8;
          border-radius: 999px;
          transition: transform 0.15s ease;
        }

        .pc-sb-nav-item:hover {
          background: #EEF5FF;
          color: #1463E8;
        }

        .pc-sb-nav-item.active {
          color: #1463E8;
          background: #EEF5FF;
          font-weight: 600;
        }

        .pc-sb-nav-item.active::before {
          transform: translateY(-50%) scaleY(1);
        }

        .pc-sb-nav-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .pc-sb-nav-icon {
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #64748B;
          transition: color 0.15s ease;
        }

        .pc-sb-nav-item:hover .pc-sb-nav-icon { color: #1463E8; }
        .pc-sb-nav-item.active .pc-sb-nav-icon { color: #1463E8; }

        .pc-sb-label { white-space: nowrap; }

        .pc-sb-badge-new {
          background: #FFF1EB;
          color: #FF6B35;
          font-size: 9px;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: 4px;
          flex-shrink: 0;
        }

        .pc-sb-badge-count {
          background-color: #2563EB;
          color: #FFFFFF;
          font-size: 10px;
          font-weight: 700;
          width: 17px;
          height: 17px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        /* Sidebar Footer */
        .pc-sb-footer {
          padding: 12px 8px 4px;
          margin-top: 12px;
          border-top: 1px solid #F1F5F9;
          font-size: 10px;
          color: #94A3B8;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .pc-sb-footer-links {
          display: flex;
          gap: 8px;
        }

        .pc-sb-footer-links a {
          color: #94A3B8;
          text-decoration: none;
        }

        .pc-sb-footer-links a:hover { color: #2563EB; }

        /* ── Mobile Bottom Navigation (< 641px) ── */
        .pc-sidebar-mobile-nav { display: none; }

        /* Laptop: 230px sidebar */
        @media (max-width: 1200px) {
          .pc-sidebar {
            width: 230px;
            min-width: 230px;
            max-width: 230px;
          }
        }

        /* Tablet: icon-only 72px sidebar, hide labels */
        @media (max-width: 900px) {
          .pc-sidebar {
            width: 72px;
            min-width: 72px;
            max-width: 72px;
            padding: 16px 8px;
            align-items: center;
          }
          .pc-sb-brand { padding: 6px 0 14px; }
          .pc-sb-logo-img {
            height: 34px;
            max-width: 34px;
            object-fit: cover;
          }
          .pc-sb-logo-text,
          .pc-sb-user-info,
          .pc-sb-user-btn,
          .pc-sb-label,
          .pc-sb-badge-new,
          .pc-sb-badge-count,
          .pc-sb-footer,
          .pc-sb-nav-item::before {
            display: none;
          }
          .pc-sb-user-box {
            justify-content: center;
            padding: 10px;
          }
          .pc-sb-avatar-wrap {
            width: 40px;
            height: 40px;
          }
          .pc-sb-nav-item {
            justify-content: center;
            padding: 0;
            width: 44px;
            height: 46px;
          }
          .pc-sb-nav-left { gap: 0; }
          .pc-sb-nav-icon { width: 20px; height: 20px; }
        }

        /* Mobile: hide sidebar, show bottom navigation */
        @media (max-width: 640px) {
          .pc-sidebar { display: none; }
          .pc-sidebar-mobile-nav {
            display: flex;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 60px;
            background-color: #FFFFFF;
            border-top: 1px solid #E5E7EB;
            z-index: 100;
            align-items: center;
            justify-content: space-around;
            padding: 0 4px;
          }
          .pc-mb-nav-link {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 2px;
            color: #64748B;
            font-size: 10px;
            text-decoration: none;
            font-weight: 500;
          }
          .pc-mb-nav-link.active {
            color: #1463E8;
            font-weight: 700;
          }
        }
      `}</style>

      {/* Desktop / Tablet Sidebar (collapses to icon-only via CSS) */}
      <aside className="pc-sidebar">
        {/* Logo */}
        <div className="pc-sb-brand">
          <Link href="/dashboard" className="pc-sb-logo-link" title="PropCarers Dashboard">
            <img src="/logo.png" alt="PropCarers.com" className="pc-sb-logo-img" />
          </Link>
        </div>

        {/* User Profile */}
        <Link href="/profile" className="pc-sb-user-box" title="View Profile">
          <div className="pc-sb-avatar-wrap">
            <img src={avatar} alt={fullName} className="pc-sb-avatar-img" />
          </div>
          <div className="pc-sb-user-info">
            <span className="pc-sb-user-greet">Good Morning</span>
            <span className="pc-sb-user-name">{fullName}</span>
          </div>
          <span className="pc-sb-user-btn">View Profile</span>
        </Link>

        {/* Navigation */}
        <nav className="pc-sb-nav-list">
          <Link href="/dashboard" className={`pc-sb-nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></svg>
              </span>
              <span className="pc-sb-label">Dashboard</span>
            </div>
          </Link>

          <Link href="/dashboard/properties" className={`pc-sb-nav-item ${isActive('/dashboard/properties') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22v-4h6v4" /><path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01" /></svg>
              </span>
              <span className="pc-sb-label">My Properties</span>
            </div>
          </Link>

          <Link href="/buy-sell" className={`pc-sb-nav-item ${isActive('/buy-sell') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3l4 4-4 4" /><path d="M20 7H4" /><path d="M8 21l-4-4 4-4" /><path d="M4 17h16" /></svg>
              </span>
              <span className="pc-sb-label">Property Trading</span>
            </div>
            <span className="pc-sb-badge-new">NEW</span>
          </Link>

          <Link href="/rentals" className={`pc-sb-nav-item ${isActive('/rentals') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
              </span>
              <span className="pc-sb-label">Rentals</span>
            </div>
          </Link>

          <Link href="/maintenance" className={`pc-sb-nav-item ${isActive('/maintenance') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>
              </span>
              <span className="pc-sb-label">Maintenance</span>
            </div>
          </Link>

          <Link href="/utility-bills" className={`pc-sb-nav-item ${isActive('/utility-bills') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
              </span>
              <span className="pc-sb-label">Utility Bills</span>
            </div>
          </Link>

          <Link href="/agreements" className={`pc-sb-nav-item ${isActive('/agreements') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /></svg>
              </span>
              <span className="pc-sb-label">Agreements</span>
            </div>
          </Link>

          <Link href="/finance-report" className={`pc-sb-nav-item ${isActive('/finance-report') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>
              </span>
              <span className="pc-sb-label">Finance Report</span>
            </div>
          </Link>

          <Link href="/assets-valuations" className={`pc-sb-nav-item ${isActive('/assets-valuations') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" /></svg>
              </span>
              <span className="pc-sb-label">Assets Valuations</span>
            </div>
          </Link>

          <Link href="/buy-sell" className={`pc-sb-nav-item ${isActive('/buy-sell') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg>
              </span>
              <span className="pc-sb-label">Buy / Sell Property</span>
            </div>
          </Link>

          <Link href="/settings" className={`pc-sb-nav-item ${isActive('/settings') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
              </span>
              <span className="pc-sb-label">Settings</span>
            </div>
          </Link>

          <Link href="/submit-issue" className={`pc-sb-nav-item ${isActive('/submit-issue') ? 'active' : ''}`}>
            <div className="pc-sb-nav-left">
              <span className="pc-sb-nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
              </span>
              <span className="pc-sb-label">Submit An Issue</span>
            </div>
          </Link>
        </nav>

        {/* Sidebar Footer */}
        <div className="pc-sb-footer">
          <div>© 2025 PropCarers. All rights reserved.</div>
          <div className="pc-sb-footer-links">
            <Link href="/settings">Privacy Policy</Link>
            <Link href="/settings">Terms &amp; Conditions</Link>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation (< 641px) */}
      <nav className="pc-sidebar-mobile-nav">
        <Link href="/dashboard" className={`pc-mb-nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
          <span>Home</span>
        </Link>
        <Link href="/dashboard/properties" className={`pc-mb-nav-link ${isActive('/dashboard/properties') ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22v-4h6v4" /></svg>
          <span>Properties</span>
        </Link>
        <Link href="/buy-sell" className={`pc-mb-nav-link ${isActive('/buy-sell') ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 3l4 4-4 4" /><path d="M20 7H4" /><path d="M8 21l-4-4 4-4" /><path d="M4 17h16" /></svg>
          <span>Trade</span>
        </Link>
        <Link href="/profile" className={`pc-mb-nav-link ${isActive('/profile') ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /></svg>
          <span>Profile</span>
        </Link>
      </nav>
    </>
  );
}