'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { MdNotifications } from 'react-icons/md';
import { BiLogOut } from 'react-icons/bi';
import { FaMoneyBillWave, FaMoneyBillAlt, FaHome, FaBuilding, FaCity, FaHandshake, FaMapMarkedAlt, FaFileSignature } from 'react-icons/fa';
import Link from 'next/link';
import { usePropertiesData } from '@/lib/useProperties';
import { useAuth } from '@/components/AuthProvider';
import ValuationRequestModal from '@/components/ValuationRequestModal';

type NotificationRow = {
  id: number;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};

const BAR_MAX_HEIGHT = 136;

const MONTH_MAP: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

function normMonth(value?: string): string {
  if (!value) return "";
  const v = String(value).trim();
  const m = v.match(/^(\d{4})[-/](\d{1,2})$/);
  if (m) return `${m[1]}-${String(Number(m[2])).padStart(2, "0")}`;
  const parts = v.split(/[-/]/);
  if (parts.length === 3 && /^\d{4}$/.test(parts[2])) {
    const mi = Number(parts[1]);
    if (mi >= 1 && mi <= 12) return `${parts[2]}-${String(mi).padStart(2, "0")}`;
  }
  if (parts.length === 2) {
    const mm = MONTH_MAP[parts[0].toLowerCase()];
    if (mm && /^\d{4}$/.test(parts[1])) return `${parts[1]}-${String(mm).padStart(2, "0")}`;
  }
  const d = new Date(v);
  if (!isNaN(d.getTime())) return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return "";
}

function formatK(v: number): string {
  return v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`;
}

function formatMonthKey(k: string): string {
  if (!k) return "";
  const [y, m] = k.split("-");
  const mi = Number(m) - 1;
  if (isNaN(mi) || mi < 0 || mi > 11) return k;
  return `${MONTH_ABBR[mi]}-${y}`;
}

const MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function FinanceReportPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { allProperties, rentalTransactions, maintenanceTransactions, utilityBillTransactions } = usePropertiesData();
  const [fromMonth, setFromMonth] = useState('2022-01');
  const [toMonth, setToMonth] = useState('2026-12');
  const [appliedFrom, setAppliedFrom] = useState('2022-01');
  const [appliedTo, setAppliedTo] = useState('2026-12');
  const [showValModal, setShowValModal] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications ?? []);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const markRead = useCallback(async (id?: number) => {
    try {
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { id } : {}),
      });
      setNotifications((prev) =>
        prev.map((n) => (id ? (n.id === id ? { ...n, read: true } : n) : { ...n, read: true }))
      );
    } catch {
      /* ignore */
    }
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const t = setInterval(() => loadNotifications(), 20000);
    return () => clearInterval(t);
  }, [loadNotifications]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("section") === "valuations") {
        const el = document.getElementById("valuations");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, []);

  const fromKey = normMonth(appliedFrom);
  const toKey = normMonth(appliedTo);

  const ownerIds = new Set(allProperties.map((p) => p.id));
  const monthlyIncome = new Array(12).fill(0);
  const monthlyExpense = new Array(12).fill(0);
  let totalIncome = 0;
  let totalExpenses = 0;

  const addTx = (rawMonth: string | undefined, amt: number, isIncome: boolean) => {
    const k = normMonth(rawMonth);
    if (!k) return;
    if ((fromKey && k < fromKey) || (toKey && k > toKey)) return;
    const mi = Number(k.split("-")[1]) - 1;
    if (mi < 0 || mi > 11) return;
    if (isIncome) {
      monthlyIncome[mi] += amt;
      totalIncome += amt;
    } else {
      monthlyExpense[mi] += amt;
      totalExpenses += amt;
    }
  };

  for (const pid of ownerIds) {
    for (const r of rentalTransactions[pid] || []) {
      addTx(r.month, Number(r.deposited || 0), true);
    }
    for (const m of maintenanceTransactions[pid] || []) {
      addTx(m.month, Number(m.billAmount || 0), false);
    }
    for (const u of utilityBillTransactions[pid] || []) {
      addTx(u.date, Number(u.billAmount || u.amount || 0), false);
    }
  }

  const chartMax = Math.max(
    1,
    ...monthlyIncome.map((v, i) => Math.max(v, monthlyExpense[i]))
  );

  const catOrder = ['Residential', 'Commercial', 'Apartment', 'Co-Space', 'Land'];
  const catCounts: Record<string, number> = {};
  const catValues: Record<string, number> = {};
  for (const p of allProperties) {
    catCounts[p.category] = (catCounts[p.category] || 0) + 1;
    catValues[p.category] = (catValues[p.category] || 0) + (Number((p as any).value) || 0);
  }
  const propertyCategories = catOrder.map((name) => ({ name, count: catCounts[name] || 0, value: catValues[name] || 0 }));

  const totalAssetValue = allProperties.reduce((s, p) => s + (Number((p as any).value) || 0), 0);

  const rangeLabel = `${formatMonthKey(appliedFrom)} – ${formatMonthKey(appliedTo)}`;

  return (
    <>
      <style>{`
        .fr-root {
          display: flex;
          height: 100vh;
          overflow: hidden;
          background-color: #F5F4F4;
          font-family: var(--font-josefin-sans), sans-serif;
        }
        @media (max-width: 639px) {
          .fr-root { height: auto; min-height: 100vh; overflow: visible; padding-bottom: 64px; }
          .fr-right { height: auto; overflow: visible; }
          .fr-header { padding: 14px 16px 5px; }
          .fr-breadcrumb { font-size: 14px; white-space: normal; }
          .fr-divider-line { margin: 8px 14px; }
          .fr-main-card { margin: 0 12px 16px; padding: 16px; border-radius: 12px; }
          .fr-inner-row { flex-direction: column; }
          .fr-chart-card { width: 100%; }
          .fr-summary-card { width: 100%; }
          .fr-date-gen-row { flex-direction: column; gap: 12px; }
          .fr-gen-btn { width: 100%; }
          .fr-cat-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .fr-cat-card { width: 100%; }
          .fr-bars-wrapper { height: 120px; }
          .fr-bar-col { height: 120px; }
          .fr-y-axis { height: 120px; }
        }
        @media (min-width: 640px) and (max-width: 1023px) {
          .fr-main-card { margin: 10px 32px 32px; }
          .fr-header { padding: 16px 32px 5px; }
          .fr-divider-line { margin: 10px 32px; }
        }
        @media (min-width: 1024px) {
          .fr-main-card { margin: 10px 40px 32px; }
          .fr-header { padding: 16px 40px 5px; }
          .fr-divider-line { margin: 10px 40px; }
        }
        .fr-right {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          min-width: 0;
        }
        .fr-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          flex-wrap: wrap;
          gap: 10px;
        }
        .fr-breadcrumb {
          font-weight: 600;
          font-size: 20px;
          color: #5F5C5C;
          white-space: nowrap;
        }
        .fr-breadcrumb a {
          color: #5F5C5C;
          text-decoration: none;
        }
        .fr-breadcrumb a:hover {
          color: #2356A6;
        }
        .fr-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .fr-icon-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          cursor: pointer;
          position: relative;
          flex-shrink: 0;
        }
        .fr-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background-color: #FE7A42;
          border: 2px solid #F0F0F0;
        }
        .fr-divider-line {
          height: 2px;
          background-color: #B8B4B4;
          flex-shrink: 0;
        }
        .fr-main-card {
          background: #FFFFFF;
          border-radius: 15px;
          box-shadow: 2px 0px 12px rgba(0,0,0,0.08);
          padding: 28px 32px 32px;
          display: flex;
          flex-direction: column;
        }
        .fr-overview-label {
          font-family: 'Poppins', sans-serif;
          font-weight: 400;
          font-size: 12px;
          color: #1A1A1A;
          margin-bottom: 16px;
          line-height: 18px;
        }
        .fr-inner-row {
          display: flex;
          gap: 20px;
          align-items: flex-start;
          margin-bottom: 20px;
        }
        .fr-chart-card {
          flex: 1;
          min-width: 0;
          background: #FFFFFF;
          border: 1px solid #F0F0F0;
          border-radius: 20px;
          padding: 20px 24px;
          box-shadow: 0 1px 6px rgba(0,0,0,0.04);
        }
        .fr-chart-total {
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 24px;
          color: #1A1A1A;
          margin-bottom: 16px;
          line-height: 36px;
        }
        .fr-chart-body {
          display: flex;
          gap: 8px;
        }
        .fr-y-axis {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          font-family: 'Poppins', sans-serif;
          font-weight: 500;
          font-size: 12px;
          line-height: 1;
          color: #939393;
          width: 42px;
          text-align: right;
          flex-shrink: 0;
          height: ${BAR_MAX_HEIGHT}px;
        }
        .fr-plot-area {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }
        .fr-bars-wrapper {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 8px;
          height: ${BAR_MAX_HEIGHT}px;
          border-bottom: 1px solid #ECECEC;
          overflow-x: auto;
        }
        .fr-bar-col {
          display: flex;
          align-items: flex-end;
          justify-content: center;
          flex: 1 1 0;
          height: ${BAR_MAX_HEIGHT}px;
        }
        .fr-bar-fill {
          width: 22px;
          border-radius: 4px;
          flex-shrink: 0;
        }
        .fr-empty-msg {
          align-self: center;
          margin: auto 0;
          color: #939393;
          font-size: 13px;
          font-family: 'Poppins', sans-serif;
        }
        .fr-x-labels {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          margin-top: 8px;
        }
        .fr-x-label {
          flex: 1 1 0;
          text-align: center;
          font-family: 'Poppins', sans-serif;
          font-weight: 500;
          font-size: 12px;
          line-height: 1;
          color: #939393;
          white-space: nowrap;
        }
        .fr-summary-card {
          width: 350px;
          flex-shrink: 0;
          background: #FFFFFF;
          border: 1px solid #F0F0F0;
          border-radius: 20px;
          padding: 20px 24px;
          box-shadow: 0 1px 6px rgba(0,0,0,0.04);
        }
        .fr-summary-block {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 8px 0;
        }
        .fr-summary-icon {
          width: 56px;
          height: 60px;
          border-radius: 50%;
          background: #F8F8F8;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .fr-summary-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .fr-summary-label {
          font-family: 'Poppins', sans-serif;
          font-weight: 500;
          font-size: 12px;
          color: #1A1A1A;
          line-height: 18px;
        }
        .fr-summary-value {
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 24px;
          color: #1A1A1A;
          line-height: 36px;
        }
        .fr-summary-sub {
          font-family: 'Poppins', sans-serif;
          font-weight: 400;
          font-size: 12px;
          color: #848484;
          line-height: 18px;
        }
        .fr-summary-divider {
          height: 1px;
          background: #DEDEDE;
          margin: 16px 0;
        }
        .fr-date-gen-row {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 20px;
        }
        .fr-date-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .fr-date-label {
          font-family: 'Montserrat', sans-serif;
          font-weight: 500;
          font-size: 12px;
          color: #000000;
          flex-shrink: 0;
        }
        .fr-date-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .fr-date-input {
          width: 170px;
          height: 32px;
          background: #F4F2F2;
          border: 0.5px solid #D6D6D6;
          border-radius: 4px;
          padding: 0 10px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 500;
          font-size: 12px;
          color: #797979;
          outline: none;
          box-sizing: border-box;
        }
        .fr-date-input:focus { border-color: #FE7A42; }
        .fr-gen-btn {
          background: #F28B60;
          color: #FFFFFF;
          border: none;
          border-radius: 6px;
          padding: 8px 24px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          white-space: nowrap;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.15s ease;
        }
        .fr-gen-btn:hover { background: #e67a50; }
        .fr-section-divider {
          border: none;
          border-top: 1px solid #B8B4B4;
          margin: 0 0 20px;
        }
        .fr-registered-title {
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 24px;
          color: #1A1A1A;
          text-align: center;
          margin-bottom: 8px;
          line-height: 36px;
        }
        .fr-cat-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 12px;
        }
        .fr-cat-card {
          background: #2255A6;
          border-radius: 7px;
          padding: 16px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }
        .fr-cat-icon {
          font-size: 28px;
          color: #F28B60;
        }
        .fr-cat-name {
          font-family: 'Josefin Sans', sans-serif;
          font-weight: 400;
          font-size: 15px;
          color: #FFFFFF;
          line-height: 15px;
        }
        .fr-cat-count {
          font-family: 'Poppins', sans-serif;
          font-weight: 700;
          font-size: 30px;
          color: #FFFFFF;
          line-height: 1;
        }
        .fr-cat-value {
          font-family: 'Poppins', sans-serif;
          font-weight: 500;
          font-size: 12px;
          color: #FFD9C2;
          line-height: 1;
        }
        .fr-footer-illustration {
          position: relative;
          height: 80px;
          background-image: url(/cityscape.png);
          background-repeat: repeat-x;
          background-position: bottom;
          background-size: auto 100%;
          opacity: 0.15;
          pointer-events: none;
          flex-shrink: 0;
        }

        /* Request for Valuation button + modal */
        .fr-val-action-row {
          display: flex;
          justify-content: flex-end;
          margin: 16px 0 4px;
        }
        .fr-val-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #22A699;
          color: #FFFFFF;
          border: none;
          border-radius: 6px;
          padding: 9px 18px;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .fr-val-btn:hover { background: #1c8b80; }
      `}</style>

      <div className="fr-root">
        <Sidebar firstName={user?.firstName || "Ali"} lastName={user?.lastName || "Ahmed Khan"} />
        <div className="fr-right">

          {/* Header */}
          <div className="fr-header">
            <div className="fr-breadcrumb">
              <Link href="/dashboard">Dashboard</Link>
              &nbsp;&gt;&nbsp;
              Finance Report
            </div>
            <div className="fr-actions">
              {/* Notification Bell */}
              <div className="fr-icon-btn" style={{ position: 'relative' }}>
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex' }}
                >
                  <MdNotifications size={18} color="#FE7A42" />
                </button>
                {unreadCount > 0 && (
                  <span
                    className="fr-badge"
                    style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-2px',
                      width: 'auto',
                      minWidth: '16px',
                      height: '16px',
                      padding: '0 4px',
                      fontSize: 10,
                      fontWeight: 700,
                      borderRadius: '999px',
                      background: '#E53935',
                      border: '2px solid #f0f0f0',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
                {notifOpen && (
                  <div style={{
                    position: 'absolute',
                    top: 44,
                    right: 0,
                    width: 280,
                    background: '#fff',
                    borderRadius: 12,
                    boxShadow: '0 12px 40px rgba(0,0,0,0.18)',
                    border: '1px solid #eee',
                    zIndex: 1000,
                    overflow: 'hidden',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #f0f0f0' }}>
                      <span style={{ fontWeight: 600, color: '#374151' }}>Notifications</span>
                      {unreadCount > 0 && (
                        <button onClick={() => markRead()} style={{ fontSize: 12, fontWeight: 600, color: '#1B4587', background: 'none', border: 'none', cursor: 'pointer' }}>
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <p style={{ padding: '20px 16px', fontSize: 13, color: '#9CA3AF', textAlign: 'center', margin: 0 }}>No notifications yet</p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => {
                              markRead(n.id);
                              setNotifOpen(false);
                              if (n.link) router.push(n.link);
                            }}
                            style={{
                              display: 'flex',
                              gap: 10,
                              alignItems: 'flex-start',
                              width: '100%',
                              textAlign: 'left',
                              padding: '12px 16px',
                              borderBottom: '1px solid #f5f5f5',
                              background: n.read ? 'transparent' : '#F5F9FF',
                            }}
                          >
                            <span style={{ marginTop: 5, width: 8, height: 8, borderRadius: '50%', backgroundColor: n.read ? '#CBD5E1' : '#FE7A42' }} />
                            <span style={{ flex: 1 }}>
                              <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1F2937' }}>{n.title}</span>
                              <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginTop: 2 }}>{n.message}</span>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="fr-icon-btn" onClick={() => logout()}>
                <BiLogOut size={18} color="#FE7A42" />
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="fr-divider-line" />

          {/* Main Card */}
          <div className="fr-main-card">
            <p className="fr-overview-label">Income &amp; Expense Overview · {rangeLabel}</p>

            {/* Chart + Summary Row */}
            <div className="fr-inner-row">
              {/* Chart Card */}
              <div className="fr-chart-card">
                <p className="fr-chart-total">Pkr {totalIncome.toLocaleString()}.00</p>
                <div className="fr-chart-body">
                  <div className="fr-y-axis">
                    <span>{formatK(chartMax)}</span>
                    <span>{formatK(chartMax * 0.75)}</span>
                    <span>{formatK(chartMax * 0.5)}</span>
                    <span>{formatK(chartMax * 0.25)}</span>
                    <span>0</span>
                  </div>
                  <div className="fr-plot-area">
                    <div className="fr-bars-wrapper">
                      {monthlyIncome.every((v) => v === 0) && monthlyExpense.every((v) => v === 0) ? (
                        <p className="fr-empty-msg">No transactions in the selected range.</p>
                      ) : (
                        monthlyIncome.map((inc, i) => {
                          const incH = (inc / chartMax) * BAR_MAX_HEIGHT;
                          return (
                            <div key={i} className="fr-bar-col">
                              <div
                                className="fr-bar-fill"
                                style={{ height: `${incH}px`, background: "#4C52EC", opacity: 0.9 }}
                                title={`Income: ${inc.toLocaleString()}`}
                              />
                            </div>
                          );
                        })
                      )}
                    </div>
                    <div className="fr-x-labels">
                      {MONTH_ABBR.map((m, i) => (
                        <span key={i} className="fr-x-label">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary Card */}
              <div className="fr-summary-card">
                {/* Income */}
                <div className="fr-summary-block">
                  <div className="fr-summary-icon">
                    <FaMoneyBillWave size={28} color="#4178CF" />
                  </div>
                  <div className="fr-summary-info">
                    <span className="fr-summary-label">Income</span>
                    <span className="fr-summary-value">Pkr {totalIncome.toLocaleString()}.00</span>
                    <span className="fr-summary-sub">{rangeLabel}</span>
                  </div>
                </div>

                <div className="fr-summary-divider" />

                {/* Expenses */}
                <div className="fr-summary-block">
                  <div className="fr-summary-icon">
                    <FaMoneyBillAlt size={28} color="#F76B1D" />
                  </div>
                  <div className="fr-summary-info">
                    <span className="fr-summary-label">Expenses</span>
                    <span className="fr-summary-value">Pkr {totalExpenses.toLocaleString()}.00</span>
                    <span className="fr-summary-sub">{rangeLabel}</span>
                  </div>
                </div>

                <div className="fr-summary-divider" />

                {/* Asset Valuation */}
                <div className="fr-summary-block">
                  <div className="fr-summary-icon">
                    <FaBuilding size={28} color="#22A699" />
                  </div>
                  <div className="fr-summary-info">
                    <span className="fr-summary-label">Asset Valuation</span>
                    <span className="fr-summary-value">Pkr {totalAssetValue.toLocaleString()}.00</span>
                    <span className="fr-summary-sub">{allProperties.length} properties</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Date Range + Generate Report */}
            <div className="fr-date-gen-row">
              <div className="fr-date-group">
                <span className="fr-date-label">From</span>
                <div className="fr-date-input-wrap">
                  <input
                    type="month"
                    value={fromMonth}
                    onChange={(e) => setFromMonth(e.target.value)}
                    className="fr-date-input"
                  />
                </div>
              </div>
              <div className="fr-date-group">
                <span className="fr-date-label">To</span>
                <div className="fr-date-input-wrap">
                  <input
                    type="month"
                    value={toMonth}
                    onChange={(e) => setToMonth(e.target.value)}
                    className="fr-date-input"
                  />
                </div>
              </div>
              <button
                className="fr-gen-btn"
                onClick={() => {
                  setAppliedFrom(fromMonth);
                  setAppliedTo(toMonth);
                }}
              >
                Generate Report
              </button>
            </div>

            <div className="fr-val-action-row">
              <button className="fr-val-btn" onClick={() => setShowValModal(true)}>
                <FaFileSignature /> Request for Valuation
              </button>
            </div>

            {/* Divider */}
            <hr className="fr-section-divider" />

            {/* Asset Valuation by Category */}
            <p className="fr-registered-title">Asset Valuation by Category</p>
            <div className="fr-cat-grid">
              {propertyCategories.map(({ name, count, value }) => {
                const Icon =
                  name === 'Residential' ? FaHome
                  : name === 'Commercial' ? FaBuilding
                  : name === 'Apartment' ? FaCity
                  : name === 'Co-Space' ? FaHandshake
                  : FaMapMarkedAlt;
                return (
                  <div key={name} className="fr-cat-card">
                    <Icon size={28} color="#F28B60" />
                    <span className="fr-cat-name">{name}</span>
                    <span className="fr-cat-count">{count}</span>
                    <span className="fr-cat-value">Pkr {value.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Illustration */}
          <div className="fr-footer-illustration" />
        </div>
      </div>

      <ValuationRequestModal
        open={showValModal}
        onClose={() => setShowValModal(false)}
        properties={allProperties}
        defaultName={[user?.firstName, user?.lastName].filter(Boolean).join(' ') || ''}
        defaultEmail={user?.email || ''}
      />
    </>
  );
}
