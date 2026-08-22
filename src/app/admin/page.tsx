"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { invalidateProperties } from "@/lib/useProperties";
import { AMENITY_OPTIONS } from "@/lib/properties";
import dynamic from "next/dynamic";
import { MdNotifications } from "react-icons/md";
const AddressMap = dynamic(() => import("@/components/AddressMap"), { ssr: false });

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
  cnic: string | null;
  address: string | null;
  role: string | null;
  createdAt: string;
  _count?: { properties: number };
  nominee?: {
    name: string | null;
    fatherName: string | null;
    relation: string | null;
    nationality: string | null;
    idCard: string | null;
    contact: string | null;
    email: string | null;
    address: string | null;
  } | null;
  bankAccounts?: {
    bank: string | null;
    branchCode: string | null;
    accountNumber: string | null;
    iban: string | null;
    status: string;
  }[];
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
  serviceCharges: number;
  deposited: number;
  maintenance?: number;
  utilityBills?: number;
  misc?: number;
  bankAccount?: string | null;
  tenantName?: string | null;
  paymentStatus?: string;
  notes?: string | null;
  receiptUrl?: string | null;
  property: { title: string; address: string } | null;
};

type MaintenanceRow = {
  id: number;
  invoice: string;
  month: string;
  description?: string | null;
  workStatus?: string;
  billStatus?: string;
  billAmount: number;
  receiptUrl?: string | null;
  property: { title: string; address: string; owner?: { firstName?: string | null; lastName?: string | null; email: string } | null } | null;
};

type UtilityBillRow = {
  id: number;
  invoice: string;
  month: string;
  type?: string | null;
  amount: number;
  status?: string;
  receiptUrl?: string | null;
  property: { title: string; address: string; owner?: { firstName?: string | null; lastName?: string | null; email: string } | null } | null;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [rentals, setRentals] = useState<RentalRow[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRow[]>([]);
  const [utilityBills, setUtilityBills] = useState<UtilityBillRow[]>([]);
  const [valuationRequests, setValuationRequests] = useState<ValuationRequestRow[]>([]);
  const [showValResponse, setShowValResponse] = useState<ValuationRequestRow | null>(null);
  const [showUserDetail, setShowUserDetail] = useState<UserRow | null>(null);
  const [loading, setLoading] = useState(true);

  const loadValuations = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/valuation-requests", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setValuationRequests(data.requests ?? []);
      }
    } catch {
      /* ignore */
    }
  }, []);
  const [error, setError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddRental, setShowAddRental] = useState(false);
  const [showAddMaintenance, setShowAddMaintenance] = useState(false);
  const [showAddUtility, setShowAddUtility] = useState(false);
  const [filterOwner, setFilterOwner] = useState("");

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

  const load = useCallback(async () => {
    try {
      const [s, u, p, r, m, ub] = await Promise.all([
        fetch("/api/admin/stats", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/properties", { cache: "no-store" }),
        fetch("/api/admin/rentals", { cache: "no-store" }),
        fetch("/api/admin/maintenance", { cache: "no-store" }),
        fetch("/api/admin/utility-bills", { cache: "no-store" }),
      ]);
      if (s.status === 403 || u.status === 403) {
        router.replace("/admin/login");
        return;
      }
      const sd = await s.json();
      const ud = await u.json();
      const pd = await p.json();
      const rd = await r.json();
      const md = await m.json();
      const ubd = await ub.json();
      setStats(sd.stats);
      setUsers(ud.users);
      setProperties(pd.properties);
      setRentals(rd.rentals);
      setMaintenance(md.maintenance);
      setUtilityBills(ubd.utilityBills || []);
    } catch {
      setError("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
    loadValuations();
    loadNotifications();
  }, [load, loadValuations, loadNotifications]);

  useEffect(() => {
    const t = setInterval(() => {
      loadNotifications();
      loadValuations();
    }, 20000);
    return () => clearInterval(t);
  }, [loadNotifications, loadValuations]);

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
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100"
              aria-label="Notifications"
            >
              <MdNotifications size={22} color={orange} />
              {unreadCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white rounded-full"
                  style={{ backgroundColor: "#E53935" }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div
                className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-hidden"
                style={{ maxHeight: "70vh" }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <span className="font-semibold text-gray-800">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => markRead()}
                      className="text-xs font-semibold"
                      style={{ color: blue }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="overflow-y-auto" style={{ maxHeight: "calc(70vh - 48px)" }}>
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-sm text-gray-500 text-center">
                      No notifications yet
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markRead(n.id);
                          setNotifOpen(false);
                          if (n.link) router.push(n.link);
                        }}
                        className="w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 flex gap-3 items-start"
                        style={{ backgroundColor: n.read ? "transparent" : "#F5F9FF" }}
                      >
                        <span
                          className="mt-1 w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: n.read ? "#CBD5E1" : orange }}
                        />
                        <span className="flex-1">
                          <span className="block text-sm font-semibold text-gray-800">
                            {n.title}
                          </span>
                          <span className="block text-xs text-gray-600 mt-0.5">
                            {n.message}
                          </span>
                          <span className="block text-[11px] text-gray-400 mt-1">
                            {new Date(n.createdAt).toLocaleString()}
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="text-sm font-semibold px-4 py-2 rounded text-white"
            style={{ backgroundColor: orange }}
          >
            Log Out
          </button>
        </div>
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
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setShowUserDetail(u)}
                            className="text-xs font-semibold px-3 py-1.5 rounded text-white"
                            style={{ backgroundColor: blue }}
                          >
                            View
                          </button>
                          <DeleteButton
                            onClick={() =>
                              del(`/api/admin/users/${u.id}`, () =>
                                setUsers((prev) => prev.filter((x) => x.id !== u.id))
                              )
                            }
                          />
                        </div>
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

            {showAddRental && (
              <AddRentalModal
                users={users}
                properties={properties}
                onClose={() => setShowAddRental(false)}
                onCreated={(r) => setRentals((prev) => [r, ...prev])}
              />
            )}

            {showAddMaintenance && (
              <AddMaintenanceModal
                users={users}
                properties={properties}
                onClose={() => setShowAddMaintenance(false)}
                onCreated={(rec) => setMaintenance((prev) => [rec, ...prev])}
              />
            )}

            {showAddUtility && (
              <AddUtilityModal
                users={users}
                properties={properties}
                onClose={() => setShowAddUtility(false)}
                onCreated={(rec) => setUtilityBills((prev) => [rec, ...prev])}
              />
            )}

            {/* Rentals */}
            <Section
              title="Rental Transactions"
              action={
                <button
                  onClick={() => setShowAddRental(true)}
                  className="text-xs font-semibold px-3 py-1.5 rounded text-white"
                  style={{ backgroundColor: "var(--propcarers-orange)" }}
                >
                  + Add Rental Transaction
                </button>
              }
            >
              <Table>
                <thead>
                  <tr className="text-left text-xs uppercase text-gray-500">
                    <Th>Invoice</Th>
                    <Th>Property</Th>
                    <Th>Month</Th>
                    <Th>Tenant</Th>
                    <Th>Status</Th>
                    <Th>Total Rent</Th>
                    <Th>Maintenance</Th>
                    <Th>Utility</Th>
                    <Th>Misc</Th>
                    <Th>Service</Th>
                    <Th>Deposited</Th>
                    <Th>Balance</Th>
                    <Th>Notes</Th>
                    <Th>Receipt</Th>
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
                      <Td className="max-w-[140px] truncate">{r.tenantName || "—"}</Td>
                      <Td>
                        <span
                          className="text-xs font-semibold px-2 py-1 rounded-full"
                          style={{
                            backgroundColor:
                              r.paymentStatus === "PAID"
                                ? "#E6F4EA"
                                : r.paymentStatus === "PARTIAL"
                                ? "#FEF3E0"
                                : "#FDECEA",
                            color:
                              r.paymentStatus === "PAID"
                                ? "#1E7A34"
                                : r.paymentStatus === "PARTIAL"
                                ? "#B26A00"
                                : "#C0392B",
                          }}
                        >
                          {r.paymentStatus || "UNPAID"}
                        </span>
                      </Td>
                      <Td>{r.totalRent}</Td>
                      <Td>{r.maintenance ?? 0}</Td>
                      <Td>{r.utilityBills ?? 0}</Td>
                      <Td>{r.misc ?? 0}</Td>
                      <Td>{r.serviceCharges ?? 0}</Td>
                      <Td>{r.deposited}</Td>
                      <Td>{(r.deposited ?? 0) - (r.totalRent ?? 0) - (r.serviceCharges ?? 0)}</Td>
                      <Td className="max-w-[180px] truncate">{r.notes || "—"}</Td>
                      <Td>
                        {r.receiptUrl ? (
                          <a
                            href={r.receiptUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold"
                            style={{ color: "var(--propcarers-blue)" }}
                          >
                            View
                          </a>
                        ) : (
                          "—"
                        )}
                      </Td>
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
                      <td colSpan={12} className="text-center text-gray-400 py-6">
                        No rental transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Section>

            {/* Maintenance */}
            <Section
              title="Maintenance Transactions"
              action={
                <button
                  onClick={() => setShowAddMaintenance(true)}
                  className="text-xs font-semibold px-3 py-1.5 rounded text-white"
                  style={{ backgroundColor: "var(--propcarers-orange)" }}
                >
                  + Add Maintenance Transaction
                </button>
              }
            >
              <Table>
                <thead>
                  <tr className="text-left text-xs uppercase text-gray-500">
                    <Th>Invoice</Th>
                    <Th>Property</Th>
                    <Th>User</Th>
                    <Th>Month</Th>
                    <Th>Description</Th>
                    <Th>Work Status</Th>
                    <Th>Bill Status</Th>
                    <Th>Amount</Th>
                    <Th>Receipt</Th>
                    <Th></Th>
                  </tr>
                </thead>
                <tbody>
                  {maintenance.map((m) => (
                    <tr key={m.id} className="border-t border-gray-100">
                      <Td>{m.invoice}</Td>
                      <Td className="max-w-xs truncate">
                        {m.property ? `${m.property.title}` : "—"}
                      </Td>
                      <Td className="max-w-[160px] truncate">
                        {m.property?.owner
                          ? (() => {
                              const name = `${m.property.owner.firstName || ""} ${m.property.owner.lastName || ""}`.trim();
                              return name ? `${name} (${m.property.owner.email})` : m.property.owner.email;
                            })()
                          : "—"}
                      </Td>
                      <Td>{m.month}</Td>
                      <Td className="max-w-[220px] truncate">{m.description || "—"}</Td>
                      <Td>
                        <span
                          className="text-xs font-semibold px-2 py-1 rounded-full"
                          style={{
                            backgroundColor:
                              m.workStatus === "Completed"
                                ? "#E6F4EA"
                                : m.workStatus === "UnComplete"
                                ? "#FDECEA"
                                : "#FEF3E0",
                            color:
                              m.workStatus === "Completed"
                                ? "#1E7A34"
                                : m.workStatus === "UnComplete"
                                ? "#C0392B"
                                : "#B26A00",
                          }}
                        >
                          {m.workStatus || "InProgress"}
                        </span>
                      </Td>
                      <Td>
                        <span
                          className="text-xs font-semibold px-2 py-1 rounded-full"
                          style={{
                            backgroundColor: m.billStatus === "Paid" ? "#E6F4EA" : "#FDECEA",
                            color: m.billStatus === "Paid" ? "#1E7A34" : "#C0392B",
                          }}
                        >
                          {m.billStatus || "UnPaid"}
                        </span>
                      </Td>
                      <Td>{m.billAmount}</Td>
                      <Td>
                        {m.receiptUrl ? (
                          <a
                            href={m.receiptUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold"
                            style={{ color: "var(--propcarers-blue)" }}
                          >
                            View
                          </a>
                        ) : (
                          "—"
                        )}
                      </Td>
                      <Td>
                        <DeleteButton
                          onClick={() =>
                            del(`/api/admin/maintenance/${m.id}`, () =>
                              setMaintenance((prev) => prev.filter((x) => x.id !== m.id))
                            )
                          }
                        />
                      </Td>
                    </tr>
                  ))}
                  {maintenance.length === 0 && (
                    <tr>
                      <td colSpan={10} className="text-center text-gray-400 py-6">
                        No maintenance transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Section>

            {/* Utility Bills */}
            <Section
              title="Utility Bills"
              action={
                <button
                  onClick={() => setShowAddUtility(true)}
                  className="text-xs font-semibold px-3 py-1.5 rounded text-white"
                  style={{ backgroundColor: "var(--propcarers-orange)" }}
                >
                  + Add Utility Bill
                </button>
              }
            >
              <Table>
                <thead>
                  <tr className="text-left text-xs uppercase text-gray-500">
                    <Th>Invoice</Th>
                    <Th>Property</Th>
                    <Th>User</Th>
                    <Th>Month</Th>
                    <Th>Type</Th>
                    <Th>Status</Th>
                    <Th>Amount</Th>
                    <Th>Receipt</Th>
                    <Th></Th>
                  </tr>
                </thead>
                <tbody>
                  {utilityBills.map((b) => (
                    <tr key={b.id} className="border-t border-gray-100">
                      <Td>{b.invoice}</Td>
                      <Td className="max-w-xs truncate">
                        {b.property ? `${b.property.title}` : "—"}
                      </Td>
                      <Td className="max-w-[160px] truncate">
                        {b.property?.owner
                          ? (() => {
                              const name = `${b.property.owner.firstName || ""} ${b.property.owner.lastName || ""}`.trim();
                              return name ? `${name} (${b.property.owner.email})` : b.property.owner.email;
                            })()
                          : "—"}
                      </Td>
                      <Td>{b.month}</Td>
                      <Td>{b.type || "—"}</Td>
                      <Td>
                        <span
                          className="text-xs font-semibold px-2 py-1 rounded-full"
                          style={{
                            backgroundColor: b.status === "Paid" ? "#E6F4EA" : "#FDECEA",
                            color: b.status === "Paid" ? "#1E7A34" : "#C0392B",
                          }}
                        >
                          {b.status || "UnPaid"}
                        </span>
                      </Td>
                      <Td>{b.amount}</Td>
                      <Td>
                        {b.receiptUrl ? (
                          <a
                            href={b.receiptUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold"
                            style={{ color: "var(--propcarers-blue)" }}
                          >
                            View
                          </a>
                        ) : (
                          "—"
                        )}
                      </Td>
                      <Td>
                        <DeleteButton
                          onClick={() =>
                            del(`/api/admin/utility-bills/${b.id}`, () =>
                              setUtilityBills((prev) => prev.filter((x) => x.id !== b.id))
                            )
                          }
                        />
                      </Td>
                    </tr>
                  ))}
                  {utilityBills.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center text-gray-400 py-6">
                        No utility bills found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Section>

            {/* Valuation Requests */}
            <Section
              title="Valuation Requests"
              action={
                <span className="text-xs text-gray-400 font-normal">
                  {valuationRequests.filter((v) => v.status === "PENDING").length} pending
                </span>
              }
            >
              <Table>
                <thead>
                  <tr className="text-left border-b border-gray-200">
                    <Th>ID</Th>
                    <Th>Property</Th>
                    <Th>Requester</Th>
                    <Th>Phone</Th>
                    <Th>Preferred Date</Th>
                    <Th>Status</Th>
                    <Th>Valuation</Th>
                    <Th>Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {valuationRequests.map((v) => (
                    <tr key={v.id} className="border-b border-gray-100">
                      <Td>#{v.id}</Td>
                      <Td>{v.propertyTitle || "—"}</Td>
                      <Td>
                        <div className="font-medium text-gray-800">{v.name}</div>
                        <div className="text-xs text-gray-500">{v.email}</div>
                      </Td>
                      <Td>{v.phone || "—"}</Td>
                      <Td>{v.preferredDate || "—"}</Td>
                      <Td>
                        <span
                          className="px-2 py-0.5 rounded text-xs font-semibold"
                          style={{
                            backgroundColor:
                              v.status === "PENDING" ? "#FEF3C7" : "#DCFCE7",
                            color: v.status === "PENDING" ? "#B45309" : "#15803D",
                          }}
                        >
                          {v.status}
                        </span>
                      </Td>
                      <Td>
                        {v.valuationAmount != null ? (
                          <div>
                            <div className="font-medium text-gray-800">
                              {v.valuationAmount.toLocaleString()} PKR
                            </div>
                            {v.valuationNotes && (
                              <div className="text-xs text-gray-500 max-w-[200px] truncate">
                                {v.valuationNotes}
                              </div>
                            )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </Td>
                      <Td>
                        <button
                          onClick={() => setShowValResponse(v)}
                          className="text-sm font-semibold px-3 py-1.5 rounded text-white"
                          style={{ backgroundColor: orange }}
                        >
                          {v.valuationAmount != null ? "Edit" : "Send Valuation"}
                        </button>
                      </Td>
                    </tr>
                  ))}
                  {valuationRequests.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center text-gray-400 py-6">
                        No valuation requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Section>

            {showValResponse && (
              <SendValuationModal
                request={showValResponse}
                onClose={() => setShowValResponse(null)}
                onSaved={() => loadValuations()}
              />
            )}
            {showUserDetail && (
              <UserDetailModal user={showUserDetail} onClose={() => setShowUserDetail(null)} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

function AddMaintenanceModal({
  users,
  properties,
  onClose,
  onCreated,
}: {
  users: UserRow[];
  properties: PropertyRow[];
  onClose: () => void;
  onCreated: (r: MaintenanceRow) => void;
}) {
  const [ownerId, setOwnerId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [invoice, setInvoice] = useState("");
  const [month, setMonth] = useState("");
  const [description, setDescription] = useState("");
  const [workStatus, setWorkStatus] = useState("InProgress");
  const [billStatus, setBillStatus] = useState("UnPaid");
  const [billAmount, setBillAmount] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handleReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.urls?.length) {
        setReceiptUrl(data.urls[0]);
      } else {
        setErr(data.error || "Receipt upload failed");
      }
    } catch {
      setErr("Receipt upload failed — network error");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!propertyId) {
      setErr("Please select a property");
      return;
    }
    if (!invoice.trim() || !month.trim()) {
      setErr("Invoice and month are required");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: Number(propertyId),
          invoice: invoice.trim(),
          month: month.trim(),
          description: description.trim() || null,
          workStatus,
          billStatus,
          billAmount: Number(billAmount) || 0,
          receiptUrl: receiptUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to create maintenance transaction");
        return;
      }
      onCreated(data.maintenance);
      setInvoice("");
      setMonth("");
      setDescription("");
      setWorkStatus("InProgress");
      setBillStatus("UnPaid");
      setBillAmount("");
      setReceiptUrl("");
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
          <h3 className="text-lg font-semibold text-gray-800">Add Maintenance Transaction</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        {err && <p className="text-sm text-red-600 mb-3">{err}</p>}

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className={labelCls}>User / Owner *</label>
            <select
              className={inputCls}
              value={ownerId}
              onChange={(e) => {
                setOwnerId(e.target.value);
                setPropertyId("");
              }}
            >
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
          <div>
            <label className={labelCls}>Property *</label>
            <select
              className={inputCls}
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              disabled={!ownerId}
            >
              <option value="">
                {ownerId ? "Select a property…" : "Select a user first"}
              </option>
              {properties
                .filter((p) => p.ownerId === ownerId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} {p.address ? `— ${p.address}` : ""}
                  </option>
                ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Invoice *</label>
              <input className={inputCls} value={invoice} onChange={(e) => setInvoice(e.target.value)} placeholder="e.g. MNT-001" />
            </div>
            <div>
              <label className={labelCls}>Month *</label>
              <input className={inputCls} value={month} onChange={(e) => setMonth(e.target.value)} placeholder="e.g. 2026-08" />
            </div>
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea
              className={inputCls}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What work was done?"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Work Status</label>
              <select className={inputCls} value={workStatus} onChange={(e) => setWorkStatus(e.target.value)}>
                <option value="InProgress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="UnComplete">UnComplete</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Bill Status</label>
              <select className={inputCls} value={billStatus} onChange={(e) => setBillStatus(e.target.value)}>
                <option value="UnPaid">UnPaid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Bill Amount</label>
            <input className={inputCls} type="number" min={0} value={billAmount} onChange={(e) => setBillAmount(e.target.value)} placeholder="0" />
          </div>
          <div>
            <label className={labelCls}>Bill / Receipt Image</label>
            <input type="file" accept="image/*" onChange={handleReceipt} disabled={uploading} className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700" />
            {uploading && <p className="text-xs text-gray-500 mt-1">Uploading…</p>}
            {receiptUrl && (
              <div className="mt-2 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={receiptUrl} alt="Receipt preview" className="h-16 w-16 object-cover rounded border" />
                <a href={receiptUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold" style={{ color: "var(--propcarers-blue)" }}>
                  View / Replace
                </a>
                <button
                  type="button"
                  onClick={() => setReceiptUrl("")}
                  className="text-xs font-semibold text-red-600"
                >
                  Remove
                </button>
              </div>
            )}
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
              {busy ? "Saving…" : "Create Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddUtilityModal({
  users,
  properties,
  onClose,
  onCreated,
}: {
  users: UserRow[];
  properties: PropertyRow[];
  onClose: () => void;
  onCreated: (r: UtilityBillRow) => void;
}) {
  const [ownerId, setOwnerId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [invoice, setInvoice] = useState("");
  const [month, setMonth] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("UnPaid");
  const [amount, setAmount] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handleReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.urls?.length) {
        setReceiptUrl(data.urls[0]);
      } else {
        setErr(data.error || "Receipt upload failed");
      }
    } catch {
      setErr("Receipt upload failed — network error");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!propertyId) {
      setErr("Please select a property");
      return;
    }
    if (!invoice.trim() || !month.trim()) {
      setErr("Invoice and month are required");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/utility-bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: Number(propertyId),
          invoice: invoice.trim(),
          month: month.trim(),
          type: type.trim() || null,
          amount: Number(amount) || 0,
          status,
          receiptUrl: receiptUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to create utility bill");
        return;
      }
      onCreated(data.utilityBill);
      setInvoice("");
      setMonth("");
      setType("");
      setStatus("UnPaid");
      setAmount("");
      setReceiptUrl("");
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
          <h3 className="text-lg font-semibold text-gray-800">Add Utility Bill</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        {err && <p className="text-sm text-red-600 mb-3">{err}</p>}

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className={labelCls}>User / Owner *</label>
            <select className={inputCls} value={ownerId} onChange={(e) => { setOwnerId(e.target.value); setPropertyId(""); }}>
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
          <div>
            <label className={labelCls}>Property *</label>
            <select className={inputCls} value={propertyId} onChange={(e) => setPropertyId(e.target.value)} disabled={!ownerId}>
              <option value="">
                {ownerId ? "Select a property…" : "Select a user first"}
              </option>
              {properties
                .filter((p) => p.ownerId === ownerId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} {p.address ? `— ${p.address}` : ""}
                  </option>
                ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Invoice *</label>
              <input className={inputCls} value={invoice} onChange={(e) => setInvoice(e.target.value)} placeholder="e.g. UTL-001" />
            </div>
            <div>
              <label className={labelCls}>Month *</label>
              <input className={inputCls} value={month} onChange={(e) => setMonth(e.target.value)} placeholder="e.g. 2026-08" />
            </div>
          </div>
          <div>
            <label className={labelCls}>Type</label>
            <input className={inputCls} value={type} onChange={(e) => setType(e.target.value)} placeholder="e.g. Electricity / Water / Gas" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Bill Status</label>
              <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="UnPaid">UnPaid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Amount</label>
              <input className={inputCls} type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
            </div>
          </div>
          <div>
            <label className={labelCls}>Bill / Receipt Image</label>
            <input type="file" accept="image/*" onChange={handleReceipt} disabled={uploading} className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700" />
            {uploading && <p className="text-xs text-gray-500 mt-1">Uploading…</p>}
            {receiptUrl && (
              <div className="mt-2 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={receiptUrl} alt="Receipt preview" className="h-16 w-16 object-cover rounded border" />
                <a href={receiptUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold" style={{ color: "var(--propcarers-blue)" }}>
                  View / Replace
                </a>
                <button type="button" onClick={() => setReceiptUrl("")} className="text-xs font-semibold text-red-600">
                  Remove
                </button>
              </div>
            )}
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
              {busy ? "Saving…" : "Create Bill"}
            </button>
          </div>
        </form>
      </div>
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

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "#444",
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #e0e0e0",
  borderRadius: 8,
  fontSize: 13,
  fontFamily: "var(--font-josefin-sans), sans-serif",
  color: "#333",
  outline: "none",
  boxSizing: "border-box",
  background: "#fafafa",
};

function UserDetailModal({ user, onClose }: { user: UserRow; onClose: () => void }) {
  const row = (label: string, value: string | null | undefined) => (
    <div className="flex justify-between gap-4 py-1.5 border-b border-gray-100">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className="text-gray-800 text-sm font-medium text-right">{value || "—"}</span>
    </div>
  );

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#fff",
          borderRadius: 16,
          padding: 28,
          width: "100%",
          maxWidth: 560,
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          position: "relative",
          fontFamily: "var(--font-josefin-sans), sans-serif",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 4,
            color: "#444",
            lineHeight: 0,
          }}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="#444" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
        </button>

        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          {(user.firstName || "") + " " + (user.lastName || "") || user.username}
        </h3>

        <div className="mb-2">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-1">Account</h4>
          {row("Email", user.email)}
          {row("Username", user.username)}
          {row("Contact", user.contact)}
          {row("CNIC", user.cnic)}
          {row("Address", user.address)}
          {row("Role", user.role)}
          {row("Joined", new Date(user.createdAt).toLocaleDateString())}
        </div>

        <div className="my-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-1">Nominee Details</h4>
          {user.nominee ? (
            <>
              {row("Name", user.nominee.name)}
              {row("Father's Name", user.nominee.fatherName)}
              {row("Relation", user.nominee.relation)}
              {row("Nationality", user.nominee.nationality)}
              {row("ID Card", user.nominee.idCard)}
              {row("Contact", user.nominee.contact)}
              {row("Email", user.nominee.email)}
              {row("Address", user.nominee.address)}
            </>
          ) : (
            <p className="text-gray-400 text-sm">No nominee details provided.</p>
          )}
        </div>

        <div className="my-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-1">Bank Accounts</h4>
          {user.bankAccounts && user.bankAccounts.length > 0 ? (
            user.bankAccounts.map((b, i) => (
              <div key={i} className="mb-3 last:mb-0">
                <div className="text-xs font-semibold text-gray-600 mb-0.5">
                  {b.bank || `Account ${i + 1}`}
                  <span className={`ml-2 px-2 py-0.5 rounded text-[10px] ${b.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {b.status || "Active"}
                  </span>
                </div>
                {row("Branch Code", b.branchCode)}
                {row("Account Number", b.accountNumber)}
                {row("IBAN", b.iban)}
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-sm">No bank accounts added yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function SendValuationModal({
  request,
  onClose,
  onSaved,
}: {
  request: ValuationRequestRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [amount, setAmount] = useState(request.valuationAmount != null ? String(request.valuationAmount) : "");
  const [notes, setNotes] = useState(request.valuationNotes || "");
  const [status, setStatus] = useState(request.status || "COMPLETED");
  const [pdfUrl, setPdfUrl] = useState(request.valuationPdfUrl || "");
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handlePdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingPdf(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload-pdf", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setPdfUrl(data.url);
      } else {
        setErr(data.error || "PDF upload failed");
      }
    } catch {
      setErr("PDF upload failed — network error");
    } finally {
      setUploadingPdf(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/valuation-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: request.id,
          valuationAmount: amount,
          valuationNotes: notes,
          valuationPdfUrl: pdfUrl || null,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to send valuation");
      } else {
        onSaved();
        onClose();
      }
    } catch {
      setErr("Network error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      onClick={() => !busy && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#fff",
          borderRadius: 16,
          padding: 32,
          width: "100%",
          maxWidth: 500,
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          position: "relative",
          fontFamily: "var(--font-josefin-sans), sans-serif",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 4,
            color: "#444",
            lineHeight: 0,
          }}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="#444" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
        </button>

        <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 700, color: "#1B4587" }}>
          Send Valuation
        </h2>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: "#797979" }}>
          For {request.name} — {request.propertyTitle || "Property"}
        </p>

        <form style={{ display: "flex", flexDirection: "column", gap: 14 }} onSubmit={submit}>
          <div>
            <label style={labelStyle}>Estimated Value (PKR)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 25000000"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Notes / Remarks</label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Share details about the valuation…"
              style={{ ...inputStyle, resize: "vertical", minHeight: 90 }}
            />
          </div>
          <div>
            <label style={labelStyle}>Valuation Document (PDF)</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={handlePdf}
              disabled={uploadingPdf}
              style={inputStyle}
            />
            {uploadingPdf && <p style={{ fontSize: 12, color: "#FE7A42", marginTop: 4 }}>Uploading PDF…</p>}
            {pdfUrl && !uploadingPdf && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: 13, fontWeight: 600, color: "#1B4587", textDecoration: "underline", display: "flex", alignItems: "center", gap: 6 }}
                >
                  📄 {pdfUrl.startsWith("data:") ? "valuation.pdf" : pdfUrl.split("/").pop() || "View PDF"}
                </a>
                <button
                  type="button"
                  onClick={() => setPdfUrl("")}
                  style={{ fontSize: 12, fontWeight: 600, color: "#D64545", background: "none", border: "none", cursor: "pointer" }}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={inputStyle}
            >
              <option value="COMPLETED">Completed</option>
              <option value="PENDING">Pending</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          {err && <div style={{ fontSize: 12, color: "#D64545" }}>{err}</div>}
          <button
            type="submit"
            disabled={busy}
            style={{
              marginTop: 6,
              padding: 12,
              backgroundColor: busy ? "#f0a07a" : "#FE7A42",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 600,
              cursor: busy ? "not-allowed" : "pointer",
            }}
          >
            {busy ? "Sending…" : "Send to User"}
          </button>
        </form>
      </div>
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
  const [area, setArea] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [value, setValue] = useState("");
  const [category, setCategory] = useState("Residential");
  const [status, setStatus] = useState("VACANT");
  const [ownerId, setOwnerId] = useState("");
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
            area: area.trim(),
            monthlyRent: Number(monthlyRent) || 0,
            value: Number(value) || 0,
            category,
            status,
            ownerId,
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
          <div>
            <label className={labelCls}>Area</label>
            <input className={inputCls} value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. 10 Marla" />
          </div>
          <AddressMap
            address={address}
            lat={lat}
            lng={lng}
            onLocationChange={(la, ln) => {
              setLat(la);
              setLng(ln);
            }}
            onAddressChange={(a) => setAddress(a)}
          />
          <div>
            <label className={labelCls}>Listing Type</label>
            <select
              className={inputCls}
              value={listingType}
              onChange={(e) => setListingType(e.target.value as "RENT" | "SALE")}
            >
              <option value="RENT">For Rent</option>
              <option value="SALE">For Sale</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>{listingType === "SALE" ? "Price" : "Monthly Rent"}</label>
              <input className={inputCls} type="number" min={0} value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Property Value</label>
              <input className={inputCls} type="number" min={0} value={value} onChange={(e) => setValue(e.target.value)} placeholder="0" />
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
            <label className={labelCls}>Description</label>
            <textarea
              className={inputCls}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the property…"
            />
          </div>
          {/* ── Building Details ── */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Bedrooms</label>
              <input className={inputCls} type="number" min={0} value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Washrooms</label>
              <input className={inputCls} type="number" min={0} value={baths} onChange={(e) => setBaths(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Kitchens</label>
              <input className={inputCls} type="number" min={0} value={kitchens} onChange={(e) => setKitchens(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Floors</label>
              <input className={inputCls} type="number" min={0} value={floors} onChange={(e) => setFloors(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Living Rooms</label>
              <input className={inputCls} type="number" min={0} value={livingRooms} onChange={(e) => setLivingRooms(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Parking (cars)</label>
              <input className={inputCls} type="number" min={0} value={parking} onChange={(e) => setParking(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Guest Rooms</label>
              <input className={inputCls} type="number" min={0} value={guestRooms} onChange={(e) => setGuestRooms(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Max Guests</label>
              <input className={inputCls} type="number" min={0} value={maxGuests} onChange={(e) => setMaxGuests(e.target.value)} placeholder="0" />
            </div>
          </div>

          {/* ── Amenities ── */}
          <div>
            <label className={labelCls}>Amenities</label>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((a) => {
                const active = amenities.includes(a);
                return (
                  <button
                    type="button"
                    key={a}
                    onClick={() => toggleAmenity(a)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full border"
                    style={{
                      borderColor: active ? "#1B4587" : "#d1d5db",
                      background: active ? "#1B4587" : "#fff",
                      color: active ? "#fff" : "#555",
                    }}
                  >
                    {a}
                  </button>
                );
              })}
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

function AddRentalModal({
  users,
  properties,
  onClose,
  onCreated,
}: {
  users: UserRow[];
  properties: PropertyRow[];
  onClose: () => void;
  onCreated: (r: RentalRow) => void;
}) {
  const [ownerId, setOwnerId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [invoice, setInvoice] = useState("");
  const [month, setMonth] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [totalRent, setTotalRent] = useState("");
  const [serviceCharges, setServiceCharges] = useState("");
  const [deposited, setDeposited] = useState("");
  const [maintenance, setMaintenance] = useState("");
  const [utilityBills, setUtilityBills] = useState("");
  const [misc, setMisc] = useState("");
  const [tenantName, setTenantName] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("UNPAID");
  const [notes, setNotes] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handleReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.urls?.length) {
        setReceiptUrl(data.urls[0]);
      } else {
        setErr(data.error || "Receipt upload failed");
      }
    } catch {
      setErr("Receipt upload failed — network error");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!propertyId) {
      setErr("Please select a property");
      return;
    }
    if (!invoice.trim() || !month.trim()) {
      setErr("Invoice and month are required");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: Number(propertyId),
          invoice: invoice.trim(),
          month: month.trim(),
          bankAccount: bankAccount.trim() || null,
          totalRent: Number(totalRent) || 0,
          serviceCharges: Number(serviceCharges) || 0,
          deposited: Number(deposited) || 0,
          maintenance: Number(maintenance) || 0,
          utilityBills: Number(utilityBills) || 0,
          misc: Number(misc) || 0,
          tenantName: tenantName.trim() || null,
          paymentStatus,
          notes: notes.trim() || null,
          receiptUrl: receiptUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to create rental transaction");
        return;
      }
      onCreated(data.rental);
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
          <h3 className="text-lg font-semibold text-gray-800">Add Rental Transaction</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        {err && <p className="text-sm text-red-600 mb-3">{err}</p>}

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className={labelCls}>User / Owner *</label>
            <select
              className={inputCls}
              value={ownerId}
              onChange={(e) => {
                setOwnerId(e.target.value);
                setPropertyId("");
              }}
            >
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
          <div>
            <label className={labelCls}>Property *</label>
            <select
              className={inputCls}
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              disabled={!ownerId}
            >
              <option value="">
                {ownerId ? "Select a property…" : "Select a user first"}
              </option>
              {properties
                .filter((p) => p.ownerId === ownerId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} {p.address ? `— ${p.address}` : ""}
                  </option>
                ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Invoice *</label>
              <input className={inputCls} value={invoice} onChange={(e) => setInvoice(e.target.value)} placeholder="e.g. INV-001" />
            </div>
            <div>
              <label className={labelCls}>Month *</label>
              <input className={inputCls} value={month} onChange={(e) => setMonth(e.target.value)} placeholder="e.g. 2026-08" />
            </div>
          </div>
          <div>
            <label className={labelCls}>Bank Account</label>
            <input className={inputCls} value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} placeholder="e.g. PK36XXXX…" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Total Rent</label>
              <input className={inputCls} type="number" min={0} value={totalRent} onChange={(e) => setTotalRent(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Maintenance</label>
              <input className={inputCls} type="number" min={0} value={maintenance} onChange={(e) => setMaintenance(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Utility Bills</label>
              <input className={inputCls} type="number" min={0} value={utilityBills} onChange={(e) => setUtilityBills(e.target.value)} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Misc</label>
              <input className={inputCls} type="number" min={0} value={misc} onChange={(e) => setMisc(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Service Charges</label>
              <input className={inputCls} type="number" min={0} value={serviceCharges} onChange={(e) => setServiceCharges(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>Deposited</label>
              <input className={inputCls} type="number" min={0} value={deposited} onChange={(e) => setDeposited(e.target.value)} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tenant / Party Name</label>
              <input className={inputCls} value={tenantName} onChange={(e) => setTenantName(e.target.value)} placeholder="e.g. Mr. Khan" />
            </div>
            <div>
              <label className={labelCls}>Payment Status</label>
              <select className={inputCls} value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                <option value="UNPAID">Unpaid</option>
                <option value="PARTIAL">Partially Paid</option>
                <option value="PAID">Paid</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Notes</label>
            <textarea
              className={inputCls}
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Remarks, adjustments, etc."
            />
          </div>
          <div>
            <label className={labelCls}>Receipt (image / PDF)</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleReceipt}
              className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:bg-orange-50 file:text-orange-700 file:cursor-pointer hover:file:bg-orange-100"
            />
            {uploading && <p className="text-xs text-orange-600 mt-1">Uploading…</p>}
            {receiptUrl && (
              <div className="mt-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={receiptUrl} alt="receipt" className="w-24 h-24 object-cover rounded border border-gray-200" />
                <button
                  type="button"
                  onClick={() => setReceiptUrl("")}
                  className="block mt-1 text-xs text-red-600"
                >
                  Remove
                </button>
              </div>
            )}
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
              {busy ? "Saving…" : "Create Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
