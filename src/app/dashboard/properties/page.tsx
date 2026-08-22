"use client";

import { useState, useMemo } from "react";
import Sidebar from "@/components/Sidebar";
import { MdAdd, MdClose } from "react-icons/md";
import { FaHome, FaBuilding, FaCity } from "react-icons/fa";
import { MdApartment, MdLandscape } from "react-icons/md";
import { TbBuildingEstate } from "react-icons/tb";
import { BiLogOut, BiDotsVerticalRounded } from "react-icons/bi";
import Link from "next/link";
import { usePropertiesData, invalidateProperties } from '@/lib/useProperties';
import dynamic from "next/dynamic";
const AddressMap = dynamic(() => import("@/components/AddressMap"), { ssr: false });
import { useAuth } from '@/components/AuthProvider';
import type { PropertyCategory } from "@/lib/properties";
import { AMENITY_OPTIONS } from "@/lib/properties";

const categories: { label: PropertyCategory; icon: React.ElementType }[] = [
  { label: "Residential",    icon: FaHome },
  { label: "Commercial",     icon: FaBuilding },
  { label: "Apartment",      icon: MdApartment },
  { label: "Co-Space",       icon: FaCity },
  { label: "Land",           icon: MdLandscape },
  { label: "All Properties", icon: TbBuildingEstate },
];

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "13px", fontWeight: 600,
  color: "#172033", marginBottom: "6px",
};

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 12px",
  border: "1px solid #E8EDF5", borderRadius: "10px",
  fontSize: "13px", fontFamily: "var(--font-inter), sans-serif",
  color: "#333", outline: "none", boxSizing: "border-box",
  backgroundColor: "#FFFFFF",
};

const chipIconProps = {
  width: 13, height: 13, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
};

function AddPropertyModal({ onClose, onCreated }: { onClose: () => void; onCreated: (category: string) => void }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PropertyCategory>("Residential");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [listingType, setListingType] = useState<"RENT" | "SALE">("RENT");
  const [description, setDescription] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [baths, setBaths] = useState("");
  const [kitchens, setKitchens] = useState("");
  const [floors, setFloors] = useState("");
  const [livingRooms, setLivingRooms] = useState("");
  const [parking, setParking] = useState("");
  const [guestRooms, setGuestRooms] = useState("");
  const [maxGuests, setMaxGuests] = useState("");
  const [amenities, setAmenities] = useState<string[]>([]);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  const toggleAmenity = (a: string) =>
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (res.ok && data.urls?.length) {
          setImages((prev) => [...prev, ...data.urls]);
        } else {
          setErr(data.error || "Upload failed");
        }
      }
    } catch {
      setErr("Upload failed — network error");
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    const u = urlInput.trim();
    if (u) {
      setImages((prev) => [...prev, u]);
      setUrlInput("");
    }
  };

  const removeImage = (idx: number) =>
    setImages((prev) => prev.filter((_, i) => i !== idx));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!title.trim() || !address.trim()) {
      setErr("Title and address are required");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          address: address.trim(),
          area: area.trim(),
          monthlyRent: Number(monthlyRent) || 0,
          category,
          status: "VACANT",
          listingType,
          description: description.trim() || null,
          latitude: lat,
          longitude: lng,
          bedrooms,
          baths,
          kitchens,
          floors,
          livingRooms,
          parking,
          guestRooms,
          maxGuests,
          amenities,
          images,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to add property");
        return;
      }
      onCreated(category);
      onClose();
    } catch {
      setErr("Network error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      backgroundColor: "rgba(23,32,51,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "16px",
    }}>
      <div style={{
        backgroundColor: "#FFFFFF", borderRadius: "16px",
        padding: "32px", width: "100%", maxWidth: "500px",
        maxHeight: "90vh", overflowY: "auto",
        boxShadow: "0 10px 30px rgba(24,44,88,0.12)",
        position: "relative",
        fontFamily: "var(--font-inter), sans-serif",
      }}>
        <button onClick={onClose} style={{
          position: "absolute", top: "16px", right: "16px",
          background: "none", border: "none", cursor: "pointer", padding: "4px",
        }}>
          <MdClose size={22} color="#172033" />
        </button>
        <h2 style={{ margin: "0 0 20px", fontSize: "20px", fontWeight: 700, color: "#172033" }}>
          Add New Property
        </h2>

        {err && <p style={{ color: "#EA5455", fontSize: "13px", marginBottom: "12px" }}>{err}</p>}

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={labelStyle}>Property Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 10 Marla Double Story" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Category *</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as PropertyCategory)} style={inputStyle}>
              {categories.filter(c => c.label !== "All Properties").map(c => (
                <option key={c.label} value={c.label}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Address *</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full property address" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Area</label>
            <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. 10 Marla" style={inputStyle} />
          </div>
          <AddressMap
            address={address}
            lat={lat}
            lng={lng}
            onLocationChange={(la, ln) => { setLat(la); setLng(ln); }}
            onAddressChange={(a) => setAddress(a)}
          />
          <div>
            <label style={labelStyle}>Listing Type</label>
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value as "RENT" | "SALE")}
              style={inputStyle}
            >
              <option value="RENT">For Rent</option>
              <option value="SALE">For Sale</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>{listingType === "SALE" ? "Price (PKR)" : "Monthly Rent (PKR)"}</label>
            <input type="number" min={0} value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} placeholder="e.g. 85000" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the property…" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Building Details</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
              <div>
                <span style={{ fontSize: "11px", color: "#8C96A8" }}>Bedrooms</span>
                <input type="number" min={0} value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} placeholder="0" style={inputStyle} />
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "#8C96A8" }}>Washrooms</span>
                <input type="number" min={0} value={baths} onChange={(e) => setBaths(e.target.value)} placeholder="0" style={inputStyle} />
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "#8C96A8" }}>Kitchens</span>
                <input type="number" min={0} value={kitchens} onChange={(e) => setKitchens(e.target.value)} placeholder="0" style={inputStyle} />
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "#8C96A8" }}>Floors</span>
                <input type="number" min={0} value={floors} onChange={(e) => setFloors(e.target.value)} placeholder="0" style={inputStyle} />
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "#8C96A8" }}>Living Rooms</span>
                <input type="number" min={0} value={livingRooms} onChange={(e) => setLivingRooms(e.target.value)} placeholder="0" style={inputStyle} />
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "#8C96A8" }}>Parking (cars)</span>
                <input type="number" min={0} value={parking} onChange={(e) => setParking(e.target.value)} placeholder="0" style={inputStyle} />
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "#8C96A8" }}>Guest Rooms</span>
                <input type="number" min={0} value={guestRooms} onChange={(e) => setGuestRooms(e.target.value)} placeholder="0" style={inputStyle} />
              </div>
              <div>
                <span style={{ fontSize: "11px", color: "#8C96A8" }}>Max Guests</span>
                <input type="number" min={0} value={maxGuests} onChange={(e) => setMaxGuests(e.target.value)} placeholder="0" style={inputStyle} />
              </div>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Amenities</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {AMENITY_OPTIONS.map((a) => {
                const active = amenities.includes(a);
                return (
                  <button
                    type="button"
                    key={a}
                    onClick={() => toggleAmenity(a)}
                    style={{
                      fontSize: "12px",
                      padding: "6px 12px",
                      borderRadius: "999px",
                      border: `1px solid ${active ? "#1463E8" : "#E8EDF5"}`,
                      background: active ? "#1463E8" : "#fff",
                      color: active ? "#fff" : "#5D687A",
                      cursor: "pointer",
                      fontFamily: "var(--font-inter), sans-serif",
                    }}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={labelStyle}>Images (optional)</label>
            <input type="file" accept="image/*" multiple onChange={handleFiles} style={{ fontSize: "13px" }} />
            <p style={{ fontSize: "11px", color: "#8C96A8", marginTop: "4px" }}>
              Upload from your phone (camera/photos) or computer. JPG, PNG, WEBP or GIF, max 5MB each.
            </p>
            <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
              <input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())}
                placeholder="…or paste an image URL and press Enter"
                style={inputStyle}
              />
              <button type="button" onClick={addUrl} style={{
                flexShrink: 0, fontSize: "13px", fontWeight: 600, padding: "0 12px",
                borderRadius: "8px", border: "1px solid #E8EDF5", color: "#5D687A", cursor: "pointer",
                fontFamily: "var(--font-inter), sans-serif",
              }}>
                Add
              </button>
            </div>
            {images.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginTop: "10px" }}>
                {images.map((src, i) => (
                  <div key={i} style={{ position: "relative" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" style={{ width: "100%", height: "64px", objectFit: "cover", borderRadius: "8px", border: "1px solid #eee" }} />
                    <button type="button" onClick={() => removeImage(i)} style={{
                      position: "absolute", top: "-6px", right: "-6px", width: "20px", height: "20px",
                      borderRadius: "50%", background: "#EA5455", color: "#fff", border: "none",
                      fontSize: "12px", lineHeight: "1", cursor: "pointer",
                    }}>×</button>
                  </div>
                ))}
              </div>
            )}
            {uploading && <p style={{ fontSize: "12px", color: "#FF6A2A", marginTop: "6px" }}>Uploading…</p>}
          </div>
          <button type="submit" disabled={busy} style={{
            marginTop: "6px", padding: "12px",
            backgroundColor: "#FF6A2A", color: "#FFFFFF",
            border: "none", borderRadius: "10px",
            fontSize: "15px", fontWeight: 600,
            cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.6 : 1,
            fontFamily: "var(--font-inter), sans-serif",
          }}>
            {busy ? "Saving…" : "Add Property"}
          </button>
        </form>
      </div>
    </div>
  );
}

const PAGE_SIZE = 4;

export default function Dashboard() {
  const { allProperties } = usePropertiesData();
  const { logout } = useAuth();
  const [activeCategory, setActiveCategory] = useState<PropertyCategory>("Residential");
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const handleCreated = (category: string) => {
    invalidateProperties();
    setActiveCategory(category as PropertyCategory);
    setPage(1);
  };

  const filtered = useMemo(
    () => (activeCategory === "All Properties"
      ? allProperties
      : allProperties.filter((p) => p.category === activeCategory)),
    [activeCategory, allProperties]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const to = Math.min(safePage * PAGE_SIZE, filtered.length);

  const handleCategoryChange = (cat: PropertyCategory) => {
    setActiveCategory(cat);
    setPage(1);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Manrope:wght@700;800&display=swap');

        :root {
          --mp-page: #F7F9FC;
          --mp-surface: #FFFFFF;
          --mp-active-soft: #EEF4FF;
          --mp-primary: #1463E8;
          --mp-primary-dark: #0E53D6;
          --mp-primary-soft: #DCE9FF;
          --mp-accent: #FF6A2A;
          --mp-accent-soft: #FFF0E9;
          --mp-text-1: #172033;
          --mp-text-2: #5D687A;
          --mp-text-3: #8C96A8;
          --mp-border: #E8EDF5;
          --mp-border-strong: #D7DFEC;
          --mp-success: #1CAA6C;
          --mp-danger: #EA5455;
        }

        * { box-sizing: border-box; }

        .mp-root {
          display: flex;
          min-height: 100vh;
          background: var(--mp-page);
          font-family: 'DM Sans', 'Inter', system-ui, sans-serif;
        }

        .mp-main {
          flex: 1;
          min-width: 0;
          padding: 28px 38px 48px;
        }

        .mp-inner {
          max-width: 1680px;
          margin: 0 auto;
        }

        /* ── Header ── */
        .mp-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 24px;
        }

        .mp-crumb {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: var(--mp-text-3);
          margin-bottom: 8px;
        }
        .mp-crumb span:last-child { color: var(--mp-primary); font-weight: 600; }

        .mp-title {
          font-family: 'Manrope', sans-serif;
          font-weight: 700;
          font-size: 26px;
          line-height: 32px;
          letter-spacing: -0.5px;
          color: var(--mp-text-1);
          margin: 0;
        }

        .mp-sub {
          font-size: 14px;
          line-height: 20px;
          color: var(--mp-text-2);
          margin-top: 4px;
        }

        .mp-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

        .mp-add-btn {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          height: 44px;
          padding: 0 16px;
          border: none;
          border-radius: 10px;
          background: var(--mp-accent);
          color: #FFFFFF;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 700;
          line-height: 18px;
          cursor: pointer;
          box-shadow: 0 8px 18px rgba(255, 106, 42, 0.20);
          transition: background 0.15s ease, transform 0.15s ease;
        }
        .mp-add-btn:hover { background: #F25B1A; transform: translateY(-1px); }

        .mp-ghost-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: 1px solid var(--mp-border);
          border-radius: 10px;
          background: var(--mp-surface);
          color: var(--mp-text-3);
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .mp-ghost-btn:hover { color: var(--mp-danger); border-color: #F3C6C6; background: #FEF6F6; }

        /* ── List Surface ── */
        .mp-panel {
          background: var(--mp-surface);
          border: 1px solid var(--mp-border);
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(24, 44, 88, 0.06);
          overflow: hidden;
          min-height: 700px;
          display: flex;
          flex-direction: column;
        }

        .mp-list-head {
          height: 86px;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 1px solid var(--mp-border);
        }

        .mp-list-title { font-size: 16px; font-weight: 700; line-height: 22px; color: var(--mp-text-1); }
        .mp-list-count { font-size: 13px; color: var(--mp-text-3); margin-top: 2px; }

        .mp-search {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 12px;
          border: 1px solid var(--mp-border);
          border-radius: 10px;
          background: var(--mp-surface);
          color: var(--mp-text-3);
          min-width: 220px;
        }
        .mp-search input {
          border: none;
          outline: none;
          flex: 1;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          color: var(--mp-text-1);
          background: transparent;
        }
        .mp-search input::placeholder { color: var(--mp-text-3); }

        /* ── Tabs ── */
        .mp-tabs {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 16px 30px 14px;
          min-height: 78px;
          border-bottom: 1px solid var(--mp-border);
          overflow-x: auto;
          scrollbar-width: none;
        }
        .mp-tabs::-webkit-scrollbar { display: none; }

        .mp-tab {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 42px;
          padding: 0 16px;
          border: 1px solid var(--mp-border);
          border-radius: 10px;
          background: var(--mp-surface);
          color: var(--mp-text-2);
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          transition: all 0.15s ease;
        }
        .mp-tab:hover {
          background: var(--mp-active-soft);
          border-color: #BFD6FF;
          color: var(--mp-primary);
        }
        .mp-tab-active {
          background: var(--mp-primary);
          border-color: var(--mp-primary);
          color: #FFFFFF;
          box-shadow: 0 6px 14px rgba(20, 99, 232, 0.18);
        }
        .mp-tab-active:hover { background: var(--mp-primary); border-color: var(--mp-primary); color: #FFFFFF; }

        /* ── Optional column header ── */
        .mp-col-head {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px 172px 36px;
          gap: 24px;
          align-items: center;
          padding: 0 30px;
          height: 32px;
          border-bottom: 1px solid var(--mp-border);
        }
        .mp-col-head span {
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          font-weight: 700;
          line-height: 14px;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          color: var(--mp-text-3);
        }

        /* ── Property row ── */
        .mp-row {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px 172px 36px;
          grid-template-areas: "summary specs rent overflow";
          gap: 24px;
          align-items: center;
          min-height: 160px;
          padding: 24px 30px;
          border-top: 1px solid var(--mp-border);
        }

        .mp-summary { grid-area: summary; display: flex; align-items: center; gap: 18px; min-width: 0; }

        .mp-thumb {
          position: relative;
          width: 176px;
          height: 116px;
          border-radius: 13px;
          overflow: hidden;
          flex-shrink: 0;
          background: #EEF1F6;
        }
        .mp-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }

        .mp-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.4px;
          padding: 6px 8px;
          border-radius: 7px;
          text-transform: uppercase;
          color: #FFFFFF;
        }
        .mp-badge-rent { background: var(--mp-primary); }
        .mp-badge-sale { background: var(--mp-success); }

        .mp-summary-info { min-width: 0; display: flex; flex-direction: column; gap: 6px; }

        .mp-title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
        .mp-title-row svg { flex-shrink: 0; color: var(--mp-accent); }

        .mp-name {
          font-family: 'Manrope', sans-serif;
          font-weight: 700;
          font-size: 17px;
          line-height: 24px;
          letter-spacing: -0.2px;
          color: var(--mp-text-1);
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mp-addr {
          font-size: 14px;
          line-height: 20px;
          color: var(--mp-text-2);
          margin: 0;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        /* Spec chips */
        .mp-specs { grid-area: specs; display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; min-width: 0; }

        .mp-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 32px;
          padding: 7px 9px;
          border: 1px solid var(--mp-border);
          border-radius: 8px;
          background: var(--mp-surface);
          color: var(--mp-text-2);
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }
        .mp-chip svg { color: var(--mp-primary); flex-shrink: 0; }
        .mp-chip-more { border-color: transparent; background: var(--mp-active-soft); color: var(--mp-primary); }

        /* Rent & action */
        .mp-rent { grid-area: rent; display: flex; flex-direction: column; align-items: flex-end; gap: 0; min-width: 0; }

        .mp-rent-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 600;
          line-height: 16px;
          color: var(--mp-text-3);
        }

        .mp-rent-value {
          font-family: 'Manrope', sans-serif;
          font-weight: 800;
          font-size: 19px;
          line-height: 24px;
          letter-spacing: -0.3px;
          color: var(--mp-accent);
          margin-top: 5px;
          white-space: nowrap;
        }

        .mp-details-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 36px;
          padding: 0 16px;
          margin-top: 13px;
          border: 1.5px solid var(--mp-accent);
          border-radius: 9px;
          background: var(--mp-surface);
          color: var(--mp-accent);
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 700;
          line-height: 18px;
          cursor: pointer;
          text-decoration: none;
          white-space: nowrap;
          transition: all 0.15s ease;
        }
        .mp-details-btn:hover { background: var(--mp-accent-soft); }

        /* Overflow */
        .mp-overflow { grid-area: overflow; display: flex; justify-content: flex-end; align-items: flex-start; }

        .mp-overflow-btn {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: var(--mp-text-3);
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .mp-overflow-btn:hover { background: var(--mp-active-soft); color: var(--mp-primary); }

        /* ── Pagination ── */
        .mp-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-height: 72px;
          padding: 16px 30px;
          border-top: 1px solid var(--mp-border);
          margin-top: auto;
        }

        .mp-pg-copy { font-size: 13px; line-height: 18px; color: var(--mp-text-2); }

        .mp-pg-btns { display: flex; align-items: center; gap: 8px; }

        .mp-pg-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border: 1px solid var(--mp-border);
          border-radius: 8px;
          background: var(--mp-surface);
          color: var(--mp-text-2);
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .mp-pg-btn:hover:not(:disabled) {
          background: var(--mp-active-soft);
          border-color: #BFD6FF;
          color: var(--mp-primary);
        }
        .mp-pg-btn-active {
          background: var(--mp-primary);
          border-color: var(--mp-primary);
          color: #FFFFFF;
        }
        .mp-pg-btn-active:hover { background: var(--mp-primary); border-color: var(--mp-primary); color: #FFFFFF; }
        .mp-pg-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        /* ── Empty state ── */
        .mp-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 300px;
          padding: 48px 24px;
          text-align: center;
        }
        .mp-empty-icon {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          background: var(--mp-active-soft);
          color: var(--mp-primary);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mp-empty h3 { font-size: 16px; font-weight: 700; line-height: 22px; color: var(--mp-text-1); margin: 8px 0 0; }
        .mp-empty p { font-size: 14px; line-height: 20px; color: var(--mp-text-2); max-width: 340px; }

        /* ── Responsive ── */
        @media (max-width: 1279px) {
          .mp-col-head { display: none; }
          .mp-row { grid-template-columns: minmax(0, 1fr) 260px 160px 36px; gap: 20px; }
          .mp-chip:nth-child(n+4) { display: none; }
        }

        @media (max-width: 1023px) {
          .mp-main { padding: 24px 24px 48px; }
          .mp-list-head { height: auto; min-height: 86px; padding: 16px 24px; }
          .mp-search { min-width: 0; width: 200px; }
          .mp-tabs { padding: 12px 24px; }
          .mp-row {
            grid-template-columns: minmax(0, 1fr) 36px;
            grid-template-areas:
              "summary overflow"
              "specs rent";
            gap: 20px;
            min-height: 0;
          }
          .mp-specs { grid-template-areas: auto; }
          .mp-rent { align-items: flex-start; }
          .mp-col-head { display: none; }
        }

        @media (max-width: 767px) {
          .mp-root { padding-bottom: 64px; }
          .mp-main { padding: 20px 16px 48px; }
          .mp-header { flex-direction: column; align-items: stretch; gap: 16px; margin-bottom: 20px; }
          .mp-actions { justify-content: space-between; }
          .mp-add-btn { flex: 1; justify-content: center; }
          .mp-search { display: none; }
          .mp-list-head { min-height: 72px; }
          .mp-panel { border-radius: 16px; }
          .mp-row {
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
            padding: 20px 16px;
            min-height: 0;
          }
          .mp-summary { flex-direction: column; align-items: flex-start; gap: 12px; }
          .mp-thumb { width: 100%; height: 180px; }
          .mp-rent { align-items: stretch; flex-direction: column; gap: 12px; }
          .mp-rent-value { margin-top: 0; }
          .mp-details-btn { width: 100%; }
          .mp-overflow { display: none; }
          .mp-chip:nth-child(n+4) { display: inline-flex; }
          .mp-pagination { flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 16px; }
        }
      `}</style>

      <div className="mp-root">
        <Sidebar firstName="Ali" lastName="Ahmed Khan" />

        <main className="mp-main">
          <div className="mp-inner">
            {/* Header */}
            <div className="mp-header">
              <div>
                <div className="mp-crumb"><span>Dashboard</span><span>/</span><span>My Properties</span></div>
                <h1 className="mp-title">My properties</h1>
                <p className="mp-sub">Manage and track all your owned properties in one place.</p>
              </div>
              <div className="mp-actions">
                <button className="mp-add-btn" onClick={() => setShowModal(true)}>
                  <MdAdd size={16} color="#FFFFFF" />
                  Add New Property
                </button>
                <button className="mp-ghost-btn" onClick={() => logout()} title="Log Out" aria-label="Log Out">
                  <BiLogOut size={18} />
                </button>
              </div>
            </div>

            {/* List surface */}
            <div className="mp-panel">
              <div className="mp-list-head">
                <div>
                  <div className="mp-list-title">Properties</div>
                  <div className="mp-list-count">{filtered.length} total</div>
                </div>
                <div className="mp-search">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input placeholder="Search properties…" readOnly style={{ cursor: "default" }} />
                </div>
              </div>

              {/* Category tabs */}
              <div className="mp-tabs">
                {categories.map(({ label, icon: Icon }) => {
                  const isActive = activeCategory === label;
                  return (
                    <button
                      key={label}
                      className={`mp-tab ${isActive ? "mp-tab-active" : ""}`}
                      onClick={() => handleCategoryChange(label)}
                    >
                      <Icon size={16} color={isActive ? "#FFFFFF" : "#8C96A8"} />
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Optional column header */}
              <div className="mp-col-head">
                <span>Property</span>
                <span>Specifications</span>
                <span style={{ textAlign: "right" }}>Rent / Action</span>
                <span />
              </div>

              {/* Rows */}
              {pageRows.length === 0 ? (
                <div className="mp-empty">
                  <div className="mp-empty-icon">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 10.5 12 3l9 7.5" />
                      <path d="M5 9.5V21h14V9.5" />
                      <path d="M9 21v-6h6v6" />
                    </svg>
                  </div>
                  <h3>No properties yet</h3>
                  <p>There are no properties in this category. Add a new property to get started.</p>
                  <button className="mp-details-btn" onClick={() => setShowModal(true)} style={{ marginTop: "16px" }}>
                    <MdAdd size={15} style={{ marginRight: "6px" }} />
                    Add property
                  </button>
                </div>
              ) : (
                pageRows.map((property) => {
                  const detail = property.detail as any;
                  const specChips: { label: string; icon: React.ReactNode; show: boolean }[] = [
                    { label: `${detail?.bedrooms ?? 0} Beds`, show: !!detail?.bedrooms, icon: (
                      <svg {...chipIconProps}><path d="M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8" /><path d="M3 16h18" /><path d="M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3" /></svg>
                    ) },
                    { label: `${detail?.baths ?? 0} Baths`, show: !!detail?.baths || true, icon: (
                      <svg {...chipIconProps}><path d="M4 12h16" /><path d="M7 8V6a2 2 0 0 1 4 0v2" /><path d="M7 20v-2a4 4 0 0 1 8 0v2" /><path d="M19 12v6" /></svg>
                    ) },
                    { label: `${detail?.kitchens ?? 0} Kitchens`, show: !!detail?.kitchens, icon: (
                      <svg {...chipIconProps}><path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.46.32-.84.73-1.04a4 4 0 0 0-2.13-7.59 5 5 0 0 0-9.2 0 4 4 0 0 0-2.13 7.59c.4.2.73.58.73 1.04V20a1 1 0 0 0 1 1Z" /><path d="M6 17h12" /></svg>
                    ) },
                    { label: `${detail?.livingRooms ?? 0} Lounges`, show: !!detail?.livingRooms, icon: (
                      <svg {...chipIconProps}><path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" /><path d="M2 16v-2a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v2h12v-2a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v2" /><path d="M2 17h20" /></svg>
                    ) },
                    { label: detail?.area || "", show: !!detail?.area, icon: (
                      <svg {...chipIconProps}><path d="M21.3 8.7a2.4 2.4 0 0 1 0 3.4l-9.2 9.2a2.4 2.4 0 0 1-3.4 0L2.7 15.3a2.4 2.4 0 0 1 0-3.4l9.2-9.2a2.4 2.4 0 0 1 3.4 0Z" /><path d="m14.5 12.5 2-2" /><path d="m11.5 9.5 2-2" /></svg>
                    ) },
                  ];
                  const shown = specChips.filter((c) => c.show);
                  const visible = shown.slice(0, 3);
                  const extra = shown.length - 3;
                  const isSale = property.listingType === "SALE";

                  return (
                    <div className="mp-row" key={property.id}>
                      <div className="mp-summary">
                        <div className="mp-thumb">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={property.images?.[0] || property.image || detail?.images?.[0]} alt={property.title} />
                          <span className={`mp-badge ${isSale ? "mp-badge-sale" : "mp-badge-rent"}`}>
                            {isSale ? "For Sale" : "For Rent"}
                          </span>
                        </div>
                        <div className="mp-summary-info">
                          <div className="mp-title-row">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 10.5 12 3l9 7.5" />
                              <path d="M5 9.5V21h14V9.5" />
                            </svg>
                            <h3 className="mp-name">{property.title}</h3>
                          </div>
                          <p className="mp-addr">{property.address}</p>
                        </div>
                      </div>

                      <div className="mp-specs">
                        {visible.map((c) => (
                          <span className="mp-chip" key={c.label}>{c.icon}{c.label}</span>
                        ))}
                        {extra > 0 && <span className="mp-chip mp-chip-more">+{extra}</span>}
                      </div>

                      <div className="mp-rent">
                        <span className="mp-rent-label">{isSale ? "Sale price" : "Monthly rent"}</span>
                        <span className="mp-rent-value">
                          {property.monthlyRent.toLocaleString()} PKR
                        </span>
                        <Link href={`/dashboard/property/${property.id}`} className="mp-details-btn">
                          View all details
                        </Link>
                      </div>

                      <div className="mp-overflow">
                        <button className="mp-overflow-btn" aria-label="More options" title="More options">
                          <BiDotsVerticalRounded size={20} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Pagination */}
              {filtered.length > 0 && (
                <div className="mp-pagination">
                  <div className="mp-pg-copy">
                    Showing {from}–{to} of {filtered.length} properties
                  </div>
                  <div className="mp-pg-btns">
                    <button className="mp-pg-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} aria-label="Previous page">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        className={`mp-pg-btn ${n === safePage ? "mp-pg-btn-active" : ""}`}
                        onClick={() => setPage(n)}
                      >
                        {n}
                      </button>
                    ))}
                    <button className="mp-pg-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} aria-label="Next page">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        {showModal && <AddPropertyModal onClose={() => setShowModal(false)} onCreated={handleCreated} />}
      </div>
    </>
  );
}