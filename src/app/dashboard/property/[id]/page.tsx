"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { usePropertiesData } from "@/lib/useProperties";
import { useAuth } from "@/components/AuthProvider";

const iconProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

const fallbackAmenities = ["Car parking", "Backup power", "CCTV", "Servant quarter", "Garden", "Water supply"];

const activityRows = [
  {
    title: "Viewing booked",
    sub: "Today, 4:30 PM",
    bg: "#EEF5FF",
    color: "#1463E8",
    icon: (
      <svg width="20" height="20" {...iconProps}>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    title: "Rent payment due",
    sub: "25 Aug",
    bg: "#FFF3EC",
    color: "#FF6A2A",
    icon: (
      <svg width="20" height="20" {...iconProps}>
        <line x1="12" y1="20" x2="12" y2="10" />
        <polyline points="18 20 18 4" />
      </svg>
    ),
  },
  {
    title: "Maintenance check completed",
    sub: "18 Aug",
    bg: "#E9F8F1",
    color: "#16A36A",
    icon: (
      <svg width="20" height="20" {...iconProps}>
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
  },
];

export default function PropertyDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const { allProperties, loading } = usePropertiesData();
  const { user } = useAuth();
  const property = allProperties.find((p) => p.id === id);

  const [imgIdx, setImgIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!property) {
    return (
      <div
        className="flex items-center justify-center h-screen text-base"
        style={{ background: "#F7F9FC", color: "#5D687A", fontFamily: "var(--font-inter), sans-serif" }}
      >
        {loading ? "Loading property…" : "Property not found."}
      </div>
    );
  }

  const detail = property.detail ?? {
    overview: "",
    builtYear: 0,
    area: "",
    bedrooms: 0,
    baths: 0,
    kitchens: 0,
    floors: 0,
    livingRooms: 0,
    parking: 0,
    guestRooms: 0,
    surveillance: false,
    maxGuests: 0,
    amenities: [] as string[],
    status: "VACANT",
    startingDate: "",
    tenant: "",
    tenantContact: "",
    occupation: "",
    images: [] as string[],
    monthlyData: [] as number[],
  };

  const images = property.images?.length ? property.images : detail.images ?? [];
  const prevImg = () => setImgIdx((i) => (i - 1 + images.length) % images.length);
  const nextImg = () => setImgIdx((i) => (i + 1) % images.length);
  const isSale = property.listingType === "SALE";
  const description = property.description || detail.overview || "No description provided.";

  const tenantName = detail.tenant && !["–", "-"].includes(detail.tenant.trim()) ? detail.tenant.trim() : "";
  const leased = ["RENTED", "OCCUPIED"].includes(`${detail.status}`) || Boolean(tenantName);

  const statusMeta = leased
    ? { text: "Currently leased", dot: "#16A36A", sub: tenantName ? `Occupied by ${tenantName}` : "Occupied by a tenant" }
    : detail.status === "MAINTENANCE"
    ? { text: "Under maintenance", dot: "#8C96A8", sub: "Being prepared for listing" }
    : { text: "Available now", dot: "#16A36A", sub: "Ready for a new tenant" };

  const badgeText = isSale ? "For Sale" : leased ? "OCCUPIED" : "FOR RENT";
  const primaryLabel = leased ? "View tenant" : "Manage enquiries";

  const metrics = [
    { icon: bedIcon, value: detail.bedrooms ? `${detail.bedrooms}` : "Not specified", label: "Bedrooms" },
    { icon: bathIcon, value: detail.baths ? `${detail.baths}` : "Not specified", label: "Bathrooms" },
    { icon: kitchenIcon, value: detail.kitchens ? `${detail.kitchens}` : "Not specified", label: "Kitchens" },
    { icon: floorIcon, value: detail.floors ? `${detail.floors}` : "Not specified", label: "Floors" },
    { icon: loungeIcon, value: detail.livingRooms ? `${detail.livingRooms}` : "Not specified", label: "Lounges" },
    { icon: securityIcon, value: detail.surveillance ? "24/7" : "Not specified", label: "Security" },
  ];

  const amenities = detail.amenities && detail.amenities.length ? detail.amenities : fallbackAmenities;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(`PROP-${String(id).padStart(4, "0")}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="pr-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Manrope:wght@700;800&display=swap');

        .pr-root {
          display: flex;
          min-height: 100vh;
          background: #F7F9FC;
          font-family: 'DM Sans', 'Inter', system-ui, sans-serif;
        }
        .pr-main { flex: 1; min-width: 0; }
        .pr-wrap {
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px;
        }

        /* ── Global header ── */
        .pr-header {
          position: sticky;
          top: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          height: 64px;
          padding: 0 32px;
          background: #FFFFFF;
          border-bottom: 1px solid #E7ECF3;
          box-sizing: border-box;
        }
        .pr-bc {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .pr-bc-link {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          line-height: 20px;
          font-weight: 600;
          color: #1463E8;
          text-decoration: none;
          white-space: nowrap;
        }
        .pr-bc-link:hover { text-decoration: underline; }
        .pr-bc-sep {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          line-height: 20px;
          font-weight: 500;
          color: #A4ADBB;
        }
        .pr-bc-current {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          line-height: 20px;
          font-weight: 600;
          color: #172033;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 320px;
        }
        .pr-h-utils {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
        }
        .pr-h-search {
          position: relative;
          width: 336px;
        }
        .pr-h-search input {
          width: 100%;
          height: 44px;
          box-sizing: border-box;
          background: #FFFFFF;
          border: 1px solid #E7ECF3;
          border-radius: 10px;
          outline: none;
          padding: 0 44px 0 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: #172033;
        }
        .pr-h-search input::placeholder { color: #A4ADBB; }
        .pr-h-search input:focus {
          border-color: #1463E8;
          box-shadow: 0 0 0 2px rgba(20, 99, 232, 0.25);
        }
        .pr-h-search svg {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #5D687A;
          pointer-events: none;
        }
        .pr-h-icon-btn {
          position: relative;
          width: 40px;
          height: 40px;
          border: none;
          background: transparent;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #5D687A;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .pr-h-icon-btn:hover { background: #EEF5FF; color: #1463E8; }
        .pr-h-dot {
          position: absolute;
          top: 7px;
          right: 7px;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #FF6A2A;
        }
        .pr-h-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          overflow: hidden;
          flex-shrink: 0;
          background: #E7ECF3;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #172033;
          font-family: 'Manrope', sans-serif;
          font-size: 12px;
          font-weight: 700;
        }
        .pr-h-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        /* ── Action bar ── */
        .pr-actionbar {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 10px;
          height: 44px;
          margin-bottom: 12px;
        }
        .pr-edit-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 156px;
          height: 44px;
          border: none;
          border-radius: 10px;
          background: var(--pr-primary, #1463E8);
          color: #FFFFFF;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s ease, box-shadow 0.15s ease;
        }
        .pr-edit-btn:hover { background: #0E53D6; box-shadow: 0 8px 18px rgba(20, 99, 232, 0.18); }
        .pr-overflow-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border: 1px solid #E7ECF3;
          border-radius: 10px;
          background: #FFFFFF;
          color: #5D687A;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .pr-overflow-btn:hover { background: #EEF5FF; color: #1463E8; }

        /* ── Hero grid ── */
        .pr-grid {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 16px 24px;
          align-items: stretch;
        }

        /* Gallery */
        .pr-gallery {
          grid-column: span 7;
          display: flex;
        }
        .pr-gallery-frame {
          position: relative;
          height: 390px;
          min-height: 390px;
          flex: 1 1 auto;
          border-radius: 16px;
          border: 1px solid #E7ECF3;
          overflow: hidden;
          background: #E7ECF3;
        }
        .pr-gallery-frame > img { width: 100%; height: 100%; object-fit: cover; display: block; }

        .pr-badge {
          position: absolute;
          top: 16px;
          left: 16px;
          background: #1463E8;
          color: #FFFFFF;
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.6px;
          padding: 8px 12px;
          border-radius: 999px;
          text-transform: uppercase;
        }
        .pr-badge-sale { background: #16A36A; }

        .pr-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #FFFFFF;
          border: none;
          box-shadow: 0 6px 16px rgba(23, 32, 51, 0.18);
          color: #172033;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .pr-arrow:hover { background: #EEF5FF; color: #1463E8; }
        .pr-arrow-left { left: 16px; }
        .pr-arrow-right { right: 16px; }

        .pr-counter {
          position: absolute;
          bottom: 16px;
          left: 16px;
          background: rgba(23, 32, 51, 0.84);
          color: #FFFFFF;
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 600;
          padding: 7px 9px;
          border-radius: 8px;
        }

        .pr-thumb-strip {
          position: absolute;
          bottom: 16px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 8px;
          max-width: calc(100% - 32px);
          overflow: hidden;
        }
        .pr-thumb {
          width: 58px;
          height: 42px;
          border-radius: 8px;
          object-fit: cover;
          cursor: pointer;
          opacity: 0.6;
          border: 1px solid rgba(255, 255, 255, 0.35);
          transition: opacity 0.15s ease;
        }
        .pr-thumb-active {
          opacity: 1;
          border: 2px solid #1463E8;
          outline: 2px solid #FFFFFF;
          outline-offset: -1px;
        }
        .pr-thumb-more {
          width: 58px;
          height: 42px;
          border-radius: 8px;
          background: rgba(23, 32, 51, 0.7);
          color: #FFFFFF;
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255, 255, 255, 0.35);
        }

        /* Summary */
        .pr-summary {
          grid-column: span 5;
          background: #FFFFFF;
          border: 1px solid #E7ECF3;
          border-radius: 16px;
          padding: 24px;
          min-height: 390px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 6px 20px rgba(24, 44, 88, 0.05);
        }
        .pr-title {
          font-family: 'Manrope', sans-serif;
          font-weight: 700;
          font-size: 24px;
          line-height: 30px;
          color: #172033;
          margin: 0;
        }
        .pr-id {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          line-height: 16px;
          font-weight: 600;
          color: #8C96A8;
          margin-top: 6px;
          cursor: pointer;
          width: fit-content;
        }
        .pr-id:hover { color: #1463E8; }
        .pr-addr-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-top: 16px;
          color: #5D687A;
          font-size: 14px;
          line-height: 20px;
        }
        .pr-addr-row svg { color: #1463E8; flex-shrink: 0; margin-top: 1px; }

        .pr-divider { height: 1px; background: #E7ECF3; margin: 16px 0; border: 0; }

        .pr-rent-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          line-height: 16px;
          font-weight: 600;
          color: #8C96A8;
        }
        .pr-rent-metric {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 4px;
        }
        .pr-rent-value {
          font-family: 'Manrope', sans-serif;
          font-weight: 800;
          font-size: 24px;
          line-height: 30px;
          color: #FF6A2A;
        }
        .pr-rent-suffix {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          line-height: 20px;
          color: #5D687A;
        }

        .pr-btn-row {
          display: flex;
          gap: 12px;
          margin-top: 16px;
        }
        .pr-btn-row a,
        .pr-btn-row button {
          flex: 1;
          height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.15s ease;
        }
        .pr-btn-solid {
          background: #1463E8;
          color: #FFFFFF;
          border: none;
        }
        .pr-btn-solid:hover { background: #0E53D6; box-shadow: 0 8px 18px rgba(20, 99, 232, 0.18); }
        .pr-btn-outline {
          background: #FFFFFF;
          color: #1463E8;
          border: 1.5px solid #1463E8;
        }
        .pr-btn-outline:hover { background: #EEF5FF; }

        .pr-avail {
          margin-top: 16px;
          border-top: 1px solid #E7ECF3;
          padding-top: 16px;
        }
        .pr-avail-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: #172033;
        }
        .pr-avail-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
        .pr-avail-sub {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          line-height: 20px;
          color: #5D687A;
          margin-top: 4px;
        }

        /* ── About ── */
        .pr-about { grid-column: span 7; }
        .pr-card {
          background: #FFFFFF;
          border: 1px solid #E7ECF3;
          border-radius: 16px;
          box-shadow: 0 6px 20px rgba(24, 44, 88, 0.05);
        }
        .pr-card-pad { padding: 24px; }
        .pr-h2 {
          font-family: 'DM Sans', sans-serif;
          font-weight: 700;
          font-size: 16px;
          line-height: 22px;
          color: #172033;
          margin: 0;
        }
        .pr-desc {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          line-height: 20px;
          color: #5D687A;
          margin: 12px 0 0;
        }
        .pr-clamp { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        .pr-readmore {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: none;
          border: none;
          color: #1463E8;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          margin-top: 6px;
        }
        .pr-readmore:hover { color: #0E53D6; }

        .pr-metric-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(164px, 1fr));
          gap: 12px;
          margin-top: 16px;
        }
        .pr-metric {
          min-height: 66px;
          border: 1px solid #E7ECF3;
          border-radius: 10px;
          background: #FFFFFF;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          justify-content: center;
        }
        .pr-metric svg { color: #1463E8; }
        .pr-metric-value {
          font-family: 'Manrope', sans-serif;
          font-weight: 700;
          font-size: 18px;
          line-height: 24px;
          color: #172033;
        }
        .pr-metric-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 600;
          color: #5D687A;
        }

        /* ── Activity ── */
        .pr-activity { grid-column: span 5; }
        .pr-activity-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 0;
          border-bottom: 1px solid #E7ECF3;
        }
        .pr-activity-row:last-child { border-bottom: 0; padding-bottom: 0; }
        .pr-activity-row:first-child { padding-top: 0; }
        .pr-act-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .pr-act-title { font-weight: 700; font-size: 14px; line-height: 20px; color: #172033; font-family: 'DM Sans', sans-serif; }
        .pr-act-sub { font-size: 14px; line-height: 20px; color: #5D687A; margin-top: 4px; font-family: 'DM Sans', sans-serif; }

        /* ── Location ── */
        .pr-location { grid-column: span 7; }
        .pr-loc-row {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 18px;
          margin-top: 12px;
        }
        .pr-map {
          width: 290px;
          height: 116px;
          border-radius: 12px;
          position: relative;
          flex-shrink: 0;
          background:
            linear-gradient(135deg, #EAF1FB 0%, #DDE8F7 60%, #CFDDF2 100%),
            repeating-linear-gradient(0deg, rgba(20, 99, 232, 0.08) 0 1px, transparent 1px 28px),
            repeating-linear-gradient(90deg, rgba(20, 99, 232, 0.08) 0 1px, transparent 1px 28px);
          overflow: hidden;
        }
        .pr-map::after {
          content: '';
          position: absolute;
          left: 0; right: 0; bottom: 0;
          height: 42%;
          background: linear-gradient(180deg, transparent, rgba(183, 208, 245, 0.55));
        }
        .pr-map-pin {
          position: absolute;
          top: 50%;
          left: 46%;
          transform: translate(-50%, -50%);
          color: #1463E8;
          z-index: 2;
          filter: drop-shadow(0 4px 6px rgba(20, 99, 232, 0.35));
        }
        .pr-loc-addr {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          min-width: 0;
          color: #5D687A;
          font-size: 14px;
          line-height: 20px;
          font-family: 'DM Sans', sans-serif;
        }
        .pr-loc-addr svg { color: #1463E8; flex-shrink: 0; margin-top: 1px; }
        .pr-loc-addr p { margin: 0; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }

        /* ── Amenities ── */
        .pr-amenities { grid-column: span 5; }
        .pr-amen-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 12px;
          margin-top: 12px;
        }
        .pr-amen-chip {
          min-height: 44px;
          padding: 8px 12px;
          border: 1px solid #E7ECF3;
          border-radius: 10px;
          background: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 8px;
          min-width: 0;
        }
        .pr-amen-chip svg { color: #1463E8; flex-shrink: 0; }
        .pr-amen-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          line-height: 18px;
          color: #172033;
          white-space: normal;
        }

        /* ── Responsive ── */
        @media (max-width: 1279px) {
          .pr-header { padding: 0 24px; }
        }
        @media (max-width: 1023px) {
          .pr-grid { grid-template-columns: 1fr; }
          .pr-gallery, .pr-summary, .pr-about, .pr-activity, .pr-location, .pr-amenities { grid-column: auto; }
        }
        @media (max-width: 767px) {
          .pr-root { padding-bottom: 64px; }
          .pr-header { gap: 12px; }
          .pr-h-search { display: none; }
          .pr-bc-current { max-width: 120px; }
          .pr-gallery-frame {
            height: auto;
            min-height: 0;
            flex: 0 0 auto;
            aspect-ratio: 16 / 10;
          }
          .pr-btn-row { flex-direction: column; }
          .pr-metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .pr-amen-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .pr-loc-row { flex-direction: column; align-items: flex-start; }
          .pr-map { width: 100%; height: 160px; }
          .pr-actionbar { margin-bottom: 12px; }
        }
      `}</style>

      <Sidebar
        firstName={user?.firstName || "Ali"}
        lastName={user?.lastName || "Ahmed Khan"}
        userAvatar={user?.avatarUrl || undefined}
      />

      <div className="pr-main">
        {/* Global header */}
        <header className="pr-header">
          <nav className="pr-bc">
            <Link className="pr-bc-link" href="/dashboard">Dashboard</Link>
            <span className="pr-bc-sep">/</span>
            <Link className="pr-bc-link" href="/dashboard/properties">My Properties</Link>
            <span className="pr-bc-sep">/</span>
            <span className="pr-bc-current">{property.title}</span>
          </nav>
          <div className="pr-h-utils">
            <div className="pr-h-search">
              <input type="text" placeholder="Search properties..." readOnly style={{ cursor: "default" }} />
              <svg width="20" height="20" {...iconProps}>
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <button className="pr-h-icon-btn" aria-label="Notifications" title="Notifications">
              <svg width="20" height="20" {...iconProps}>
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="pr-h-dot" />
            </button>
            <button className="pr-h-icon-btn" aria-label="Help" title="Help">
              <svg width="20" height="20" {...iconProps}>
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </button>
            <div className="pr-h-avatar" title={`${user?.firstName || "Ali"} ${user?.lastName || "Ahmed Khan"}`}>
              {user?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt="User avatar" />
              ) : (
                `${(user?.firstName || "Ali")[0]}${(user?.lastName || "Ahmed Khan")[0]}`
              )}
            </div>
          </div>
        </header>

        <div className="pr-wrap">
          {/* Page Action Bar */}
          <div className="pr-actionbar">
            <Link href={`/dashboard/properties`} className="pr-edit-btn">
              <svg width="18" height="18" {...iconProps}>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit Property
            </Link>
            <button className="pr-overflow-btn" aria-label="More options" title="More options">
              <svg width="20" height="20" {...iconProps}>
                <circle cx="12" cy="12" r="1" />
                <circle cx="12" cy="5" r="1" />
                <circle cx="12" cy="19" r="1" />
              </svg>
            </button>
          </div>

          {/* Hero Grid */}
          <div className="pr-grid">
            {/* Gallery */}
            <div className="pr-gallery">
              <div className="pr-gallery-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={images[imgIdx]} alt={property.title} />
                <span className={`pr-badge ${isSale ? "pr-badge-sale" : ""}`}>
                  {badgeText}
                </span>

                {images.length > 1 && (
                  <>
                    <button className="pr-arrow pr-arrow-left" onClick={prevImg} aria-label="Previous image">
                      <svg width="20" height="20" {...iconProps}><polyline points="15 18 9 12 15 6" /></svg>
                    </button>
                    <button className="pr-arrow pr-arrow-right" onClick={nextImg} aria-label="Next image">
                      <svg width="20" height="20" {...iconProps}><polyline points="9 18 15 12 9 6" /></svg>
                    </button>
                  </>
                )}

                <span className="pr-counter">
                  {imgIdx + 1} / {images.length}
                </span>

                {images.length > 1 && (
                  <div className="pr-thumb-strip">
                    {images.slice(0, 5).map((src, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={src}
                        alt={`Thumbnail ${i + 1}`}
                        className={`pr-thumb ${i === imgIdx ? "pr-thumb-active" : ""}`}
                        onClick={() => setImgIdx(i)}
                      />
                    ))}
                    {images.length > 5 && (
                      <span className="pr-thumb-more">+{images.length - 5}</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Property Summary */}
            <aside className="pr-summary">
              <h1 className="pr-title">{property.title}</h1>

              <button className="pr-id" onClick={copyId} title="Copy property ID">
                <svg width="16" height="16" {...iconProps}>
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                PROP-{String(id).padStart(4, "0")} {copied ? "· Copied" : ""}
              </button>

              <div className="pr-addr-row">
                <svg width="20" height="20" {...iconProps}>
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{property.address}</span>
              </div>

              <hr className="pr-divider" />

              <div>
                <div className="pr-rent-label">{isSale ? "Sale price" : "Monthly rent"}</div>
                <div className="pr-rent-metric">
                  <span className="pr-rent-value">
                    {property.monthlyRent ? `${property.monthlyRent.toLocaleString()} PKR` : "—"}
                  </span>
                  {!isSale && <span className="pr-rent-suffix">/ month</span>}
                </div>
              </div>

              <div className="pr-btn-row">
                <button className="pr-btn-solid">
                  {leased ? (
                    <svg width="16" height="16" {...iconProps}>
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" {...iconProps}>
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" />
                    </svg>
                  )}
                  {primaryLabel}
                </button>
                <button className="pr-btn-outline" onClick={share}>
                  <svg width="20" height="20" {...iconProps}>
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <polyline points="16 6 12 2 8 6" />
                    <line x1="12" y1="2" x2="12" y2="15" />
                  </svg>
                  Share listing
                </button>
              </div>

              <div className="pr-avail">
                <div className="pr-avail-row">
                  <span className="pr-avail-dot" style={{ background: statusMeta.dot }} />
                  {statusMeta.text}
                </div>
                <div className="pr-avail-sub">{statusMeta.sub}</div>
              </div>
            </aside>

            {/* About */}
            <section className="pr-card pr-card-pad pr-about">
              <h2 className="pr-h2">About this property</h2>
              <p className={`pr-desc ${expanded ? "" : "pr-clamp"}`}>{description}</p>
              {description.length > 150 && (
                <button className="pr-readmore" onClick={() => setExpanded((v) => !v)}>
                  {expanded ? "Read less" : "Read more"}
                  <svg width="16" height="16" {...iconProps} style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.15s ease" }}>
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              )}

              <div className="pr-metric-grid">
                {metrics.map((m) => (
                  <div className="pr-metric" key={m.label}>
                    {m.icon}
                    <span className="pr-metric-value">{m.value}</span>
                    <span className="pr-metric-label">{m.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Property Activity */}
            <section className="pr-card pr-card-pad pr-activity">
              <h2 className="pr-h2">Property activity</h2>
              <div style={{ marginTop: "12px" }}>
                {activityRows.map((row) => (
                  <div className="pr-activity-row" key={row.title}>
                    <div className="pr-act-icon" style={{ background: row.bg, color: row.color }}>
                      {row.icon}
                    </div>
                    <div>
                      <div className="pr-act-title">{row.title}</div>
                      <div className="pr-act-sub">{row.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Location */}
            <section className="pr-card pr-card-pad pr-location">
              <h2 className="pr-h2">Location</h2>
              <div className="pr-loc-row">
                <div className="pr-map">
                  <span className="pr-map-pin">
                    <svg width="32" height="32" {...iconProps} fill="#1463E8">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" fill="#FFFFFF" stroke="#1463E8" />
                    </svg>
                  </span>
                </div>
                <div className="pr-loc-addr">
                  <svg width="20" height="20" {...iconProps}>
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <p>{property.address}</p>
                </div>
              </div>
            </section>

            {/* Amenities */}
            <section className="pr-card pr-card-pad pr-amenities">
              <h2 className="pr-h2">Amenities</h2>
              <div className="pr-amen-grid">
                {amenities.slice(0, 6).map((a) => {
                  const Icon = amenityIcon(a);
                  return (
                    <div className="pr-amen-chip" key={a}>
                      <Icon />
                      <span className="pr-amen-label">{a}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function amenityIcon(a: string): React.FC<{ width?: number; height?: number }> {
  const map: Record<string, string> = {
    "Car parking": "M5 16l1.5-4.5A2 2 0 0 1 8.4 10h7.2a2 2 0 0 1 1.9 1.5L19 16M5 16v3m14-3v3M7 16h10",
    "Backup power": "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
    CCTV: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 4v16M4 12h16M2.5 10l3 .5 13 3M2.5 14l3-.5 13-3",
    "Servant quarter": "M3 21V9.5L12 3l9 6.5V21M7 21v-8h10v8",
    Garden: "M3 21h18M5 21V7m0 0a4 4 0 0 1 6-3.5A4 4 0 0 1 19 7v9M5 9h14M12 21v-6",
    "Water supply": "M12 2s6 6 6 10a6 6 0 0 1-12 0c0-4 6-10 6-10z",
    "24/7 Security": "M12 22s8-3 8-10V5l-8-3-8 3v7c0 7 8 10 8 10z",
    "Swimming pool": "M2 12h20M4 12v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M7 8h10m-12 4a6 6 0 0 1 6-6 6 6 0 0 1 6 6",
    Gym: "M6.5 6.5h11M6.5 17.5h11M6.5 12h11",
    WiFi: "M5 12.55a11 11 0 0 1 14.08 0M8.53 15.11a6 6 0 0 1 6.95 0M12 20h.01",
    Elevator: "M4 3h16v18H4zM8 9h8M8 15h8M12 6v3m0 6v3",
    "Pet Friendly": "M20 10c0 4-3.58 8-8 8s-8-4-8-8a5 5 0 0 1 3.5-4.7c.8 2.7 2.5 4 4.5 4s3.7-1.3 4.5-4A5 5 0 0 1 20 10z",
  };
  const path = map[a] || "M12 12h.01";
  return (props) => (
    <svg width={props.width || 20} height={props.height || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

const bedIcon = (
  <svg width="24" height="24" {...iconProps}>
    <path d="M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8" />
    <path d="M3 16h18" />
    <path d="M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3" />
  </svg>
);
const bathIcon = (
  <svg width="24" height="24" {...iconProps}>
    <path d="M4 12h16" />
    <path d="M7 8V6a2 2 0 0 1 4 0v2" />
    <path d="M7 20v-2a4 4 0 0 1 8 0v2" />
    <path d="M19 12v6" />
  </svg>
);
const kitchenIcon = (
  <svg width="24" height="24" {...iconProps}>
    <path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.46.32-.84.73-1.04a4 4 0 0 0-2.13-7.59 5 5 0 0 0-9.2 0 4 4 0 0 0-2.13 7.59c.4.2.73.58.73 1.04V20a1 1 0 0 0 1 1Z" />
    <path d="M6 17h12" />
  </svg>
);
const floorIcon = (
  <svg width="24" height="24" {...iconProps}>
    <path d="m4 6 16-4v18H4z" />
    <line x1="9" y1="6" x2="9" y2="20" />
  </svg>
);
const loungeIcon = (
  <svg width="24" height="24" {...iconProps}>
    <path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" />
    <path d="M2 16v-2a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v2h12v-2a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v2" />
    <path d="M2 17h20" />
  </svg>
);
const securityIcon = (
  <svg width="24" height="24" {...iconProps}>
    <path d="M12 22s8-3 8-10V5l-8-3-8 3v7c0 7 8 10 8 10z" />
  </svg>
);