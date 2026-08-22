"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { MdNotifications, MdDownload } from "react-icons/md";
import { BiLogOut } from "react-icons/bi";
import Image from "next/image";
import Link from "next/link";
import { usePropertiesData } from '@/lib/useProperties';
import { downloadRentalsPdf } from '@/lib/rentalPdf';

const ITEMS_PER_PAGE = 5;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const YEARS = [2023, 2024, 2025, 2026];

// Normalize any transaction month string ("May-2023" or "2026-08") to "YYYY-MM" for comparison.
function normMonth(value?: string): string {
  if (!value) return "";
  const parts = value.trim().split("-");
  if (parts.length === 2) {
    if (/^\d{4}$/.test(parts[0])) return `${parts[0]}-${parts[1]}`;
    const mi = MONTHS.indexOf(parts[0]);
    if (mi >= 0 && /^\d{4}$/.test(parts[1])) {
      return `${parts[1]}-${String(mi + 1).padStart(2, "0")}`;
    }
  }
  const d = new Date(value);
  if (!isNaN(d.getTime())) return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return "";
}

export default function RentIncomeReportPage() {
  const params = useParams();
  const { allProperties, rentalTransactions } = usePropertiesData();
  const propertyId = parseInt(params.id as string, 10);
  const property = allProperties.find(p => p.id === propertyId);
  const [currentPage, setCurrentPage] = useState(1);
  const [fromMonth, setFromMonth] = useState("Jan-2023");
  const [toMonth, setToMonth] = useState("Dec-2026");

  const fromKey = normMonth(fromMonth);
  const toKey = normMonth(toMonth);
  const transactions = [...(rentalTransactions[propertyId] || [])]
    .sort((a, b) => (b.id || 0) - (a.id || 0))
    .filter((t) => {
      const k = normMonth(t.month);
      if (!k) return true;
      if (fromKey && k < fromKey) return false;
      if (toKey && k > toKey) return false;
      return true;
    });

  if (!property) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
        <p>Property not found</p>
      </div>
    );
  }

  // Pagination
  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Format property ID
  const propertyIdDisplay = `#DM${String(property.id).padStart(5, "0")}`;

  return (
    <>
      <style>{`
        .report-root {
          display: flex;
          height: 100vh;
          overflow: hidden;
          background-color: #F0F0F0;
          font-family: var(--font-josefin-sans), sans-serif;
        }
        .report-right {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          min-width: 0;
        }
        .report-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 32px 5px;
          background-color: transparent;
          flex-shrink: 0;
          flex-wrap: wrap;
          gap: 10px;
        }
        .report-breadcrumb {
          font-weight: 600;
          font-size: 18px;
          color: #5F5C5C;
          white-space: nowrap;
        }
        .report-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .report-icon-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          cursor: pointer;
          flex-shrink: 0;
          position: relative;
        }
        .report-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background-color: #FE7A42;
          border: 2px solid #F0F0F0;
        }
        .report-divider {
          height: 2px;
          background-color: #B8B4B4;
          flex-shrink: 0;
          margin: 10px 28px;
        }
        .report-card {
          flex: 1;
          margin: 0 40px 40px;
          background-color: #FFFFFF;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 2px 16px rgba(0,0,0,0.06);
          min-height: 0;
        }
        .report-card-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          padding: 24px;
        }
        .report-top-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .report-view-trans {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .report-view-trans-label {
          font-size: 13px;
          color: #666666;
          font-weight: 500;
        }
        .report-prop-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background-color: #E8E8E8;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 600;
          color: #333333;
        }
        .report-select-months {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .report-months-label {
          font-size: 13px;
          color: #666666;
          font-weight: 500;
          white-space: nowrap;
        }
        .report-month-dropdown {
          padding: 6px 10px;
          border: 1px solid #DDDDDD;
          border-radius: 6px;
          font-size: 12px;
          font-family: var(--font-josefin-sans), sans-serif;
          cursor: pointer;
          background-color: #FFFFFF;
          color: #333333;
        }
        .report-heading-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .report-heading {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .report-heading-title {
          font-size: 16px;
          font-weight: 700;
          color: #222222;
        }
        .report-heading-address {
          font-size: 12px;
          color: #888888;
        }
        .report-download-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 14px;
          background: linear-gradient(135deg, #FE7A42 0%, #F28B60 100%);
          color: #FFFFFF;
          border: none;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          font-family: var(--font-josefin-sans), sans-serif;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .report-property-info {
          display: flex;
          gap: 24px;
          margin-bottom: 20px;
          padding: 12px 0;
          border-bottom: 1px solid #F0F0F0;
          font-size: 12px;
        }
        .report-prop-info-item {
          display: flex;
          gap: 6px;
          color: #666666;
        }
        .report-prop-info-label {
          font-weight: 600;
          color: #333333;
        }
        .report-table-wrapper {
          flex: 1;
          overflow-y: auto;
          min-height: 0;
        }
        .report-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
        }
        .report-table th {
          background-color: #1B3F7E;
          color: #FFFFFF;
          font-size: 12px;
          font-weight: 600;
          padding: 10px 12px;
          text-align: left;
          position: sticky;
          top: 0;
        }
        .report-table td {
          padding: 10px 12px;
          border: none;
        }
        .report-table tbody tr:nth-child(odd) {
          background-color: #FFFFFF;
        }
        .report-table tbody tr:nth-child(even) {
          background-color: #F8F9FF;
        }
        .report-table tbody tr:hover {
          background-color: #F0F4FF;
        }
        .report-pdf-icon {
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .report-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 24px;
          border-top: 1px solid #F0F0F0;
          flex-shrink: 0;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 12px;
        }
        .report-footer-left {
          color: #666666;
        }
        .report-pagination {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .report-pagination-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border: 1px solid #DDDDDD;
          border-radius: 6px;
          background-color: #FFFFFF;
          cursor: pointer;
          font-size: 11px;
          font-family: var(--font-josefin-sans), sans-serif;
          transition: background-color 0.15s ease;
        }
        .report-pagination-btn:hover {
          background-color: #F5F5F5;
        }
        .report-pagination-btn.active {
          background-color: #FE7A42;
          color: #FFFFFF;
          border-color: #FE7A42;
        }
        .report-pagination-btn.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* ── Mobile table-to-cards ── */
        .report-table-mobile { display: none; }
        .report-table-desktop { display: block; }

        @media (max-width: 639px) {
          /* Root / layout */
          .report-root        { height: auto; min-height: 100vh; overflow: visible; padding-bottom: 64px; }
          .report-right       { height: auto; overflow: visible; }
          .report-header      { padding: 12px 16px 5px; }
          .report-breadcrumb  { font-size: 14px; }
          .report-divider     { margin: 6px 14px; }
          .report-card        { margin: 0 12px 16px; border-radius: 12px; flex: none; }
          .report-card-content { padding: 14px; }

          /* Top section: stack vertically */
          .report-top-section       { flex-direction: column; align-items: flex-start; gap: 12px; margin-bottom: 16px; }
          .report-select-months     { flex-wrap: wrap; gap: 8px; }
          .report-months-label      { font-size: 12px; }
          .report-month-dropdown    { font-size: 11px; padding: 5px 8px; }

          /* Heading row: stack */
          .report-heading-row   { flex-direction: column; align-items: flex-start; gap: 10px; margin-bottom: 14px; }
          .report-heading-title { font-size: 14px; }
          .report-download-btn  { width: 100%; justify-content: center; }

          /* Property info: stack vertically */
          .report-property-info { flex-direction: column; gap: 6px; padding: 10px 0; }

          /* Table visibility toggle */
          .report-table-desktop { display: none; }
          .report-table-mobile  { display: flex; flex-direction: column; gap: 10px; }

          /* Footer */
          .report-footer        { padding: 10px 14px; flex-direction: column; align-items: flex-start; gap: 8px; }
        }

        @media (min-width: 640px) {
          .report-header { padding: 16px 40px 5px; }
          .report-card { margin: 0 44px 44px; }
          .report-divider { margin: 10px 32px; }
          .report-card-content { padding: 28px; }
        }

        @media (min-width: 1024px) {
          .report-header { padding: 20px 100px 10px; }
          .report-card { margin: 0 120px 20px; }
          .report-divider { margin: 10px 100px; }
          .report-card-content { padding: 32px; }
        }
      `}</style>

      <div className="report-root">
        {/* SIDEBAR */}
        <Sidebar firstName="Ali" lastName="Ahmed Khan" />

        {/* RIGHT SIDE */}
        <div className="report-right">
          {/* ── Header ── */}
          <div className="report-header">
            <div className="report-breadcrumb">
              <Link href="/" style={{ color: "#5F5C5C", textDecoration: "none" }}>Dashboard</Link>
              &nbsp;&gt;&nbsp;
              <Link href="/rentals" style={{ color: "#5F5C5C", textDecoration: "none" }}>Rental</Link>
            </div>

            <div className="report-actions">
              {/* Notification Bell */}
              <div className="report-icon-btn">
                <MdNotifications size={18} color="#FE7A42" />
                <div className="report-badge" />
              </div>
              {/* Log Out */}
              <div className="report-icon-btn">
                <BiLogOut size={18} color="#FE7A42" />
              </div>
            </div>
          </div>

          {/* ── Divider ── */}
          <div className="report-divider" />

          {/* ── Main Card ── */}
          <div className="report-card">
            <div className="report-card-content">
              {/* Top Section: View Transactions + Select Months */}
              <div className="report-top-section">
                <div className="report-view-trans">
                  <span className="report-view-trans-label">View Transactions of</span>
                  <div className="report-prop-pill">
                    <Image src="/line.png" alt="property icon" width={14} height={14} />
                    {property.title}
                  </div>
                </div>

                <div className="report-select-months">
                  <span className="report-months-label">Select Months</span>
                  <select
                    className="report-month-dropdown"
                    value={fromMonth}
                    onChange={(e) => setFromMonth(e.target.value)}
                  >
                    {YEARS.flatMap((year) =>
                      MONTHS.map((month) => (
                        <option key={`from-${year}-${month}`} value={`${month}-${year}`}>
                          {month}-{year}
                        </option>
                      ))
                    )}
                  </select>
                  <span style={{ fontSize: "12px", color: "#999999" }}>to</span>
                  <select
                    className="report-month-dropdown"
                    value={toMonth}
                    onChange={(e) => setToMonth(e.target.value)}
                  >
                    {YEARS.flatMap((year) =>
                      MONTHS.map((month) => (
                        <option key={`to-${year}-${month}`} value={`${month}-${year}`}>
                          {month}-{year}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {/* Heading Row: Title + Address + Download Button */}
              <div className="report-heading-row">
                <div className="report-heading">
                  <div className="report-heading-title">Rent Income Report:</div>
                  <div className="report-heading-address">{property.address}</div>
                </div>
                <button
                  className="report-download-btn"
                  onClick={() =>
                    downloadRentalsPdf(transactions, {
                      title: `Rent Income Report — ${property.title}`,
                      subtitle: property.address,
                      filename: `rent-statement-${propertyId}`,
                    })
                  }
                >
                  <MdDownload size={14} />
                  Download Statement
                </button>
              </div>

              {/* Property Information Row */}
              <div className="report-property-info">
                <div className="report-prop-info-item">
                  <span className="report-prop-info-label">Property ID</span>
                  <span>{propertyIdDisplay}</span>
                </div>
                <div className="report-prop-info-item">
                  <span className="report-prop-info-label">Location</span>
                  <span>{property.address}</span>
                </div>
                <div className="report-prop-info-item">
                  <span className="report-prop-info-label">Registered From</span>
                  <span>{property.detail.startingDate}</span>
                </div>
              </div>

              {/* ── Desktop Table ── */}
              <div className="report-table-wrapper report-table-desktop">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Month</th>
                      <th>Tenant</th>
                      <th>Status</th>
                      <th>Bank Account</th>
                      <th>Total Rent</th>
                      <th>Maintenance</th>
                      <th>Utility Bills</th>
                      <th>Misc</th>
                      <th>Service Charges</th>
                      <th>Deposited</th>
                      <th>Notes</th>
                      <th>Receipt</th>
                      <th style={{ width: "40px", textAlign: "center" }}>PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={14} style={{ textAlign: "center", padding: "40px 12px", color: "#AAAAAA" }}>
                          No transactions found
                        </td>
                      </tr>
                    ) : (
                      paginatedTransactions.map((trans) => (
                        <tr key={trans.invoice}>
                          <td>{trans.invoice}</td>
                          <td>{trans.month}</td>
                          <td>{trans.tenantName || "—"}</td>
                          <td>
                            <span
                              style={{
                                fontSize: "10px",
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: "999px",
                                backgroundColor:
                                  trans.paymentStatus === "PAID"
                                    ? "#E6F4EA"
                                    : trans.paymentStatus === "PARTIAL"
                                    ? "#FEF3E0"
                                    : "#FDECEA",
                                color:
                                  trans.paymentStatus === "PAID"
                                    ? "#1E7A34"
                                    : trans.paymentStatus === "PARTIAL"
                                    ? "#B26A00"
                                    : "#C0392B",
                              }}
                            >
                              {trans.paymentStatus || "UNPAID"}
                            </span>
                          </td>
                          <td>{trans.bankAccount}</td>
                          <td>{trans.totalRent.toLocaleString()}</td>
                          <td>{trans.maintenance?.toLocaleString() ?? "0"}</td>
                          <td>{trans.utilityBills?.toLocaleString() ?? "0"}</td>
                          <td>{trans.misc?.toLocaleString() ?? "0"}</td>
                          <td>{trans.serviceCharges.toLocaleString()}</td>
                          <td>{trans.deposited.toLocaleString()}</td>
                          <td style={{ maxWidth: "160px" }}>{trans.notes || "—"}</td>
                          <td>
                            {trans.receiptUrl ? (
                              <a href={trans.receiptUrl} target="_blank" rel="noreferrer" style={{ color: "#2356A6", fontSize: "12px", fontWeight: 600 }}>
                                View
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <div className="report-pdf-icon">
                              <Image src="/PdfRen.png" alt="PDF" width={14} height={14} style={{ objectFit: "contain" }} />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* ── Mobile Cards (replaces table on small screens) ── */}
              <div className="report-table-mobile">
                {paginatedTransactions.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "32px 0", color: "#AAAAAA", fontSize: "14px" }}>
                    No transactions found
                  </div>
                ) : (
                  paginatedTransactions.map((trans) => (
                    <div key={trans.invoice} style={{
                      backgroundColor: "#F8F9FF",
                      borderRadius: "10px",
                      padding: "12px 14px",
                      border: "1px solid #E8EAF0",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}>
                      {/* Top row: Invoice + PDF icon */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: 700, fontSize: "12px", color: "#1B3F7E" }}>{trans.invoice}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}>
                          <Image src="/PdfRen.png" alt="PDF" width={16} height={16} style={{ objectFit: "contain" }} />
                          <span style={{ fontSize: "10px", color: "#FE7A42", fontWeight: 600 }}>PDF</span>
                        </div>
                      </div>

                      {/* Month + Bank */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "11px", color: "#666" }}>
                          <span style={{ fontWeight: 600, color: "#333" }}>Month: </span>{trans.month}
                        </span>
                        <span style={{ fontSize: "10px", color: "#888", textAlign: "right", maxWidth: "55%" }}>
                          {trans.bankAccount}
                        </span>
                      </div>

                      {/* Tenant + Status */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "11px", color: "#666" }}>
                          <span style={{ fontWeight: 600, color: "#333" }}>Tenant: </span>{trans.tenantName || "—"}
                        </span>
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: "999px",
                            backgroundColor:
                              trans.paymentStatus === "PAID"
                                ? "#E6F4EA"
                                : trans.paymentStatus === "PARTIAL"
                                ? "#FEF3E0"
                                : "#FDECEA",
                            color:
                              trans.paymentStatus === "PAID"
                                ? "#1E7A34"
                                : trans.paymentStatus === "PARTIAL"
                                ? "#B26A00"
                                : "#C0392B",
                          }}
                        >
                          {trans.paymentStatus || "UNPAID"}
                        </span>
                      </div>

                      {trans.notes ? (
                        <div style={{ fontSize: "10px", color: "#666" }}>
                          <span style={{ fontWeight: 600, color: "#333" }}>Notes: </span>{trans.notes}
                        </div>
                      ) : null}
                      {trans.receiptUrl ? (
                        <a href={trans.receiptUrl} target="_blank" rel="noreferrer" style={{ fontSize: "11px", color: "#2356A6", fontWeight: 600 }}>
                          View Receipt
                        </a>
                      ) : null}

                      {/* Divider */}
                      <div style={{ height: "1px", backgroundColor: "#E0E0E0" }} />

                      {/* Amounts row */}
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                          <span style={{ fontSize: "9px", color: "#999", fontWeight: 600, textTransform: "uppercase" }}>Total Rent</span>
                          <span style={{ fontSize: "13px", fontWeight: 700, color: "#222" }}>
                            PKR {trans.totalRent.toLocaleString()}
                          </span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px", alignItems: "center" }}>
                          <span style={{ fontSize: "9px", color: "#999", fontWeight: 600, textTransform: "uppercase" }}>Maintenance</span>
                          <span style={{ fontSize: "12px", fontWeight: 600, color: "#222" }}>PKR {trans.maintenance?.toLocaleString() ?? 0}</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px", alignItems: "flex-end" }}>
                          <span style={{ fontSize: "9px", color: "#999", fontWeight: 600, textTransform: "uppercase" }}>Utility Bills</span>
                          <span style={{ fontSize: "12px", fontWeight: 600, color: "#222" }}>PKR {trans.utilityBills?.toLocaleString() ?? 0}</span>
                        </div>
                      </div>

                      {/* Secondary cost row */}
                      <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "6px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                          <span style={{ fontSize: "9px", color: "#999", fontWeight: 600, textTransform: "uppercase" }}>Misc</span>
                          <span style={{ fontSize: "12px", fontWeight: 600, color: "#B26A00" }}>PKR {trans.misc?.toLocaleString() ?? 0}</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px", alignItems: "center" }}>
                          <span style={{ fontSize: "9px", color: "#999", fontWeight: 600, textTransform: "uppercase" }}>Charges</span>
                          <span style={{ fontSize: "13px", fontWeight: 700, color: "#FE7A42" }}>
                            {trans.serviceCharges.toLocaleString()}
                          </span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px", alignItems: "flex-end" }}>
                          <span style={{ fontSize: "9px", color: "#999", fontWeight: 600, textTransform: "uppercase" }}>Deposited</span>
                          <span style={{ fontSize: "13px", fontWeight: 700, color: "#4CAF50" }}>
                            {trans.deposited.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer: Transaction Count + Pagination */}
            <div className="report-footer">
              <div className="report-footer-left">
                Transaction Displayed: {paginatedTransactions.length}
              </div>

              <div className="report-pagination">
                <button
                  className={`report-pagination-btn ${currentPage === 1 ? "disabled" : ""}`}
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  title="Previous"
                >
                  ‹
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    className={`report-pagination-btn ${currentPage === pageNum ? "active" : ""}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  className={`report-pagination-btn ${currentPage === totalPages ? "disabled" : ""}`}
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  title="Next"
                >
                  ›
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
