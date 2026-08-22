'use client';

import { useEffect, useRef, useState } from 'react';
import { FaCheck } from 'react-icons/fa';

type Property = { id: number; title: string };

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 600,
  color: '#444',
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #e0e0e0',
  borderRadius: 8,
  fontSize: 13,
  fontFamily: 'var(--font-josefin-sans), sans-serif',
  color: '#333',
  outline: 'none',
  boxSizing: 'border-box',
  background: '#fafafa',
};

export default function ValuationRequestModal({
  open,
  onClose,
  properties,
  defaultName = '',
  defaultEmail = '',
}: {
  open: boolean;
  onClose: () => void;
  properties: Property[];
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [form, setForm] = useState({
    propertyId: '',
    name: defaultName,
    email: defaultEmail,
    phone: '',
    preferredDate: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<null | { ok: boolean; error?: string }>(null);

  const prevOpen = useRef(false);
  useEffect(() => {
    if (open && !prevOpen.current) {
      setForm({
        propertyId: properties[0]?.id != null ? String(properties[0].id) : '',
        name: defaultName,
        email: defaultEmail,
        phone: '',
        preferredDate: '',
        message: '',
      });
      setResult(null);
    }
    prevOpen.current = open;
  }, [open, properties, defaultName, defaultEmail]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch('/api/valuation-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: form.propertyId ? Number(form.propertyId) : undefined,
          propertyTitle: form.propertyId
            ? properties.find((p) => String(p.id) === form.propertyId)?.title
            : undefined,
          name: form.name,
          email: form.email,
          phone: form.phone,
          preferredDate: form.preferredDate,
          message: form.message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ ok: false, error: data.error || 'Submission failed' });
      } else {
        setResult({ ok: true });
      }
    } catch {
      setResult({ ok: false, error: 'Network error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={() => !submitting && onClose()}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 16,
        boxSizing: 'border-box',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#fff',
          borderRadius: 16,
          padding: 32,
          width: '100%',
          maxWidth: 500,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          position: 'relative',
          fontFamily: 'var(--font-josefin-sans), sans-serif',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 4,
            color: '#444',
            lineHeight: 0,
          }}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="#444" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
        </button>

        {result?.ok ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, padding: '20px 0' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#E6F6F3', color: '#22A699', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FaCheck size={28} />
            </div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1B4587' }}>Request Submitted</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#797979' }}>
              Our team will contact you to schedule the valuation.
            </p>
            <button
              type="button"
              onClick={onClose}
              style={{ marginTop: 8, padding: '10px 22px', backgroundColor: '#FE7A42', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <h2 style={{ margin: '0 0 20px', fontSize: 20, fontWeight: 700, color: '#1B4587' }}>
              Request for Valuation
            </h2>
            <form style={{ display: 'flex', flexDirection: 'column', gap: 14 }} onSubmit={submit}>
              <div>
                <label style={labelStyle}>Property</label>
                <select
                  value={form.propertyId}
                  onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                  style={inputStyle}
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+92 ..."
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Preferred Date</label>
                <input
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Message</label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Anything we should know..."
                  style={{ ...inputStyle, resize: 'vertical', minHeight: 72, fontFamily: 'var(--font-josefin-sans), sans-serif' }}
                />
              </div>
              {result && !result.ok && (
                <div style={{ fontSize: 12, color: '#D64545' }}>{result.error}</div>
              )}
              <button
                type="submit"
                disabled={submitting}
                style={{
                  marginTop: 6,
                  padding: 12,
                  backgroundColor: submitting ? '#f0a07a' : '#FE7A42',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  fontFamily: 'var(--font-josefin-sans), sans-serif',
                }}
              >
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
