"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { invalidateProperties } from "@/lib/useProperties";

type Stats = {
  users: number;
  properties: number;
  rentals: number;
  issues: number;
  agreements: number;
  utilityBills: number;
};

type UserRow = {
  id: string;
  email: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  contact: string | null;
  role: string | null;
  createdAt: string;
  _count?: { properties: number };
};

type PropertyRow = {
  id: number;
  title: string;
  address: string;
  category: string;
  status: string;
  ownerId?: string;
  image?: string | null;
  images?: string[];
  owner: { firstName: string | null; lastName: string | null; email: string; username: string } | null;
};

type RentalRow = {
  id: number;
  invoice: string;
  month: string;
  totalRent: number;
  deposited: number;
  property: { title: string; address: string } | null;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [rentals, setRentals] = useState<RentalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterOwner, setFilterOwner] = useState("");

  const load = useCallback(async () => {
    try {
      const [s, u, p, r] = await Promise.all([
        fetch("/api/admin/stats", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/properties", { cache: "no-store" }),
        fetch("/api/admin/rentals", { cache: "no-store" }),
      ]);
      if (s.status === 403 || u.status === 403) {
        router.replace("/admin/login");
        return;
      }
      const sd = await s.json();
      const ud = await u.json();
      const pd = await p.json();
      const rd = await r.json();
      setStats(sd.stats);
      setUsers(ud.users);
      setProperties(pd.properties);
      setRentals(rd.rentals);
    } catch {
      setError("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/admin/login");
  };

  const del = async (url: string, onOk: () => void) => {
    if (!window.confirm("Are you sure you want to delete this?")) return;
    const res = await fetch(url, { method: "DELETE" });
    if (res.ok) onOk();
    else alert("Delete failed");
  };

  const orange = "var(--propcarers-orange)";
  const blue = "var(--propcarers-blue)";

  const displayedProperties = filterOwner
    ? properties.filter((p) => p.ownerId === filterOwner)
    : properties;

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "var(--font-josefin-sans)" }}>
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 shadow-sm"
        style={{ backgroundColor: "#fff" }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold" style={{ color: blue }}>
            PropCarers
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded text-white font-semibold"
            style={{ backgroundColor: orange }}
          >
            ADMIN
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm font-semibold px-4 py-2 rounded text-white"
          style={{ backgroundColor: orange }}
        >
          Log Out
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {loading && <p className="text-gray-500">Loading…</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              <StatCard label="Users" value={stats?.users ?? 0} color={blue} />
              <StatCard label="Properties" value={stats?.properties ?? 0} color={orange} />
              <StatCard label="Rentals" value={stats?.rentals ?? 0} color={blue} />
              <StatCard label="Issues" value={stats?.issues ?? 0} color={orange} />
            </div>

            {/* Users */}
            <Section title="Users">
              <Table>
                <thead>
                  <tr className="text-left text-xs uppercase text-gray-500">
                    <Th>Name</Th>
                    <Th>Email</Th>
                    <Th>Username</Th>
                    <Th>Role</Th>
                    <Th>Properties</Th>
                    <Th>Joined</Th>
                    <Th></Th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-t border-gray-100">
                      <Td>
                        {(u.firstName || "") + " " + (u.lastName || "")}<br />
                        <span className="text-xs text-gray-400">{u.contact || "—"}</span>
                      </Td>
                      <Td>{u.email}</Td>
                      <Td>{u.username}</Td>
                      <Td>
                        <span
                          className="text-xs px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: u.role === "ADMIN" ? orange : "#EEF2F7",
                            color: u.role === "ADMIN" ? "#fff" : "#555",
                          }}
                        >
                          {u.role || "OWNER"}
                        </span>
                      </Td>
                      <Td>{u._count?.properties ?? 0}</Td>
                      <Td>{new Date(u.createdAt).toLocaleDateString()}</Td>
                      <Td>
                        <DeleteButton
                          onClick={() =>
                            del(`/api/admin/users/${u.id}`, () =>
                              setUsers((prev) => prev.filter((x) => x.id !== u.id))
                            )
                          }
                        />
                      </Td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center text-gray-400 py-6">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Section>

            {/* Properties */}
            <Section
              title="Properties"
              action={
                <div className="flex items-center gap-2">
                  <select
                    value={filterOwner}
                    onChange={(e) => setFilterOwner(e.target.value)}
                    className="text-sm px-3 py-2 rounded border border-gray-300 bg-white text-gray-700"
                  >
                    <option value="">All owners</option>
                    {users.map((u) => {
                      const name = `${u.firstName || ""} ${u.lastName || ""}`.trim();
                      const label = name ? `${name} (${u.email})` : u.email;
                      return (
                        <option key={u.id} value={u.id}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="text-sm font-semibold px-4 py-2 rounded text-white"
                    style={{ backgroundColor: orange }}
                  >
                    + Add Property
                  </button>
                </div>
              }
            >
              <Table>
                <thead>
                  <tr className="text-left text-xs uppercase text-gray-500">
                    <Th>Title</Th>
                    <Th>Image</Th>
                    <Th>Address</Th>
                    <Th>Category</Th>
                    <Th>Status</Th>
                    <Th>Owner</Th>
                    <Th></Th>
                  </tr>
                </thead>
                <tbody>
                  {displayedProperties.map((p) => (
                    <tr key={p.id} className="border-t border-gray-100">
                      <Td>{p.title}</Td>
                      <Td>
                        {p.images && p.images.length > 0 ? (
                          <img
                            src={p.images[0]}
                            alt={p.title}
                            className="w-12 h-12 rounded object-cover"
                          />
                        ) : p.image ? (
                          <img
                            src={p.image}
                            alt={p.title}
                            className="w-12 h-12 rounded object-cover"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </Td>
                      <Td className="max-w-xs truncate">{p.address}</Td>
                      <Td>{p.category}</Td>
                      <Td>{p.status}</Td>
                      <Td>
                        {p.owner
                          ? `${p.owner.firstName || ""} ${p.owner.lastName || ""}`.trim() ||
                            p.owner.username
                          : "—"}
                      </Td>
                      <Td>
                        <DeleteButton
                          onClick={() =>
                            del(`/api/admin/properties/${p.id}`, () => {
                              setProperties((prev) => prev.filter((x) => x.id !== p.id));
                              invalidateProperties();
                            })
                          }
                        />
                      </Td>
                    </tr>
                  ))}
                  {displayedProperties.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center text-gray-400 py-6">
                        No properties found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Section>

            {showAddModal && (
              <AddPropertyModal
                users={users}
                onClose={() => setShowAddModal(false)}
                onCreated={(prop) => {
                  setProperties((prev) => [prop, ...prev]);
                  invalidateProperties();
                }}
              />
            )}

            {/* Rentals */}
            <Section title="Rental Transactions">
              <Table>
                <thead>
                  <tr className="text-left text-xs uppercase text-gray-500">
                    <Th>Invoice</Th>
                    <Th>Property</Th>
                    <Th>Month</Th>
                    <Th>Total Rent</Th>
                    <Th>Deposited</Th>
                    <Th></Th>
                  </tr>
                </thead>
                <tbody>
                  {rentals.map((r) => (
                    <tr key={r.id} className="border-t border-gray-100">
                      <Td>{r.invoice}</Td>
                      <Td className="max-w-xs truncate">
                        {r.property ? `${r.property.title}` : "—"}
                      </Td>
                      <Td>{r.month}</Td>
                      <Td>{r.totalRent}</Td>
                      <Td>{r.deposited}</Td>
                      <Td>
                        <DeleteButton
                          onClick={() =>
                            del(`/api/admin/rentals/${r.id}`, () =>
                              setRentals((prev) => prev.filter((x) => x.id !== r.id))
                            )
                          }
                        />
                      </Td>
                    </tr>
                  ))}
                  {rentals.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center text-gray-400 py-6">
                        No rental transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Section>
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 border-l-4" style={{ borderColor: color }}>
      <div className="text-3xl font-bold" style={{ color }}>
        {value}
      </div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
      <table className="w-full text-sm text-gray-700">{children}</table>
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return <th className="px-4 py-3 font-medium">{children}</th>;
}

function Td({
  children,
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-4 py-3 align-top ${className}`}>{children}</td>;
}

function DeleteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-xs font-semibold px-3 py-1.5 rounded text-white"
      style={{ backgroundColor: "#D32F2F" }}
    >
      Delete
    </button>
  );
}

function AddPropertyModal({
  users,
  onClose,
  onCreated,
}: {
  users: UserRow[];
  onClose: () => void;
  onCreated: (p: PropertyRow) => void;
}) {
  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [category, setCategory] = useState("Residential");
  const [status, setStatus] = useState("VACANT");
  const [ownerId, setOwnerId] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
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
    if (!title.trim() || !address.trim() || !ownerId) {
      setErr("Title, address and owner are required");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          address: address.trim(),
          monthlyRent: Number(monthlyRent) || 0,
          category,
          status,
          ownerId,
          images,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to create property");
        return;
      }
      onCreated(data.property);
    } catch {
      setErr("Network error");
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    "w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-300";
  const labelCls = "block text-xs font-medium text-gray-600 mb-1";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Add Property</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        {err && <p className="text-sm text-red-600 mb-3">{err}</p>}

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className={labelCls}>Title *</label>
            <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Single Family House" />
          </div>
          <div>
            <label className={labelCls}>Address *</label>
            <input className={inputCls} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Monthly Rent</label>
              <input className={inputCls} type="number" min={0} value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Residential</option>
                <option>Commercial</option>
                <option>Apartment</option>
                <option>Co-Space</option>
                <option>Land</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Status</label>
              <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>VACANT</option>
                <option>RENTED</option>
                <option>MAINTENANCE</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Owner *</label>
              <select className={inputCls} value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
                <option value="">Select a user…</option>
                {users.map((u) => {
                  const name = `${u.firstName || ""} ${u.lastName || ""}`.trim();
                  const label = name ? `${name} (${u.email})` : u.email;
                  return (
                    <option key={u.id} value={u.id}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Images (optional)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFiles}
              className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:bg-orange-50 file:text-orange-700 file:cursor-pointer hover:file:bg-orange-100"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Upload from your phone (camera/photos) or computer. JPG, PNG, WEBP or GIF, max 5MB each.
            </p>
            <div className="flex gap-2 mt-2">
              <input
                className={inputCls}
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())}
                placeholder="…or paste an image URL and press Enter"
              />
              <button
                type="button"
                onClick={addUrl}
                className="shrink-0 text-sm font-semibold px-3 rounded border border-gray-300 text-gray-600"
              >
                Add
              </button>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-3">
                {images.map((src, i) => (
                  <div key={i} className="relative group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      className="w-full h-20 object-cover rounded border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white text-xs leading-none flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            {uploading && <p className="text-xs text-orange-600 mt-2">Uploading…</p>}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="text-sm font-semibold px-4 py-2 rounded border border-gray-300 text-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="text-sm font-semibold px-4 py-2 rounded text-white disabled:opacity-60"
              style={{ backgroundColor: "var(--propcarers-orange)" }}
            >
              {busy ? "Saving…" : "Create Property"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
