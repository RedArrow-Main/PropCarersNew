'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { MdNotifications, MdLocationOn, MdCheckCircle, MdOutlineRequestQuote, MdHistory, MdChevronRight } from 'react-icons/md';
import { BiLogOut } from 'react-icons/bi';
import Image from 'next/image';
import Link from 'next/link';
import { usePropertiesData } from '@/lib/useProperties';
import { useAuth } from '@/components/AuthProvider';
import ValuationRequestModal from '@/components/ValuationRequestModal';
import type { PropertyCategory } from '@/lib/properties';
import { FaHome, FaBuilding, FaCity } from 'react-icons/fa';
import { MdApartment, MdLandscape } from 'react-icons/md';
import { TbBuildingEstate } from 'react-icons/tb';

type NotificationRow = {
  id: number;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};

type ValuationRequestRow = {
  id: number;
  propertyId: number | null;
  propertyTitle: string | null;
  ownerId: string | null;
  name: string;
  email: string;
  phone: string | null;
  preferredDate: string | null;
  message: string | null;
  status: string;
  valuationAmount: number | null;
  valuationNotes: string | null;
  valuationPdfUrl: string | null;
  respondedAt: string | null;
  createdAt: string;
};

interface Property {
  id: number;
  title: string;
  address: string;
  category: PropertyCategory;
  monthlyRent: number;
  value?: number | null;
  image?: string;
  images?: string[];
  listingType?: string;
}

const categories: { label: PropertyCategory; icon: React.ElementType }[] = [
  { label: 'Residential', icon: FaHome },
  { label: 'Commercial', icon: FaBuilding },
  { label: 'Apartment', icon: FaCity },
  { label: 'Co-Space', icon: MdApartment },
  { label: 'Land', icon: MdLandscape },
  { label: 'All Properties', icon: TbBuildingEstate },
];

const STATUS_FILTERS = [
  { label: 'All', value: 'ALL' },
  { label: 'Request Submitted', value: 'SUBMITTED' },
  { label: 'Under Review', value: 'REVIEW' },
  { label: 'Inspection Required', value: 'INSPECTION' },
  { label: 'Completed', value: 'COMPLETED' },
];

const STATUS_STYLE: Record<string, { color: string; bg: string; sub: string }> = {
  'Request Submitted': { color: '#2563EB', bg: '#EFF6FF', sub: 'Our team has received your request' },
  'Under Review': { color: '#F59E0B', bg: '#FEF3C7', sub: 'Our team is reviewing your request' },
  'Inspection Required': { color: '#F59E0B', bg: '#FEF3C7', sub: 'A site inspection is being scheduled' },
  Completed: { color: '#16A34A', bg: '#DCFCE7', sub: 'Your valuation is ready to view' },
  Rejected: { color: '#DC2626', bg: '#FEE2E2', sub: 'This request could not be completed' },
};

const ORANGE = '#FF6B35';
const NAVY = '#174A96';
const GREEN = '#159447';

const fmtDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

function stageFor(req: ValuationRequestRow): string {
  if (req.status === 'COMPLETED') return 'Completed';
  if (req.status === 'REJECTED') return 'Rejected';
  return 'Request Submitted';
}

export default function AssetsValuationsPage() {
  const router = useRouter();
  const { allProperties } = usePropertiesData();
  const { user, logout } = useAuth();
  const [activeCategory, setActiveCategory] = useState<PropertyCategory>('All Properties');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [valOpen, setValOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [requests, setRequests] = useState<ValuationRequestRow[]>([]);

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

  const loadValuations = useCallback(async () => {
    try {
      const res = await fetch("/api/valuation-request", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests ?? []);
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
    loadValuations();
    loadNotifications();
  }, [loadValuations, loadNotifications]);

  useEffect(() => {
    const t = setInterval(() => {
      loadNotifications();
      loadValuations();
    }, 20000);
    return () => clearInterval(t);
  }, [loadNotifications, loadValuations]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("section") === "valuations") {
        const el = document.getElementById("valuations");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, []);

  const propertyMap = useMemo(() => {
    const map = new Map<number, Property>();
    allProperties.forEach((p) => map.set(p.id, p));
    return map;
  }, [allProperties]);

  const enriched = useMemo(
    () =>
      requests.map((r) => {
        const prop = r.propertyId != null ? propertyMap.get(r.propertyId) : undefined;
        return { req: r, prop };
      }),
    [requests, propertyMap]
  );

  const categoryFiltered = enriched.filter(
    ({ prop }) =>
      activeCategory === 'All Properties' ||
      (prop ? prop.category === activeCategory : false)
  );

  const statusFiltered = categoryFiltered.filter(({ req }) => {
    if (statusFilter === 'ALL') return true;
    const stage = stageFor(req);
    switch (statusFilter) {
      case 'SUBMITTED':
        return stage === 'Request Submitted';
      case 'REVIEW':
        return stage === 'Under Review';
      case 'INSPECTION':
        return stage === 'Inspection Required';
      case 'COMPLETED':
        return stage === 'Completed';
      default:
        return true;
    }
  });

  const completed = statusFiltered.filter(({ req }) => stageFor(req) === 'Completed');
  const openRequests = statusFiltered.filter(({ req }) => stageFor(req) !== 'Completed');

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#F7F8FA', fontFamily: 'var(--font-josefin-sans), sans-serif' }}>
      <Sidebar firstName="Ali" lastName="Ahmed Khan" />

      {/* ── Right Panel ── */}
      <div style={{ flex: 1, minWidth: 0, padding: '24px 28px 40px', background: '#F7F8FA', overflowY: 'auto' }}>

        {/* Header */}
        <div style={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: '#667085' }}>
            <Link href="/dashboard" style={{ color: '#667085', textDecoration: 'none' }}>Dashboard</Link>
            <span style={{ color: '#D0D5DD' }}>&gt;</span>
            <span style={{ color: '#FF6B35', fontWeight: 600 }}>Asset Valuation</span>
          </div>

          {/* Header Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => setValOpen(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg, #FF6B35 0%, #F5531F 100%)',
                border: 'none', color: '#fff', fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 13,
                lineHeight: '16px', cursor: 'pointer', padding: '10px 18px', borderRadius: 10,
                boxShadow: '0 6px 16px rgba(255,107,53,0.35)', transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(255,107,53,0.45)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(255,107,53,0.35)'; }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="#fff" strokeWidth="2" />
                <path d="M8 8h8M8 12h8M8 16h5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Request For Valuation
            </button>

            {/* Notification */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                style={{
                  width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', cursor: 'pointer', flexShrink: 0,
                  position: 'relative', border: '1px solid #F0F0F0',
                }}
              >
                <MdNotifications size={20} color="#FF6B35" />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute', top: 2, right: 2, minWidth: 18, height: 18, padding: '0 4px', borderRadius: 999,
                      background: '#E53935', border: '2px solid #fff', fontSize: 10, fontWeight: 700, color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div style={{ position: 'absolute', top: 48, right: 0, width: 300, background: '#fff', borderRadius: 14, boxShadow: '0 16px 48px rgba(0,0,0,0.18)', border: '1px solid #eee', zIndex: 50, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
                    <span style={{ fontWeight: 700, color: '#1F2937', fontSize: 14 }}>Notifications</span>
                    {unreadCount > 0 && (
                      <button onClick={() => markRead()} style={{ fontSize: 12, fontWeight: 600, color: NAVY, background: 'none', border: 'none', cursor: 'pointer' }}>Mark all read</button>
                    )}
                  </div>
                  <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <p style={{ padding: '20px 16px', fontSize: 13, color: '#9CA3AF', textAlign: 'center', margin: 0 }}>No notifications yet</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => { markRead(n.id); setNotifOpen(false); if (n.link) router.push(n.link); }}
                          style={{ display: 'flex', gap: 10, alignItems: 'flex-start', width: '100%', textAlign: 'left', padding: '12px 16px', borderBottom: '1px solid #f5f5f5', background: n.read ? 'transparent' : '#F5F9FF', cursor: 'pointer' }}
                        >
                          <span style={{ marginTop: 5, width: 8, height: 8, borderRadius: '50%', backgroundColor: n.read ? '#CBD5E1' : ORANGE, flexShrink: 0 }} />
                          <span style={{ flex: 1 }}>
                            <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1F2937' }}>{n.title}</span>
                            <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginTop: 2 }}>{n.message}</span>
                            <span style={{ display: 'block', fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>{new Date(n.createdAt).toLocaleString()}</span>
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout */}
            <div
              style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', cursor: 'pointer', flexShrink: 0, border: '1px solid #F0F0F0' }}
              onClick={() => logout()}
              title="Log out"
            >
              <BiLogOut size={20} color="#FF6B35" />
            </div>
          </div>
        </div>

        {/* ── Property Category Card ── */}
        <div style={{ height: 86, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', alignItems: 'center', background: '#FFFFFF', borderRadius: 14, padding: '10px 28px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          {categories.map(({ label, icon: Icon }) => {
            const isActive = activeCategory === label;
            return (
              <button
                key={label}
                onClick={() => setActiveCategory(label)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5,
                  background: 'none', border: 'none', cursor: 'pointer', height: '100%', minWidth: 0,
                  borderBottom: isActive ? `3px solid ${ORANGE}` : '3px solid transparent',
                  paddingBottom: 8, fontFamily: "'Josefin Sans', sans-serif", transition: 'border-color 0.15s ease',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 22, height: 22, marginBottom: 5 }}>
                  {label === 'Land' ? (
                    <Image src="/Land.png" alt="Land" width={20} height={20} style={{ filter: isActive ? 'brightness(0) saturate(100%) invert(45%) sepia(90%) saturate(2500%) hue-rotate(350deg) brightness(100%) contrast(95%)' : 'none' }} />
                  ) : (
                    <Icon size={22} color={isActive ? ORANGE : '#CACACA'} />
                  )}
                </span>
                <span style={{ fontSize: 13, fontWeight: isActive ? 600 : 400, lineHeight: '15px', whiteSpace: 'nowrap', color: isActive ? ORANGE : '#5F5C5C' }}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Valuation Requests Card ── */}
        <div id="valuations" style={{ marginTop: 14, background: '#FFFFFF', borderRadius: 14, border: '1px solid #EEF0F3', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
          {/* Card Header */}
          <div style={{ minHeight: 84, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid #E8EAED' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#FFF4EF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MdOutlineRequestQuote size={24} color={ORANGE} />
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#101828' }}>Valuation Requests</div>
                <div style={{ marginTop: 4, fontSize: 13, color: '#667085' }}>Track the status of your valuation requests</div>
              </div>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#667085', whiteSpace: 'nowrap' }}>
              {openRequests.length} open · {completed.length} completed
            </span>
          </div>

          {/* Status Filters */}
          <div style={{ display: 'flex', gap: 10, padding: '14px 24px', overflowX: 'auto' }}>
            {STATUS_FILTERS.map((f) => {
              const isActive = statusFilter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setStatusFilter(f.value)}
                  style={{
                    height: 38, padding: '0 18px', display: 'flex', alignItems: 'center', border: '1px solid #E4E7EC',
                    borderRadius: 20, background: isActive ? '#FFF7F3' : '#FFFFFF', fontSize: 13, fontWeight: 500,
                    color: isActive ? ORANGE : '#475467', whiteSpace: 'nowrap', cursor: 'pointer',
                    borderColor: isActive ? ORANGE : '#E4E7EC',
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Rows */}
          {statusFiltered.length === 0 ? (
            <div style={{ padding: '48px 24px', textAlign: 'center', color: '#98A2B3', fontSize: 14 }}>
              No valuation requests found. Click “Request For Valuation” to get started.
            </div>
          ) : (
            statusFiltered.map(({ req, prop }) => {
              const stage = stageFor(req);
              const st = STATUS_STYLE[stage] || STATUS_STYLE['Request Submitted'];
              const completedRow = stage === 'Completed';
              return (
                <div
                  key={req.id}
                  style={{
                    minHeight: 128, display: 'grid',
                    gridTemplateColumns: '130px minmax(220px,1.6fr) minmax(140px,1fr) minmax(150px,1fr) 150px',
                    alignItems: 'center', gap: 20, padding: '18px 24px', borderTop: '1px solid #EEF0F3',
                  }}
                >
                  {/* Property Image */}
                  <div>
                    {prop?.image ? (
                      <img src={prop.image} alt={prop.title} style={{ width: 130, height: 82, objectFit: 'cover', borderRadius: 10 }} />
                    ) : (
                      <div style={{ width: 130, height: 82, borderRadius: 10, background: '#F0F2F5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#98A2B3', fontSize: 12 }}>No image</div>
                    )}
                  </div>

                  {/* Property Info */}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#101828', marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {req.propertyTitle || prop?.title || 'Property'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, lineHeight: '18px', color: '#667085' }}>
                      <MdLocationOn size={14} color={ORANGE} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{prop?.address || '—'}</span>
                    </div>
                  </div>

                  {/* Request Info */}
                  <div>
                    <div style={{ fontSize: 11, color: '#667085', marginBottom: 4 }}>Requested On</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#344054', marginBottom: 12 }}>{fmtDate(req.createdAt)}</div>
                    <div style={{ fontSize: 11, color: '#667085', marginBottom: 4 }}>Request ID</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#344054' }}>VR-2026-{String(req.id).padStart(4, '0')}</div>
                  </div>

                  {/* Status */}
                  <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 12px', borderRadius: 999, background: st.bg, fontSize: 13, fontWeight: 600, color: st.color, whiteSpace: 'nowrap' }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: st.color, display: 'inline-block', flexShrink: 0 }} />
                      {stage}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 12, color: '#98A2B3' }}>{st.sub}</div>
                  </div>

                  {/* Action */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    {completedRow && req.valuationPdfUrl && (
                      <a
                        href={req.valuationPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        download
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700,
                          color: '#FFFFFF', background: NAVY, padding: '9px 18px', borderRadius: 8,
                          textDecoration: 'none', whiteSpace: 'nowrap', fontFamily: "'Montserrat', sans-serif",
                        }}
                      >
                        📄 View PDF
                      </a>
                    )}
                    <button
                      onClick={() => router.push(`/dashboard/property/${req.propertyId ?? ''}`)}
                      style={{
                        height: 42, padding: '0 20px', border: `1px solid ${ORANGE}`, borderRadius: 8,
                        background: completedRow ? ORANGE : '#FFFFFF', color: completedRow ? '#FFFFFF' : ORANGE,
                        fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                        fontFamily: "'Montserrat', sans-serif",
                      }}
                    >
                      {completedRow ? 'View Valuation' : 'View Request'}
                      <MdChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* View All */}
          <div style={{ height: 46, display: 'flex', justifyContent: 'center', alignItems: 'center', color: NAVY, fontSize: 13, fontWeight: 600, cursor: 'pointer', borderTop: '1px solid #EEF0F3' }}>
            View All Requests
          </div>
        </div>

        {/* ── Completed Valuations Card ── */}
        <div style={{ marginTop: 14, background: '#FFFFFF', borderRadius: 14, border: '1px solid #EEF0F3', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{ height: 74, display: 'flex', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid #EEF0F3' }}>
            <MdCheckCircle size={26} color={GREEN} style={{ marginRight: 12, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#101828' }}>Completed Valuations</div>
              <div style={{ marginTop: 4, fontSize: 13, color: '#667085' }}>Valuations you have received from our team</div>
            </div>
          </div>

          {/* Rows */}
          {completed.length === 0 ? (
            <div style={{ padding: '48px 24px', textAlign: 'center', color: '#98A2B3', fontSize: 14 }}>
              No completed valuations yet. Once our team responds, they will appear here.
            </div>
          ) : (
            completed.map(({ req, prop }) => {
              const trendPct =
                prop?.value && req.valuationAmount != null
                  ? ((req.valuationAmount - prop.value) / prop.value) * 100
                  : null;
              const trendUp = trendPct != null && trendPct >= 0;
              return (
                <div
                  key={req.id}
                  style={{
                    minHeight: 112, display: 'grid',
                    gridTemplateColumns: '130px minmax(230px,1.6fr) 160px 180px 120px 145px',
                    alignItems: 'center', gap: 18, padding: '16px 24px', borderBottom: '1px solid #EEF0F3',
                  }}
                >
                  {/* Property Image */}
                  <div>
                    {prop?.image ? (
                      <img src={prop.image} alt={prop.title} style={{ width: 130, height: 82, objectFit: 'cover', borderRadius: 10 }} />
                    ) : (
                      <div style={{ width: 130, height: 82, borderRadius: 10, background: '#F0F2F5' }} />
                    )}
                  </div>

                  {/* Property Info */}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#101828', marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {req.propertyTitle || prop?.title || 'Property'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, lineHeight: '18px', color: '#667085' }}>
                      <MdLocationOn size={14} color={ORANGE} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{prop?.address || '—'}</span>
                    </div>
                  </div>

                  {/* Valuation Date */}
                  <div>
                    <div style={{ fontSize: 11, color: '#667085', marginBottom: 5 }}>Valuation Date</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#344054' }}>{fmtDate(req.respondedAt)}</div>
                    <div style={{ marginTop: 4, fontSize: 11, color: '#98A2B3' }}>ID: VL-2026-{String(req.id).padStart(4, '0')}</div>
                  </div>

                  {/* Estimated Value */}
                  <div>
                    <div style={{ fontSize: 11, color: '#667085' }}>Estimated Value</div>
                    <div style={{ marginTop: 5, fontSize: 17, fontWeight: 700, color: GREEN }}>
                      {req.valuationAmount != null ? `PKR ${req.valuationAmount.toLocaleString()}` : '—'}
                    </div>
                  </div>

                  {/* Trend */}
                  <div>
                    <div style={{ fontSize: 11, color: '#667085', marginBottom: 5 }}>Trend</div>
                    {trendPct != null ? (
                      <span style={{ fontSize: 15, fontWeight: 700, color: trendUp ? GREEN : '#DC2626', display: 'flex', alignItems: 'center', gap: 4 }}>
                        {trendUp ? '↑' : '↓'} {Math.abs(trendPct).toFixed(1)}%
                      </span>
                    ) : (
                      <span style={{ fontSize: 13, color: '#98A2B3' }}>—</span>
                    )}
                  </div>

                  {/* View Details */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    {req.valuationPdfUrl && (
                      <a
                        href={req.valuationPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        download
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700,
                          color: '#FFFFFF', background: NAVY, padding: '8px 16px', borderRadius: 8,
                          textDecoration: 'none', whiteSpace: 'nowrap', fontFamily: "'Montserrat', sans-serif",
                          boxShadow: '0 3px 10px rgba(23,74,150,0.25)',
                        }}
                      >
                        📄 View PDF
                      </a>
                    )}
                    <button
                      onClick={() => router.push(`/dashboard/property/${req.propertyId ?? ''}`)}
                      style={{
                        height: 40, border: 'none', borderRadius: 7, background: ORANGE, color: '#FFFFFF',
                        fontSize: 13, fontWeight: 600, padding: '0 22px', cursor: 'pointer', fontFamily: "'Montserrat', sans-serif",
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* View All */}
          <div style={{ height: 46, display: 'flex', justifyContent: 'center', alignItems: 'center', color: NAVY, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            View All Completed Valuations
          </div>
        </div>
      </div>

      <ValuationRequestModal
        open={valOpen}
        onClose={() => setValOpen(false)}
        properties={allProperties}
        defaultName={user?.firstName || ''}
        defaultEmail={user?.email || ''}
      />
    </div>
  );
}
