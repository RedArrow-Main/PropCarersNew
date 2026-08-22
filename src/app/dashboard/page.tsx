'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/components/AuthProvider';
import { usePropertiesData } from '@/lib/useProperties';
import ValuationRequestModal from '@/components/ValuationRequestModal';

type NotificationRow = {
  id: number;
  type: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
};

type RecommendedProperty = {
  id: number;
  title: string;
  price: string;
  location: string;
  rent: string;
  image: string;
  liked?: boolean;
  beds?: number;
  baths?: number;
  floors?: number;
};

const RECOMMENDED_PROPERTIES: RecommendedProperty[] = [
  { id: 101, title: 'Modern Family House', price: 'Pkr 11,900,000', location: 'Beverly Hills, New York', rent: 'Rental Monthly 45,000 Pkr', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80', liked: false, beds: 5, baths: 4, floors: 2 },
  { id: 102, title: 'Luxury Cottage', price: 'Pkr 18,500,000', location: 'Beverly Hills, New York', rent: 'Rental Monthly 60,000 Pkr', image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80', liked: true, beds: 4, baths: 3, floors: 2 },
  { id: 103, title: 'Elegant Villa', price: 'Pkr 24,000,000', location: 'Beverly Hills, New York', rent: 'Rental Monthly 85,000 Pkr', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80', liked: false, beds: 6, baths: 5, floors: 2 },
  { id: 104, title: 'Corner House', price: 'Pkr 20,000,000', location: 'Beverly Hills, New York', rent: 'Rental Monthly 72,000 Pkr', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80', liked: false, beds: 5, baths: 4, floors: 2 },
];

const NOTIFICATIONS_FALLBACK: NotificationRow[] = [
  { id: 1, type: 'rent', title: 'Rent received from John Doe', message: 'Pkr 45,000', time: '2h ago', read: false },
  { id: 2, type: 'maint', title: 'Maintenance request #1258 has been updated', message: '', time: '3h ago', read: false },
];

const PAYMENTS = [
  { id: 1, label: 'Electricity Bill', due: 'Due on 25 May, 2024', amount: 'Pkr 12,500', status: 'Due Soon', statusColor: '#EF4444', statusBg: '#FEE2E2', type: 'electric' },
  { id: 2, label: 'Water Bill', due: 'Due on 30 May, 2024', amount: 'Pkr 4,800', status: 'Due Soon', statusColor: '#EF4444', statusBg: '#FEE2E2', type: 'water' },
];

const WATCHLIST = [
  { id: 1, title: 'Modern Family House', location: 'Beverly Hills, New York', price: 'Pkr 11,900,000', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=300&q=80', liked: true },
  { id: 2, title: 'Luxury Villa', location: 'Beverly Hills, New York', price: 'Pkr 13,500,000', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=300&q=80', liked: true },
  { id: 3, title: 'Urban Apartment', location: 'Beverly Hills, New York', price: 'Pkr 8,750,000', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=300&q=80', liked: false },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { allProperties } = usePropertiesData();

  const [timeFilter, setTimeFilter] = useState<'last6m' | 'thisYear' | 'all'>('last6m');
  const [activeBar, setActiveBar] = useState(5);
  const [recommended, setRecommended] = useState(RECOMMENDED_PROPERTIES);
  const [watchlist, setWatchlist] = useState(WATCHLIST);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [showValModal, setShowValModal] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const rows: NotificationRow[] = (data.notifications ?? []).map((n: any) => ({
          id: n.id,
          type: n.type || 'generic',
          title: n.title,
          message: n.message || '',
          read: !!n.read,
          time: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : 'recent',
        }));
        setNotifications(rows);
      }
    } catch { /* ignore */ }
  }, []);

  const markRead = useCallback(async (id?: number) => {
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(id ? { id } : {}),
      });
      setNotifications((prev) =>
        prev.map((n) => (id ? (n.id === id ? { ...n, read: true } : n) : { ...n, read: true }))
      );
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { loadNotifications(); }, [loadNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const toggleLike = (id: number) => {
    setRecommended((prev) => prev.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)));
  };

  const toggleWatchlist = (id: number) => {
    setWatchlist((prev) => prev.map((w) => (w.id === id ? { ...w, liked: !w.liked } : w)));
  };

  const barData = [
    { m: 'Jan', v: 46 }, { m: 'Feb', v: 64 }, { m: 'Mar', v: 55 },
    { m: 'Apr', v: 72 }, { m: 'May', v: 62 }, { m: 'Jun', v: 88 },
  ];

  const marketRows = [
    { label: 'Properties Listed', value: '1,240', change: '\u2191 8.6%', sub: 'vs last month', bg: '#EEF4FF', color: '#2563EB', iconType: 'house' },
    { label: 'Properties Sold', value: '860', change: '\u2191 5.3%', sub: 'vs last month', bg: '#FFF1EB', color: '#FF6B35', iconType: 'tag' },
    { label: 'Avg. Rent (Monthly)', value: 'Pkr 45,000', change: '\u2191 6.1%', sub: 'vs last month', bg: '#ECFDF3', color: '#16A34A', iconType: 'chart' },
  ];

  const renderMarketIcon = (type: string) => {
    if (type === 'house') return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>;
    if (type === 'tag') return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>;
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>;
  };

  return (
    <div className="app-shell">
      <style>{`
        :root {
          --primary: #2563EB;
          --primary-dark: #172033;
          --orange: #FF6B35;
          --success: #16A34A;
          --danger: #EF4444;
          --background: #F4F6FA;
          --surface: #FFFFFF;
          --border: #E5E7EB;
          --border-soft: #F1F5F9;
          --text-primary: #172033;
          --text-secondary: #64748B;
          --text-muted: #94A3B8;
          --radius-sm: 8px;
          --radius-md: 12px;
          --radius-lg: 16px;
          --shadow-card: 0 1px 2px rgba(23,32,51,0.04), 0 2px 8px rgba(23,32,51,0.06);
          --shadow-md: 0 2px 4px rgba(23,32,51,0.05), 0 8px 24px rgba(23,32,51,0.08);
          --shadow-lg: 0 4px 8px rgba(23,32,51,0.06), 0 16px 40px rgba(23,32,51,0.12);
          --content-max-width: 1600px;
          --font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
        }
        *{box-sizing:border-box}
        h1,h2,h3,h4,h5,h6,p,ul,li,button{margin:0;font-family:inherit}
        body{font-family:var(--font-sans);background:var(--background);color:var(--text-primary);-webkit-font-smoothing:antialiased}
        button,input,select{font:inherit}
        button{cursor:pointer}
        .app-shell{display:flex;min-height:100vh;background:var(--background)}
        .main-area{flex:1 1 auto;min-width:0;min-height:100vh;display:flex;flex-direction:column}
        .top-header{height:56px;flex-shrink:0;display:flex;align-items:center;justify-content:space-between;background:#FFF;border-bottom:1px solid var(--border);position:sticky;top:0;z-index:50;padding:0 24px}
        .dashboard-title{font-size:20px;font-weight:600;line-height:28px;color:var(--primary-dark);letter-spacing:-0.01em;flex:1;min-width:0}
        .dashboard-title span{color:var(--primary)}
        .header-actions{display:flex;align-items:center;gap:12px;flex-shrink:0}
        .header-bell-wrap{position:relative}
        .header-icon-btn{width:34px;height:34px;display:flex;align-items:center;justify-content:center;border:1px solid var(--border);background:#FFF;color:var(--text-secondary);border-radius:var(--radius-sm);cursor:pointer;position:relative;transition:all .15s ease;padding:0}
        .header-icon-btn:hover{background:#EEF4FF;color:var(--primary);border-color:#C7D7FB}
        .header-bell-badge{position:absolute;top:-5px;right:-5px;width:17px;height:17px;border-radius:999px;background:var(--orange);color:#FFF;font-size:10px;font-weight:700;line-height:17px;text-align:center;border:2px solid #FFF;box-sizing:content-box}
        .notif-popup{position:absolute;top:44px;right:0;width:316px;background:#FFF;border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);z-index:100;overflow:hidden;border:1px solid var(--border)}
        .notif-popup-head{padding:12px 16px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border-soft);font-size:13px;font-weight:600;color:var(--text-primary)}
        .notif-popup-head button{background:none;border:none;color:var(--primary);font-size:12px;font-weight:600;cursor:pointer;font-family:inherit}
        .notif-popup-list{max-height:260px;overflow-y:auto}
        .notif-popup-item{padding:12px 16px;border-bottom:1px solid var(--border-soft);font-size:13px;cursor:pointer}
        .notif-popup-item:last-child{border-bottom:0}
        .notif-popup-item-title{font-weight:600;color:var(--text-primary)}
        .notif-popup-item-msg{color:var(--text-secondary);margin-top:2px;font-size:12px}
        .header-logout-btn{height:34px;padding:0 12px;display:inline-flex;align-items:center;gap:8px;background:#FFF;border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text-secondary);font-family:var(--font-sans);font-size:13px;font-weight:500;cursor:pointer;transition:all .15s ease}
        .header-logout-btn:hover{color:var(--danger);border-color:#FECACA;background:#FEF2F2}
        .page-content{width:100%;max-width:var(--content-max-width);box-sizing:border-box;margin-inline:auto;padding:16px 20px 48px}
        .dashboard-top{display:grid;grid-template-columns:minmax(0,1fr) 284px;gap:16px;align-items:start}
        .dashboard-main{min-width:0}
        .dashboard-right{width:284px;display:flex;flex-direction:column;gap:16px}
        .dashboard-bottom{display:grid;grid-template-columns:minmax(0,1fr) 284px;gap:16px;align-items:start;margin-top:24px}
        .card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-card)}
        .card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
        .card-title{font-size:16px;font-weight:600;line-height:24px;color:var(--text-primary);letter-spacing:-0.01em}
        .overview-card{padding:24px;display:flex;flex-direction:column}
        .date-select{height:32px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius-sm);background:#FFF;color:var(--text-secondary);font-family:var(--font-sans);font-size:13px;font-weight:500;cursor:pointer;outline:none}
        .date-select:focus{border-color:var(--primary)}
        .ov-balance-label{font-size:13px;font-weight:500;color:var(--text-secondary);margin-bottom:4px}
        .ov-balance-num{font-size:28px;font-weight:700;line-height:36px;color:var(--primary-dark);font-variant-numeric:tabular-nums;letter-spacing:-0.02em}
        .ov-balance-sub{font-size:12px;color:var(--text-muted);margin-bottom:4px}
        .ov-chart{display:flex;gap:10px;min-height:200px;padding-top:12px}
        .ov-chart-yaxis{display:flex;flex-direction:column;justify-content:space-between;font-size:11px;color:var(--text-muted);flex-shrink:0;width:36px;text-align:right;padding-bottom:24px;font-variant-numeric:tabular-nums}
        .ov-chart-bars{display:flex;align-items:flex-end;gap:12px;flex:1;padding-bottom:24px}
        .ov-chart-col{display:flex;flex-direction:column;align-items:center;gap:8px;flex:1;max-width:40px}
        .ov-chart-bar{width:14px;min-height:8px;border-radius:4px;background:#C7D4F7;cursor:pointer;transition:background .15s ease}
        .ov-chart-bar:hover,.ov-chart-bar.active{background:var(--primary)}
        .ov-chart-label{font-size:12px;color:var(--text-secondary)}
        .stat-card{padding:16px;border-radius:var(--radius-lg);box-shadow:var(--shadow-card);display:flex;flex-direction:column;justify-content:space-between;gap:12px;min-height:140px;border:none}
        .stat-card.income{background:#EDF3FF}
        .stat-card.expenses{background:#FFF3ED}
        .stat-headrow{display:flex;align-items:center;justify-content:space-between}
        .stat-icon-circle{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .stat-icon-circle.income{background:var(--primary);color:#FFF}
        .stat-icon-circle.expenses{background:var(--orange);color:#FFF}
        .stat-pill{display:inline-flex;align-items:center;gap:3px;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600;white-space:nowrap}
        .stat-pill.up{background:#ECFDF3;color:var(--success)}
        .stat-pill.down{background:#FEE2E2;color:var(--danger)}
        .stat-body{display:flex;flex-direction:column;gap:4px}
        .stat-label{font-size:13px;font-weight:500;color:#334155}
        .stat-amount{font-size:24px;font-weight:700;line-height:32px;color:var(--primary-dark);font-variant-numeric:tabular-nums;letter-spacing:-0.02em}
        .stat-sub{font-size:12px;color:var(--text-muted)}
        .widget-card{padding:16px}
        .widget-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
        .widget-link{font-size:13px;font-weight:500;color:var(--primary);text-decoration:none;white-space:nowrap}
        .widget-link:hover{text-decoration:underline}
        .quick-actions-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 8px}
        .qa-action{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;cursor:pointer;text-decoration:none;min-width:0}
        .qa-action-icon{width:42px;height:42px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:transform .15s ease}
        .qa-action:hover .qa-action-icon{transform:translateY(-2px)}
        .qa-action-label{font-size:11px;font-weight:500;color:#334155;line-height:14px}
        .activity-row{display:flex;align-items:center;gap:12px;padding:16px 0;border-bottom:1px solid var(--border-soft)}
        .activity-row:last-child{border-bottom:0;padding-bottom:0}
        .activity-row:first-child{padding-top:0}
        .market-icon-tile{width:40px;height:40px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .market-txt{flex:1;min-width:0}
        .market-label{font-size:12px;color:var(--text-secondary)}
        .market-value{font-size:16px;font-weight:700;color:var(--text-primary);font-variant-numeric:tabular-nums}
        .market-stat{display:flex;flex-direction:column;align-items:flex-end;gap:2px}
        .market-change{font-size:12px;font-weight:600;color:var(--success);white-space:nowrap}
        .market-sub{font-size:11px;color:var(--text-muted);white-space:nowrap}
        .watchlist-item{display:grid;grid-template-columns:56px 1fr 24px;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--border-soft)}
        .watchlist-item:last-child{border-bottom:0;padding-bottom:0}
        .watchlist-item:first-child{padding-top:0}
        .watchlist-image{width:56px;height:48px;object-fit:cover;border-radius:var(--radius-sm);flex-shrink:0}
        .watch-txt{min-width:0}
        .watch-name{font-size:13px;font-weight:600;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .watch-loc{font-size:11px;color:var(--text-secondary);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .watch-price{font-size:12px;font-weight:700;color:var(--text-primary);margin-top:2px;font-variant-numeric:tabular-nums}
        .watch-fav-btn{width:24px;height:24px;border:none;background:transparent;color:#94A3B8;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:color .15s ease;padding:0}
        .watch-fav-btn:hover{color:var(--danger)}
        .watch-fav-btn.active{color:var(--danger)}
        .rec-section{margin-top:0}
        .rec-header-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
        .rec-h2{font-size:20px;font-weight:600;line-height:28px;color:var(--text-primary);letter-spacing:-0.01em}
        .rec-view-all{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:500;color:var(--primary);text-decoration:none;white-space:nowrap}
        .rec-view-all:hover{text-decoration:underline}
        .property-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
        .property-card{background:#FFF;border:1px solid var(--border);border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(15,23,42,0.05);transition:transform .2s ease,box-shadow .2s ease;min-width:0;display:flex;flex-direction:column}
        .property-card:hover{transform:translateY(-2px);box-shadow:0 4px 12px rgba(15,23,42,0.08)}
        .property-media{position:relative;width:100%;aspect-ratio:16/10;overflow:hidden;flex-shrink:0}
        .property-img{width:100%;height:100%;object-fit:cover;display:block}
        .price-badge{position:absolute;left:14px;bottom:14px;display:inline-flex;padding:6px 12px;background:#FFF;color:var(--primary);border-radius:999px;font-weight:600;font-size:12px;box-shadow:0 2px 8px rgba(15,23,42,0.10);white-space:nowrap;font-variant-numeric:tabular-nums}
        .property-fav-btn{position:absolute;top:14px;right:14px;width:34px;height:34px;background:#FFF;border:none;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--text-secondary);cursor:pointer;box-shadow:0 2px 8px rgba(15,23,42,0.12);transition:all .15s ease;padding:0}
        .property-fav-btn:hover{color:var(--danger)}
        .property-fav-btn.active{color:var(--danger)}
        .property-body{padding:14px;display:flex;flex-direction:column;gap:6px;flex:1}
        .property-title{font-size:15px;font-weight:600;line-height:20px;color:var(--text-primary)}
        .property-loc{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--text-secondary)}
        .property-loc svg{color:var(--orange);flex-shrink:0}
        .property-rent{font-size:13px;font-weight:500;color:var(--text-primary)}
        .property-features{display:flex;align-items:center;gap:12px;margin-top:2px;padding-top:10px;border-top:1px solid var(--border-soft)}
        .property-feature{display:flex;align-items:center;gap:4px;font-size:11px;color:var(--text-muted);font-weight:500}
        .property-feature svg{color:var(--text-muted);flex-shrink:0}
        .property-actions{display:flex;align-items:center;gap:8px;margin-top:10px}
        .property-button{height:34px;padding:0 16px;border:0;border-radius:7px;background:var(--primary);color:#FFF;font-family:var(--font-sans);font-size:13px;font-weight:500;cursor:pointer;transition:background .15s ease;flex-shrink:0}
        .property-button:hover{background:#1D4ED8}
        .icon-button{width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--border);border-radius:7px;background:#FFF;color:var(--text-secondary);cursor:pointer;transition:all .15s ease;flex-shrink:0}
        .icon-button:hover{color:var(--primary);border-color:var(--primary)}
        @media(max-width:1200px){.dashboard-top,.dashboard-bottom{grid-template-columns:1fr 1fr}.dashboard-right{width:auto}.property-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:900px){.page-content{padding:16px 16px 40px}.dashboard-top,.dashboard-bottom{grid-template-columns:1fr}.dashboard-right{width:auto}.property-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:640px){.top-header{padding:0 16px;height:52px}.dashboard-title{font-size:16px}.header-logout-btn{padding:0 10px}.header-logout-btn span{display:none}.page-content{padding:12px 12px 96px}.property-grid{grid-template-columns:1fr}.quick-actions-grid{grid-template-columns:repeat(2,1fr)}.overview-card,.stat-card,.widget-card{padding:16px}.ov-balance-num{font-size:24px}.property-media{height:160px}.notif-popup{width:auto;max-width:calc(100vw - 24px)}}
      `}</style>
      <Sidebar
        firstName={user?.firstName || 'Ali'}
        lastName={user?.lastName || 'Ahmed Khan'}
        userAvatar={user?.avatarUrl || undefined}
      />
      <div className="main-area">
        <header className="top-header">
          <div className="dashboard-title">
            Thank You For <span>Choosing Us</span>
          </div>
          <div className="header-actions">
            <div className="header-bell-wrap">
              <button type="button" className="header-icon-btn" title="Notifications" onClick={() => setNotifOpen(!notifOpen)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && (
                  <span className="header-bell-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </button>
              {notifOpen && (
                <div className="notif-popup">
                  <div className="notif-popup-head">
                    <span>Notifications ({unreadCount})</span>
                    {unreadCount > 0 && (
                      <button type="button" onClick={() => markRead()}>Mark all read</button>
                    )}
                  </div>
                  <div className="notif-popup-list">
                    {notifications.length === 0 ? (
                      <div style={{ padding: '16px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
                        No new notifications.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="notif-popup-item" style={{ background: n.read ? '#FFFFFF' : '#F8FBFF' }} onClick={() => markRead(n.id)}>
                          <div className="notif-popup-item-title">{n.title}</div>
                          {n.message && <div className="notif-popup-item-msg">{n.message}</div>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <button type="button" className="header-logout-btn" onClick={() => logout()}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Log Out</span>
            </button>
          </div>
        </header>
        <div className="page-content">
          <div className="dashboard-top">
            <div className="dashboard-main">
              <section className="card overview-card">
                <div className="card-head">
                  <h2 className="card-title">Overview</h2>
                  <select className="date-select" value={timeFilter} onChange={(e) => setTimeFilter(e.target.value as any)}>
                    <option value="last6m">Last 6 months</option>
                    <option value="thisYear">This Year</option>
                    <option value="all">All Time</option>
                  </select>
                </div>
                <div className="ov-balance-label">Total Balance</div>
                <div className="ov-balance-num">Pkr 324,000.00</div>
                <div className="ov-balance-sub">Last 6 months</div>
                <div className="ov-chart">
                  <div className="ov-chart-yaxis">
                    <span>60K</span><span>40K</span><span>20K</span><span>0</span>
                  </div>
                  <div className="ov-chart-bars">
                    {barData.map((d, i) => (
                      <div className="ov-chart-col" key={d.m}>
                        <div
                          className={`ov-chart-bar ${activeBar === i ? 'active' : ''}`}
                          style={{ height: `${Math.round(d.v * 1.8)}px` }}
                          onClick={() => setActiveBar(i)}
                          title={`${d.m}: Pkr ${d.v}k`}
                        />
                        <span className="ov-chart-label">{d.m}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
            <aside className="dashboard-right">
              <div className="stat-card income">
                <div className="stat-headrow">
                  <div className="stat-icon-circle income">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="20" x2="12" y2="10" /><polyline points="18 20 18 4" /></svg>
                  </div>
                  <span className="stat-pill up">{'\u2191'} 12.5%</span>
                </div>
                <div className="stat-body">
                  <span className="stat-label">Income</span>
                  <span className="stat-amount">Pkr 390,000.00</span>
                  <span className="stat-sub">Last 6 months</span>
                </div>
              </div>
              <div className="stat-card expenses">
                <div className="stat-headrow">
                  <div className="stat-icon-circle expenses">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" /></svg>
                  </div>
                  <span className="stat-pill down">{'\u2193'} 4.2%</span>
                </div>
                <div className="stat-body">
                  <span className="stat-label">Expenses</span>
                  <span className="stat-amount">Pkr 66,000.00</span>
                  <span className="stat-sub">Last 6 months</span>
                </div>
              </div>
              <div className="card widget-card">
                <div className="widget-head">
                  <h3 className="card-title">Quick Actions</h3>
                </div>
                <div className="quick-actions-grid">
                  <Link href="/dashboard/properties" className="qa-action">
                    <div className="qa-action-icon" style={{ background: '#EEF4FF', color: '#2563EB' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                    </div>
                    <span className="qa-action-label">Add Property</span>
                  </Link>
                  <Link href="/rentals" className="qa-action">
                    <div className="qa-action-icon" style={{ background: '#ECFDF3', color: '#16A34A' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                    </div>
                    <span className="qa-action-label">Add Rental</span>
                  </Link>
                  <Link href="/maintenance" className="qa-action">
                    <div className="qa-action-icon" style={{ background: '#FFF1EB', color: '#FF6B35' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>
                    </div>
                    <span className="qa-action-label">Maintenance</span>
                  </Link>
                  <Link href="/agreements" className="qa-action">
                    <div className="qa-action-icon" style={{ background: '#EEF4FF', color: '#2563EB' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
                    </div>
                    <span className="qa-action-label">Create Agreement</span>
                  </Link>
                  <Link href="/finance-report" className="qa-action">
                    <div className="qa-action-icon" style={{ background: '#EEF4FF', color: '#2563EB' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                    </div>
                    <span className="qa-action-label">Add Expense</span>
                  </Link>
                  <Link href="/utility-bills" className="qa-action">
                    <div className="qa-action-icon" style={{ background: '#FEE2E2', color: '#EF4444' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
                    </div>
                    <span className="qa-action-label">Pay Bill</span>
                  </Link>
                </div>
              </div>
            </aside>
          </div>
          <div className="dashboard-bottom">
            <div className="dashboard-main">
              <section className="rec-section">
                <div className="rec-header-row">
                  <h2 className="rec-h2">Recommended Properties For You</h2>
                  <Link href="/dashboard/properties" className="rec-view-all">
                    View All
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                  </Link>
                </div>
                <div className="property-grid">
                  {recommended.map((prop) => (
                    <article key={prop.id} className="property-card">
                      <div className="property-media">
                        <img src={prop.image} alt={prop.title} className="property-img" />
                        <span className="price-badge">{prop.price}</span>
                        <button type="button" className={`property-fav-btn ${prop.liked ? 'active' : ''}`} onClick={() => toggleLike(prop.id)} aria-label="Toggle favorite">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill={prop.liked ? '#EF4444' : 'none'} stroke="currentColor" strokeWidth="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                      </div>
                      <div className="property-body">
                        <h3 className="property-title">{prop.title}</h3>
                        <div className="property-loc">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                          {prop.location}
                        </div>
                        <p className="property-rent">{prop.rent}</p>
                        <div className="property-features">
                          <span className="property-feature">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V7l7-4 7 4v14" /><path d="M9 21v-6h6v6" /></svg>
                            {prop.beds} Beds
                          </span>
                          <span className="property-feature">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5" /><path d="M2 12h20M6 12v7M18 12v7M2 12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2" /></svg>
                            {prop.baths} Baths
                          </span>
                          <span className="property-feature">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" /></svg>
                            {prop.floors} Floors
                          </span>
                        </div>
                        <div className="property-actions">
                          <button type="button" className="property-button" onClick={() => router.push(`/dashboard/property/${prop.id}`)}>
                            View Details
                          </button>
                          <button type="button" className="icon-button" onClick={() => router.push(`/dashboard/property/${prop.id}`)} aria-label="Open property details">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
            <aside className="dashboard-right">
              <div className="card widget-card">
                <div className="widget-head">
                  <h3 className="card-title">Market Activity</h3>
                  <Link href="/buy-sell" className="widget-link">View All</Link>
                </div>
                {marketRows.map((row) => (
                  <div className="activity-row" key={row.label}>
                    <div className="market-icon-tile" style={{ background: row.bg, color: row.color }}>
                      {renderMarketIcon(row.iconType)}
                    </div>
                    <div className="market-txt">
                      <div className="market-label">{row.label}</div>
                      <div className="market-value">{row.value}</div>
                    </div>
                    <div className="market-stat">
                      <span className="market-change">{row.change}</span>
                      <span className="market-sub">{row.sub}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="card widget-card">
                <div className="widget-head">
                  <h3 className="card-title">Your Watchlist</h3>
                  <Link href="/dashboard/properties" className="widget-link">View All</Link>
                </div>
                {watchlist.map((item) => (
                  <div className="watchlist-item" key={item.id}>
                    <img src={item.image} alt={item.title} className="watchlist-image" />
                    <div className="watch-txt">
                      <div className="watch-name">{item.title}</div>
                      <div className="watch-loc">{item.location}</div>
                      <div className="watch-price">{item.price}</div>
                    </div>
                    <button type="button" className={`watch-fav-btn ${item.liked ? 'active' : ''}`} onClick={() => toggleWatchlist(item.id)} aria-label="Toggle favorite">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill={item.liked ? '#EF4444' : 'none'} stroke="currentColor" strokeWidth="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </div>
      <ValuationRequestModal
        open={showValModal}
        onClose={() => setShowValModal(false)}
        properties={allProperties}
        defaultName={user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Ali Ahmed Khan'}
        defaultEmail={user?.email || ''}
      />
    </div>
  );
}
