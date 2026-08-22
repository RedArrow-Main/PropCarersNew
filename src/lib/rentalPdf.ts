"use client";

type RentalRow = {
  id?: number;
  invoice?: string;
  month?: string;
  tenantName?: string | null;
  paymentStatus?: string;
  totalRent?: number;
  serviceCharges?: number;
  deposited?: number;
  notes?: string | null;
  receiptUrl?: string | null;
};

export async function downloadRentalsPdf(
  transactions: RentalRow[],
  opts: { title?: string; subtitle?: string; filename?: string } = {}
) {
  const { default: jsPDF } = await import("jspdf");
  const mod: any = await import("jspdf-autotable");
  const autoTable = mod.default || mod;

  const doc = new jsPDF();
  const title = opts.title || "Rental Transactions";
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  if (opts.subtitle) {
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(opts.subtitle, 14, 23);
  }

  autoTable(doc, {
    startY: opts.subtitle ? 28 : 22,
    head: [["Invoice", "Month", "Tenant", "Status", "Total Rent", "Charges", "Deposited", "Notes"]],
    body: transactions.map((t) => [
      t.invoice || "",
      t.month || "",
      t.tenantName || "-",
      t.paymentStatus || "UNPAID",
      Number(t.totalRent || 0).toLocaleString(),
      Number(t.serviceCharges || 0).toLocaleString(),
      Number(t.deposited || 0).toLocaleString(),
      t.notes || "-",
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [35, 86, 166] },
    didDrawPage: (data: any) => {
      doc.setFontSize(8);
      doc.setTextColor(150);
      const page = data.pageNumber as number;
      doc.text(`Page ${page}`, data.settings.margin.left, doc.internal.pageSize.height - 10);
    },
  });

  doc.save((opts.filename || title).replace(/[^\w\-]+/g, "_") + ".pdf");
}

type MaintenanceRow = {
  id?: number;
  invoice?: string;
  month?: string;
  description?: string | null;
  workStatus?: string;
  billStatus?: string;
  billAmount?: number;
};

export async function downloadMaintenancePdf(
  transactions: MaintenanceRow[],
  opts: { title?: string; subtitle?: string; filename?: string } = {}
) {
  const { default: jsPDF } = await import("jspdf");
  const mod: any = await import("jspdf-autotable");
  const autoTable = mod.default || mod;

  const doc = new jsPDF();
  const title = opts.title || "Maintenance Transactions";
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  if (opts.subtitle) {
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(opts.subtitle, 14, 23);
  }

  autoTable(doc, {
    startY: opts.subtitle ? 28 : 22,
    head: [["Invoice", "Month", "Description", "Work Status", "Bill Status", "Bill Amount"]],
    body: transactions.map((t) => [
      t.invoice || "",
      t.month || "",
      t.description || "-",
      t.workStatus || "-",
      t.billStatus || "-",
      Number(t.billAmount || 0).toLocaleString(),
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [35, 86, 166] },
    didDrawPage: (data: any) => {
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`Page ${data.pageNumber as number}`, data.settings.margin.left, doc.internal.pageSize.height - 10);
    },
  });

  doc.save((opts.filename || title).replace(/[^\w\-]+/g, "_") + ".pdf");
}

export async function downloadUtilityPdf(
  transactions: { date?: string; billType?: string; billStatus?: string; billAmount?: number }[],
  opts: { title?: string; subtitle?: string; filename?: string } = {}
) {
  const { default: jsPDF } = await import("jspdf");
  const mod: any = await import("jspdf-autotable");
  const autoTable = mod.default || mod;

  const doc = new jsPDF();
  const title = opts.title || "Utility Bills";
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  if (opts.subtitle) {
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(opts.subtitle, 14, 23);
  }

  autoTable(doc, {
    startY: opts.subtitle ? 28 : 22,
    head: [["Date", "Bill Type", "Bill Status", "Bill Amount"]],
    body: transactions.map((t) => [
      t.date || "-",
      t.billType || "-",
      t.billStatus || "-",
      Number(t.billAmount || 0).toLocaleString(),
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [35, 86, 166] },
    didDrawPage: (data: any) => {
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`Page ${data.pageNumber as number}`, data.settings.margin.left, doc.internal.pageSize.height - 10);
    },
  });

  doc.save((opts.filename || title).replace(/[^\w\-]+/g, "_") + ".pdf");
}
