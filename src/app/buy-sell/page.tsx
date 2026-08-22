'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { MdNotifications, MdLocationOn, MdFavoriteBorder, MdFavorite, MdStorefront, MdHomeWork } from 'react-icons/md';
import { BiLogOut } from 'react-icons/bi';
import Link from 'next/link';

type Property = {
  id: number;
  title: string;
  address: string;
  price: number;
  beds: number;
  baths: number;
  area: string;
  category: string;
  listingType: string;
  image: string;
  features: string[];
};

const CATEGORY_MAP: Record<string, string> = {
  Residential: 'Houses',
  Apartment: 'Apartments',
  Land: 'Plots',
  Commercial: 'Commercial',
  'Co-Space': 'Commercial',
};

function toProperty(p: any): Property {
  const detail = p.detail ?? {};
  return {
    id: p.id,
    title: p.title,
    address: p.address,
    price: Number(p.value) || Number(p.monthlyRent) || 0,
    beds: Number(detail.bedrooms) || 0,
    baths: Number(detail.baths) || 0,
    area: detail.area || '—',
    category: CATEGORY_MAP[p.category] ?? p.category ?? 'Houses',
    listingType: p.listingType ?? 'SALE',
    image: p.image || (Array.isArray(p.images) && p.images[0]) || '',
    features:
      Array.isArray(detail.amenities) && detail.amenities.length
        ? detail.amenities.slice(0, 3)
        : [detail.area || 'Prime Location', p.category || 'Property', 'Ideal Location'],
  };
}

const FILTERS = [
  { key: 'All', label: 'All Properties' },
  { key: 'Houses', label: 'Houses' },
  { key: 'Apartments', label: 'Apartments' },
  { key: 'Plots', label: 'Plots' },
  { key: 'Commercial', label: 'Commercial' },
];

function PropertyCard({ prop }: { prop: Property }) {
  const [fav, setFav] = useState(false);
  return (
    <div className="property-card">
      <div className="property-image">
        {prop.image ? (
          <img src={prop.image} alt={prop.title} />
        ) : (
          <div className="property-image-placeholder">No Image</div>
        )}
        <div className="sale-badge">{prop.listingType === 'SALE' ? 'For Sale' : 'For Rent'}</div>
        <button className="favorite-button" onClick={() => setFav(!fav)} aria-label="Favorite">
          {fav ? <MdFavorite size={16} color="#FF7043" /> : <MdFavoriteBorder size={16} />}
        </button>
        <div className="price-badge">
          {prop.listingType === 'SALE'
            ? `${prop.price.toLocaleString()} Pkr`
            : `${prop.price.toLocaleString()} Pkr/mo`}
        </div>
      </div>

      <div className="property-content">
        <h3 className="property-title">{prop.title}</h3>

        <div className="property-location">
          <MdLocationOn size={13} color="#FF7043" />
          <span>{prop.address}</span>
        </div>

        <div className="property-stats">
          <span className="stat"><strong>{prop.beds}</strong> Beds</span>
          <span className="stat"><strong>{prop.baths}</strong> Baths</span>
          <span className="stat"><strong>{prop.area}</strong></span>
        </div>

        <div className="property-tags">
          {prop.features.map((f) => (
            <span key={f} className="property-tag">{f}</span>
          ))}
        </div>

        <button className="view-details">
          <Link href={`/dashboard/property/${prop.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            View Details
          </Link>
        </button>
      </div>
    </div>
  );
}

export default function BuySellPage() {
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('Newest');
  const [show, setShow] = useState('6');
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/properties', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled) return;
        if (d && Array.isArray(d.allProperties)) {
          setProperties(d.allProperties.map(toProperty));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = [...properties]
    .filter((p) => filter === 'All' || p.category === filter)
    .sort((a, b) => {
      if (sort === 'Price: Low to High') return a.price - b.price;
      if (sort === 'Price: High to Low') return b.price - a.price;
      return b.id - a.id;
    })
    .slice(0, show === 'All' ? properties.length : Number(show));

  return (
    <>
      <style>{`
        /* ── Right Panel ── */
        .bts-app {
          display: flex;
          height: 100vh;
          overflow: hidden;
          background: #F6F7F9;
          font-family: var(--font-josefin-sans), 'Josefin Sans', 'Inter', 'Segoe UI', Arial, sans-serif;
        }
        .right-panel {
          width: calc(100vw - 250px);
          height: 100vh;
          padding: 0 24px 0;
          background: #F6F7F9;
          box-sizing: border-box;
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        /* ── Header ── */
        .page-header {
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #D9D9D9;
          flex-shrink: 0;
        }
        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          color: #6B7280;
          min-width: 0;
          overflow: hidden;
        }
        .breadcrumb-active {
          color: #123F87;
          font-weight: 700;
        }
        .header-actions { display: flex; gap: 10px; }
        .header-icon-btn {
          width: 36px; height: 36px;
          border-radius: 50%;
          border: 1px solid #E3E8EF;
          background: #fff;
          display: flex; align-items: center; justify-content: center;
          color: #123F87;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
          cursor: pointer;
          position: relative;
        }
        .header-badge {
          position: absolute; top: -2px; right: -2px;
          width: 11px; height: 11px; border-radius: 50%;
          background: #FF7043; border: 2px solid #fff;
        }

        /* ── Main Marketplace Container ── */
        .marketplace-container {
          width: 100%;
          max-width: 1400px;
          margin: 16px auto 12px;
          padding: 24px;
          background: #FFFFFF;
          border-radius: 16px;
          box-shadow: 0 4px 18px rgba(0,0,0,0.06);
          box-sizing: border-box;
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        /* ── Marketplace Header ── */
        .marketplace-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
          gap: 16px;
        }
        .marketplace-title-group {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .marketplace-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: #FFF1EB;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #FF7043;
          flex-shrink: 0;
        }
        .marketplace-title {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: #102A43;
        }
        .marketplace-subtitle {
          margin-top: 4px;
          font-size: 13px;
          color: #7B8794;
        }
        .view-all {
          height: 40px;
          padding: 0 18px;
          border: 1px solid #E3E8EF;
          border-radius: 9px;
          background: #FFFFFF;
          color: #FF7043;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(0,0,0,0.04);
          transition: 0.2s ease;
        }
        .view-all:hover {
          background: #FFF1EB;
          border-color: #FF7043;
        }

        /* ── Filter Bar ── */
        .filter-bar {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 0;
          border-top: 1px solid #EEF0F3;
          border-bottom: 1px solid #EEF0F3;
          margin-bottom: 18px;
          flex-shrink: 0;
        }
        .filter-button {
          height: 38px;
          padding: 0 18px;
          border-radius: 9px;
          border: 1px solid #E1E6ED;
          background: #FFFFFF;
          color: #253858;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.18s ease;
          white-space: nowrap;
        }
        .filter-button:hover { border-color: #FF7043; color: #FF7043; }
        .filter-button.active {
          background: #FF7043;
          border-color: #FF7043;
          color: #FFFFFF;
          box-shadow: 0 3px 10px rgba(255,112,67,0.28);
        }
        .filter-spacer { flex: 1; }
        .filter-select {
          height: 38px;
          min-width: 145px;
          padding: 0 12px;
          border: 1px solid #E1E6ED;
          border-radius: 9px;
          background: #FFFFFF;
          color: #253858;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          outline: none;
        }

        /* ── Property Grid ── */
        .property-grid-scroll {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding-right: 4px;
        }
        .property-grid-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .property-grid-scroll::-webkit-scrollbar-thumb {
          background: #D9DEE5;
          border-radius: 4px;
        }
        .property-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          width: 100%;
        }

        .property-card {
          position: relative;
          overflow: hidden;
          background: #FFFFFF;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(0,0,0,0.06);
          transition: 0.2s ease;
          display: flex;
          flex-direction: column;
        }
        .property-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(0,0,0,0.10);
          border-color: #FF7043;
        }

        .property-image {
          position: relative;
          width: 100%;
          height: 145px;
          flex-shrink: 0;
        }
        .property-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .property-image-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #EDF0F4;
          color: #98A2B3;
          font-size: 12px;
          font-weight: 600;
        }
        .sale-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          padding: 6px 10px;
          border-radius: 6px;
          background: #FF4B2B;
          color: #FFFFFF;
          font-size: 11px;
          font-weight: 700;
          z-index: 2;
        }
        .favorite-button {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 0;
          background: #FFFFFF;
          color: #123F87;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.12);
          cursor: pointer;
          z-index: 2;
          transition: transform 0.15s ease;
        }
        .favorite-button:hover { transform: scale(1.1); }
        .price-badge {
          position: absolute;
          right: 18px;
          top: 125px;
          padding: 8px 14px;
          border-radius: 7px;
          background: #FF7043;
          color: #FFFFFF;
          font-size: 13px;
          font-weight: 700;
          font-family: 'Montserrat', sans-serif;
          box-shadow: 0 4px 10px rgba(255,112,67,0.3);
          z-index: 2;
        }

        /* ── Property Content ── */
        .property-content {
          padding: 14px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .property-title {
          margin: 0 0 5px;
          font-size: 14px;
          font-weight: 700;
          color: #102A43;
        }
        .property-location {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-bottom: 12px;
          font-size: 11px;
          color: #6B7280;
        }
        .property-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-bottom: 12px;
        }
        .stat {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          color: #344563;
        }
        .stat strong { color: #102A43; }
        .property-tags {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }
        .property-tag {
          padding: 5px 8px;
          border-radius: 6px;
          background: #F5F7FA;
          font-size: 10px;
          color: #52606D;
        }
        .property-tag::before {
          content: "•";
          color: #FF7043;
          margin-right: 5px;
        }
        .view-details {
          width: 100%;
          height: 34px;
          border: 0;
          border-radius: 6px;
          background: #123F87;
          color: #FFFFFF;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .view-details:hover { background: #0E3067; }

        /* ── Bottom CTA ── */
        .sell-property-cta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 18px;
          padding: 16px 20px;
          border-radius: 12px;
          background: #FFF1EB;
          gap: 16px;
          flex-shrink: 0;
        }
        .cta-content {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .cta-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #FF5F1F;
          flex-shrink: 0;
        }
        .cta-title {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
          color: #102A43;
        }
        .cta-description {
          margin: 3px 0 0;
          font-size: 12px;
          color: #6B7280;
        }
        .list-property-button {
          height: 40px;
          padding: 0 24px;
          border: 0;
          border-radius: 8px;
          background: #FF5F1F;
          color: #FFFFFF;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(255,95,31,0.3);
          transition: 0.2s ease;
        }
        .list-property-button:hover { background: #E84E0F; }

        /* ── Responsive ── */

        /* Large desktop */
        @media (min-width: 1400px) {
          .property-grid { grid-template-columns: repeat(3, 1fr); }
          .property-image { height: 160px; }
        }

        /* Tablet */
        @media (max-width: 1100px) {
          .right-panel { width: calc(100vw - 210px); }
          .property-grid { grid-template-columns: repeat(2, 1fr); }
          .filter-bar { flex-wrap: wrap; }
        }

        /* Mobile */
        @media (max-width: 700px) {
          .right-panel { width: 100%; padding: 0 12px 24px; }
          .marketplace-container { padding: 14px; }
          .property-grid { grid-template-columns: 1fr; }
          .marketplace-header { align-items: flex-start; flex-wrap: wrap; }
          .filter-bar { overflow-x: auto; flex-wrap: nowrap; }
          .filter-button { flex-shrink: 0; }
          .filter-select { display: none; }
          .sort-select { display: none; }
          .sell-property-cta { flex-direction: column; align-items: flex-start; gap: 14px; }
          .list-property-button { width: 100%; }
          .property-image { height: 180px; }
          .price-badge { top: 160px; }
        }
      `}</style>

      <div className="bts-app">
        <Sidebar firstName="Ali" lastName="Ahmed Khan" />

        <div className="right-panel">
          {/* ── Top Header ── */}
          <div className="page-header">
            <div className="breadcrumb">
              <Link href="/dashboard" style={{ color: '#6B7280', textDecoration: 'none' }}>Dashboard</Link>
              <span>&#62;</span>
              <span className="breadcrumb-active">Buy/Sell Property</span>
            </div>
            <div className="header-actions">
              <div className="header-icon-btn">
                <MdNotifications size={18} />
                <div className="header-badge" />
              </div>
              <div className="header-icon-btn">
                <BiLogOut size={18} />
              </div>
            </div>
          </div>

          {/* ── Marketplace Container ── */}
          <div className="marketplace-container">
            {/* Marketplace Header */}
            <div className="marketplace-header">
              <div className="marketplace-title-group">
                <div className="marketplace-icon">
                  <MdStorefront size={22} />
                </div>
                <div>
                  <h2 className="marketplace-title">Recommended Properties For You</h2>
                  <p className="marketplace-subtitle">Explore handpicked properties tailored to your preferences</p>
                </div>
              </div>
              <button className="view-all">View All Properties</button>
            </div>

            {/* Filter Bar */}
            <div className="filter-bar">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  className={`filter-button ${filter === f.key ? 'active' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
              <div className="filter-spacer" />
              <select className="filter-select sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option>Newest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
              <select className="filter-select" value={show} onChange={(e) => setShow(e.target.value)}>
                <option value="6">Show 6</option>
                <option value="9">Show 9</option>
                <option value="All">Show All</option>
              </select>
            </div>

            {/* Property Grid */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#7B8794', fontSize: 13 }}>
                Loading properties…
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#7B8794', fontSize: 13 }}>
                No properties found for this filter.
              </div>
            ) : (
              <div className="property-grid-scroll">
                <div className="property-grid">
                  {filtered.map((prop) => (
                    <PropertyCard key={prop.id} prop={prop} />
                  ))}
                </div>
              </div>
            )}

            {/* Sell Property CTA */}
            <div className="sell-property-cta">
              <div className="cta-content">
                <div className="cta-icon">
                  <MdHomeWork size={22} />
                </div>
                <div>
                  <h4 className="cta-title">Want to sell your property?</h4>
                  <p className="cta-description">List it on PropCarers and reach thousands of verified buyers.</p>
                </div>
              </div>
              <button className="list-property-button">List Your Property</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}