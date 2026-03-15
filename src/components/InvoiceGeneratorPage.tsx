import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// ─── Google Drive OAuth Client ID ────────────────────────────────────────────
// 1. Go to https://console.cloud.google.com → APIs & Services → Credentials
// 2. Create an OAuth 2.0 Client ID (Web application)
// 3. Add your app's origin to "Authorised JavaScript origins"
// 4. Replace the placeholder below with your Client ID
const GOOGLE_DRIVE_CLIENT_ID = '178563384774-iukth9fboelgfj52oeojdop62o8sfeiu.apps.googleusercontent.com';
// ─────────────────────────────────────────────────────────────────────────────

interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

const DEFAULT_ITEMS: LineItem[] = [
  { id: '1', description: 'Web Development (Frontend)', qty: 40, rate: 85 },
  { id: '2', description: 'UI/UX Design', qty: 20, rate: 75 },
];

const uid = () => Math.random().toString(36).slice(2, 8);

/* ─── Full ISO 4217 currency list ─── */
const ALL_CURRENCIES = [
  { code: 'MMK', name: 'Myanmar Kyat' },
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'HKD', name: 'Hong Kong Dollar' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'SEK', name: 'Swedish Krona' },
  { code: 'KRW', name: 'South Korean Won' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'NOK', name: 'Norwegian Krone' },
  { code: 'MXN', name: 'Mexican Peso' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'RUB', name: 'Russian Ruble' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'BRL', name: 'Brazilian Real' },
  { code: 'DKK', name: 'Danish Krone' },
  { code: 'PLN', name: 'Polish Zloty' },
  { code: 'TWD', name: 'Taiwan Dollar' },
  { code: 'THB', name: 'Thai Baht' },
  { code: 'IDR', name: 'Indonesian Rupiah' },
  { code: 'HUF', name: 'Hungarian Forint' },
  { code: 'CZK', name: 'Czech Koruna' },
  { code: 'ILS', name: 'Israeli Shekel' },
  { code: 'CLP', name: 'Chilean Peso' },
  { code: 'PHP', name: 'Philippine Peso' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'COP', name: 'Colombian Peso' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'MYR', name: 'Malaysian Ringgit' },
  { code: 'RON', name: 'Romanian Leu' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'LKR', name: 'Sri Lankan Rupee' },
  { code: 'BDT', name: 'Bangladeshi Taka' },
  { code: 'PKR', name: 'Pakistani Rupee' },
  { code: 'EGP', name: 'Egyptian Pound' },
  { code: 'NGN', name: 'Nigerian Naira' },
  { code: 'KES', name: 'Kenyan Shilling' },
  { code: 'GHS', name: 'Ghanaian Cedi' },
  { code: 'TZS', name: 'Tanzanian Shilling' },
  { code: 'MAD', name: 'Moroccan Dirham' },
  { code: 'DZD', name: 'Algerian Dinar' },
  { code: 'QAR', name: 'Qatari Riyal' },
  { code: 'KWD', name: 'Kuwaiti Dinar' },
  { code: 'BHD', name: 'Bahraini Dinar' },
  { code: 'OMR', name: 'Omani Rial' },
  { code: 'JOD', name: 'Jordanian Dinar' },
  { code: 'VND', name: 'Vietnamese Dong' },
  { code: 'KHR', name: 'Cambodian Riel' },
  { code: 'LAK', name: 'Lao Kip' },
  { code: 'BND', name: 'Brunei Dollar' },
  { code: 'PGK', name: 'Papua New Guinean Kina' },
  { code: 'FJD', name: 'Fijian Dollar' },
  { code: 'XOF', name: 'West African CFA Franc' },
  { code: 'XAF', name: 'Central African CFA Franc' },
  { code: 'BGN', name: 'Bulgarian Lev' },
  { code: 'IRR', name: 'Iranian Rial' },
  { code: 'IQD', name: 'Iraqi Dinar' },
];

/* ─── Searchable Currency Selector ─── */
const CurrencySelect: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = ALL_CURRENCIES.filter(c =>
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const selected = ALL_CURRENCIES.find(c => c.code === value);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => { setOpen(o => !o); setSearch(''); }}
        style={{
          ...inputStyle,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          cursor: 'pointer', textAlign: 'left',
        }}
      >
        <span style={{ color: '#fff', fontWeight: 600 }}>
          {selected ? `${selected.code} – ${selected.name}` : value}
        </span>
        <i className={`pi pi-chevron-${open ? 'up' : 'down'}`} style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', flexShrink: 0 }} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 999,
          background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '10px', overflow: 'hidden',
          boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
        }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <i className="pi pi-search" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }} />
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search currency..."
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '12px' }}
            />
          </div>
          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {filtered.length === 0 ? (
              <div style={{ padding: '12px', fontSize: '12px', color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>No results</div>
            ) : filtered.map(c => (
              <div
                key={c.code}
                onClick={() => { onChange(c.code); setOpen(false); }}
                style={{
                  padding: '8px 12px', fontSize: '12px', cursor: 'pointer',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: c.code === value ? 'rgba(120,75,160,0.2)' : 'transparent',
                  color: c.code === value ? '#FF3CAC' : 'rgba(255,255,255,0.75)',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => { if (c.code !== value) (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.05)'; }}
                onMouseLeave={e => { if (c.code !== value) (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
              >
                <span style={{ fontWeight: c.code === value ? 700 : 400 }}>{c.name}</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '11px', opacity: 0.7 }}>{c.code}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Sub-components (defined OUTSIDE to avoid remount on every render) ─── */
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  borderRadius: '9px',
  border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)',
  color: '#fff',
  fontSize: '13px',
  outline: 'none',
  transition: 'border-color 0.2s',
};

const Input: React.FC<{ value: string; onChange: (v: string) => void; type?: string; placeholder?: string }> = ({ value, onChange, type = 'text', placeholder }) => (
  <input
    type={type}
    value={value}
    onChange={e => onChange(e.target.value)}
    placeholder={placeholder}
    style={inputStyle}
    onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,60,172,0.4)')}
    onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
  />
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
    <label style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</label>
    {children}
  </div>
);

const Grid2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>{children}</div>
);

const SectionBlock: React.FC<{ title: string; icon: string; color: string; children: React.ReactNode }> = ({ title, icon, color, children }) => (
  <div style={{
    background: 'rgba(255,255,255,0.025)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '14px',
    padding: '16px 18px',
    marginBottom: '14px',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
      <div style={{
        width: '28px', height: '28px', borderRadius: '8px',
        background: `${color}18`, border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <i className={`pi ${icon}`} style={{ fontSize: '12px', color }} />
      </div>
      <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.7)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{title}</span>
    </div>
    {children}
  </div>
);

const TotalRow: React.FC<{ label: string; value: string; color?: string }> = ({ label, value, color }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
    <span style={{ color: 'rgba(255,255,255,0.4)' }}>{label}</span>
    <span style={{ color: color || 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{value}</span>
  </div>
);

/* ─── Logo Upload Widget ─── */
interface LogoUploadProps {
  logoUrl: string;
  onUpload: (b64: string) => void;
  onRemove: () => void;
}
const LogoUpload: React.FC<LogoUploadProps> = ({ logoUrl, onUpload, onRemove }) => {
  const readFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onUpload(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    null
  );
};

/* ─── Invoice Preview ─── */
interface PreviewProps {
  logoUrl: string;
  company: { name: string; email: string; phone: string; address: string; city: string; website: string };
  client: { name: string; email: string; phone: string; address: string; city: string };
  invoiceNo: string; invoiceDate: string; dueDate: string; paymentTerms: string; currency: string;
  items: LineItem[];
  subtotal: number; discountAmt: number; taxAmt: number; total: number;
  taxRate: number; discount: number;
  notes: string;
  fmt: (n: number) => string;
  printRef: React.RefObject<HTMLDivElement>;
  headerRef: React.RefObject<HTMLDivElement>;
}
const InvoicePreview: React.FC<PreviewProps> = ({
  logoUrl, company, client, invoiceNo, invoiceDate, dueDate, paymentTerms, currency,
  items, subtotal, discountAmt, taxAmt, total, taxRate, discount, notes, fmt, printRef, headerRef,
}) => {
  // Single accent pulled from logo palette — deep violet-purple
  const A  = '#784BA0'; // primary accent
  const AL = '#f4eefa'; // accent light bg
  const AB = '#e0d0ef'; // accent border
  const TK = '#1a1225'; // text dark (purple-tinted)
  const TM = '#4a3f5c'; // text medium
  const TL = '#8a7fa0'; // text light
  const BD = '#ede8f4'; // border default

  return (
    <div
      ref={printRef}
      className="inv-root"
      style={{
        background: '#fff',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 24px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(120,75,160,0.18)',
        color: TK,
        minWidth: 0,
      }}
    >
      {/* ── Header ── */}
      <div ref={headerRef} className="inv-header" style={{ padding: '28px 36px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          {logoUrl ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src={logoUrl} alt="logo" style={{ height: '48px', maxWidth: '160px', objectFit: 'contain', display: 'block' }} />
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#111' }}>{company.name}</div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="pi pi-code" style={{ fontSize: '18px', color: '#333' }} />
              </div>
              <span style={{ fontSize: '16px', fontWeight: 800, color: '#111', letterSpacing: '-0.3px' }}>{company.name || 'Your Company'}</span>
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '30px', fontWeight: 900, color: '#111', letterSpacing: '-1px', lineHeight: 1 }}>INVOICE</div>
          <div style={{ fontSize: '13px', color: '#999', fontWeight: 600, marginTop: '4px', letterSpacing: '0.04em' }}>{invoiceNo}</div>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ padding: '28px 36px 32px' }}>

        {/* 3-column info strip */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          {/* From */}
          <div style={{ flex: 1, padding: '14px 16px', background: '#f7f7f7', borderRadius: '10px', border: '1px solid #e2e2e2' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#999', marginBottom: '7px' }}>From</div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111', marginBottom: '4px' }}>{company.name || '—'}</div>
            <div style={{ fontSize: '11px', color: '#555', lineHeight: '1.7' }}>
              {company.address && <>{company.address}<br /></>}
              {company.city && <>{company.city}<br /></>}
              {company.phone && <>{company.phone}<br /></>}
              {company.email && <>{company.email}<br /></>}
              {company.website && <span style={{ color: '#555' }}>{company.website}</span>}
            </div>
          </div>

          {/* Bill To */}
          <div style={{ flex: 1, padding: '14px 16px', background: '#fafafa', borderRadius: '10px', border: '1px solid #e5e5e5', borderLeft: '3px solid #222' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#999', marginBottom: '7px' }}>Bill To</div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111', marginBottom: '4px' }}>{client.name || '—'}</div>
            <div style={{ fontSize: '11px', color: '#555', lineHeight: '1.7' }}>
              {client.address && <>{client.address}<br /></>}
              {client.city && <>{client.city}<br /></>}
              {client.phone && <>{client.phone}<br /></>}
              {client.email}
            </div>
          </div>

          {/* Invoice Details */}
          <div style={{ minWidth: '148px', padding: '14px 16px', background: '#f7f7f7', borderRadius: '10px', border: '1px solid #e2e2e2' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#999', marginBottom: '7px' }}>Details</div>
            {[
              { label: 'Issue Date', value: invoiceDate },
              { label: 'Due Date',   value: dueDate },
              { label: 'Terms',      value: paymentTerms },
            ].map(r => (
              <div key={r.label} style={{ marginBottom: '7px' }}>
                <div style={{ fontSize: '9px', color: '#aaa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{r.label}</div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#111', marginTop: '1px' }}>{r.value || '—'}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Line Items table ── */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '20px' }}>
          <thead>
            <tr style={{ background: '#ebebeb' }}>
              {['#', 'Description', 'Qty', 'Rate', 'Amount'].map((h, i) => (
                <th key={h} style={{
                  padding: i === 0 ? '9px 10px 9px 14px' : '9px 12px',
                  textAlign: i <= 1 ? 'left' : 'right',
                  fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em',
                  textTransform: 'uppercase', color: '#666',
                  width: i === 0 ? '28px' : i === 2 ? '52px' : i === 3 ? '100px' : i === 4 ? '108px' : 'auto',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id} style={{ background: idx % 2 === 0 ? '#fff' : '#f7f7f7' }}>
                <td style={{ padding: '10px 10px 10px 14px', color: '#bbb', fontSize: '10px', fontWeight: 600, borderBottom: '1px solid #e8e8e8' }}>{idx + 1}</td>
                <td style={{ padding: '10px 12px', color: '#111', borderBottom: '1px solid #e8e8e8' }}>{item.description || <span style={{ color: '#bbb', fontStyle: 'italic' }}>—</span>}</td>
                <td style={{ padding: '10px 12px', textAlign: 'right', color: '#555', borderBottom: '1px solid #e8e8e8' }}>{item.qty}</td>
                <td style={{ padding: '10px 12px', textAlign: 'right', color: '#555', borderBottom: '1px solid #e8e8e8' }}>{fmt(item.rate)}</td>
                <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: item.qty * item.rate > 0 ? '#111' : '#bbb', borderBottom: '1px solid #e8e8e8' }}>{fmt(item.qty * item.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ── Totals ── */}
        <div className="inv-totals" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
          <div style={{ minWidth: '260px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e2e2' }}>
            <div style={{ padding: '12px 16px', background: '#f7f7f7', display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[
                { label: 'Subtotal', value: fmt(subtotal), color: '#111' },
                ...(discount > 0 ? [{ label: `Discount (${discount}%)`, value: `−${fmt(discountAmt)}`, color: '#555' }] : []),
                { label: `Tax (${taxRate}%)`, value: fmt(taxAmt), color: '#111' },
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#777' }}>{row.label}</span>
                  <span style={{ color: row.color, fontWeight: 600 }}>{row.value}</span>
                </div>
              ))}
            </div>
            {/* Total Due — light gray strip */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 16px', background: '#ebebeb' }}>
              <div>
                <div style={{ fontSize: '10px', color: '#777', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total Due</div>
                <div style={{ fontSize: '10px', color: '#aaa', marginTop: '1px' }}>{(currency as any)?.code ?? ''}</div>
              </div>
              <span style={{ fontWeight: 900, fontSize: '22px', color: '#111', letterSpacing: '-0.5px' }}>{fmt(total)}</span>
            </div>
          </div>
        </div>

        {/* ── Notes ── */}
        {notes && (
          <div className="inv-notes" style={{ padding: '13px 16px', background: '#f7f7f7', borderRadius: '10px', borderLeft: '3px solid #555', marginBottom: '20px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#999', marginBottom: '6px' }}>Notes</div>
            <div style={{ fontSize: '12px', color: '#555', lineHeight: '1.65' }}>{notes}</div>
          </div>
        )}

        {/* ── Footer ── */}
        <div className="inv-footer" style={{ borderTop: '1px solid #e5e5e5', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '10px', color: '#aaa' }}>Thank you for your business.</div>
          <div style={{ fontSize: '10px', color: '#aaa' }}>
            Generated by <span style={{ fontWeight: 700, color: '#333' }}>InnoScript Dev Studio</span>
            {company.website ? ` · ${company.website}` : ''}
          </div>
        </div>

      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   GOOGLE SHEETS — Apps Script Web App endpoint
   ─────────────────────────────────────────────
   Setup steps:
   1. Go to https://script.google.com → New project
   2. Paste the doPost function and deploy as a Web App
      Execute as: Me  |  Who has access: Anyone
   3. Copy the deployment URL and set it below.
───────────────────────────────────────────── */
const GOOGLE_SHEETS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUg_NU0vPQIPbOJHnttg8Wu-4yyFSkSebxKgOXm8TpXr3_H7gK5jRe9JvrtMfzfEb_/exec';

/* ─── Google Apps Script source code (shown in modal) ─── */
const APPS_SCRIPT_CODE = `function doPost(e) {
  var sheet = SpreadsheetApp
    .getActiveSpreadsheet()
    .getActiveSheet();

  var data = JSON.parse(e.postData.contents);

  // Write header row on first use
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'id', 'savedAt', 'name', 'email',
      'phone', 'website', 'address',
      'city_state_zip', 'logo'
    ]);
  }

  sheet.appendRow([
    data.id,
    data.savedAt,
    data.name,
    data.email,
    data.phone,
    data.website,
    data.address,
    data.city_state_zip,
    data.logo
  ]);

  return ContentService
    .createTextOutput(
      JSON.stringify({ success: true })
    )
    .setMimeType(ContentService.MimeType.JSON);
}`;

/* ─── View Script Modal ─── */
const ViewScriptModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(APPS_SCRIPT_CODE).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(() => fallbackCopy());
    } catch {
      fallbackCopy();
    }
  };

  const fallbackCopy = () => {
    const el = document.createElement('textarea');
    el.value = APPS_SCRIPT_CODE;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.focus();
    el.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* silent */ }
    document.body.removeChild(el);
  };

  // Token coloriser (very lightweight, no dependencies)
  const tokenize = (line: string) => {
    const keywords = ['function', 'var', 'return', 'if'];
    const parts: { text: string; type: 'keyword' | 'string' | 'comment' | 'method' | 'plain' }[] = [];

    if (line.trimStart().startsWith('//')) {
      parts.push({ text: line, type: 'comment' });
      return parts;
    }

    const re = /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\b(?:function|var|return|if)\b|[A-Za-z_$][A-Za-z0-9_$]*(?=\()|[^\s'"/]+|\s+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line)) !== null) {
      const tok = m[0];
      if (/^['"]/.test(tok)) parts.push({ text: tok, type: 'string' });
      else if (keywords.includes(tok)) parts.push({ text: tok, type: 'keyword' });
      else if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(tok) && re.source.includes('(?=\\()')) parts.push({ text: tok, type: 'method' });
      else parts.push({ text: tok, type: 'plain' });
    }
    return parts;
  };

  const tokenColors: Record<string, string> = {
    keyword: '#FF79C6',
    string: '#F1FA8C',
    comment: '#6272A4',
    method: '#50FA7B',
    plain: '#F8F8F2',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px',
        }}
        onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ duration: 0.25 }}
          style={{
            width: '100%', maxWidth: '680px',
            background: '#13131f',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '18px',
            overflow: 'hidden',
            boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
          }}
        >
          {/* Modal header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            background: 'rgba(255,255,255,0.02)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '30px', height: '30px', borderRadius: '8px',
                background: 'linear-gradient(135deg, rgba(0,229,160,0.2), rgba(0,210,255,0.15))',
                border: '1px solid rgba(0,229,160,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <i className="pi pi-code" style={{ fontSize: '13px', color: '#00E5A0' }} />
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>Google Apps Script</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>Deploy as Web App · doPost handler</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={handleCopy}
                style={{
                  padding: '7px 14px', borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                  border: copied ? '1px solid rgba(0,229,160,0.5)' : '1px solid rgba(255,255,255,0.12)',
                  background: copied ? 'rgba(0,229,160,0.12)' : 'rgba(255,255,255,0.06)',
                  color: copied ? '#00E5A0' : 'rgba(255,255,255,0.7)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s',
                }}
              >
                <i className={`pi ${copied ? 'pi-check' : 'pi-copy'}`} style={{ fontSize: '11px' }} />
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
              <button
                onClick={onClose}
                style={{
                  width: '32px', height: '32px', borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)',
                  color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                }}
                onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,77,77,0.12)'; b.style.color = '#FF5555'; b.style.borderColor = 'rgba(255,77,77,0.3)'; }}
                onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.04)'; b.style.color = 'rgba(255,255,255,0.5)'; b.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              >
                <i className="pi pi-times" style={{ fontSize: '12px' }} />
              </button>
            </div>
          </div>

          {/* Steps */}
          <div style={{ padding: '14px 20px', background: 'rgba(0,210,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {[
                { n: '1', t: 'script.google.com → New project' },
                { n: '2', t: 'Paste code below, save' },
                { n: '3', t: 'Deploy → Web App (Anyone)' },
                { n: '4', t: 'Paste URL in SCRIPT_URL const' },
              ].map(s => (
                <div key={s.n} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '18px', height: '18px', borderRadius: '50%',
                    background: 'rgba(0,229,160,0.15)', border: '1px solid rgba(0,229,160,0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '10px', fontWeight: 800, color: '#00E5A0', flexShrink: 0,
                  }}>{s.n}</div>
                  <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>{s.t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Code block */}
          <div style={{ padding: '0', maxHeight: '380px', overflowY: 'auto' }}>
            <div style={{
              background: '#1e1e2e',
              fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
              fontSize: '12.5px',
              lineHeight: '1.75',
              padding: '20px 24px',
            }}>
              {APPS_SCRIPT_CODE.split('\n').map((line, i) => (
                <div key={i} style={{ display: 'flex', gap: '16px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: '11px', userSelect: 'none', minWidth: '20px', textAlign: 'right', flexShrink: 0, paddingTop: '1px' }}>{i + 1}</span>
                  <span>
                    {tokenize(line).map((tok, j) => (
                      <span key={j} style={{ color: tokenColors[tok.type] }}>{tok.text}</span>
                    ))}
                    {line === '' && <span>&nbsp;</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer note */}
          <div style={{
            padding: '12px 20px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(255,255,255,0.015)',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <i className="pi pi-info-circle" style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }} />
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', lineHeight: '1.5' }}>
              This script writes 9 columns: <span style={{ color: 'rgba(0,229,160,0.7)', fontFamily: 'monospace' }}>id · savedAt · name · email · phone · website · address · city_state_zip · logo</span>
            </span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ─────────────────────────────────────────────
   MAIN COMPONENT
────────────────────────────���──────────────── */
interface ProfileEntry {
  id: string; name: string; email: string; phone: string;
  website: string; address: string; city: string; state: string; zip: string; country: string; logo: string; savedAt: string;
}

interface Props {
  onBack: () => void;
}

export const InvoiceGeneratorPage: React.FC<Props> = ({ onBack }) => {
  // ── Logo: React state only (no localStorage) ──
  const [logoUrl, setLogoUrl] = useState<string>('');

  const handleLogoUpload = useCallback((b64: string) => {
    setLogoUrl(b64);
  }, []);

  const handleLogoRemove = useCallback(() => {
    setLogoUrl('');
  }, []);

  // Company info — populated when a profile is "used"
  const [company, setCompany] = useState({
    name: 'InnoScript Dev Studio',
    email: 'billing@innoscript.dev',
    phone: '+1 (555) 000-1234',
    address: '123 Innovation Way',
    city: 'San Francisco, CA 94105',
    website: 'www.innoscript.dev',
  });

  // ── Business profiles list ──
  const [profiles, setProfiles] = useState<ProfileEntry[]>([]);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [formProfile, setFormProfile] = useState({ name: '', email: '', phone: '', website: '', address: '', city: '' });
  const [formLogo, setFormLogo] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [profilePage, setProfilePage] = useState(0);
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [profilesError, setProfilesError] = useState('');
  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  // Invoice meta — number generated from timestamp
  const [invoiceNo, setInvoiceNo] = useState(() => {
    const digits10 = String(Date.now() % 10000000000).padStart(10, '0');
    return `IS-${digits10}`;
  });
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [currency, setCurrency] = useState('MMK');

  // Due period (days from invoice date) — React state only, minimum 3
  const [duePeriod, setDuePeriod] = useState<number>(3);

  // Auto-recalculate due date whenever invoiceDate or duePeriod changes
  useEffect(() => {
    const days = Math.max(3, duePeriod);
    const base = new Date(invoiceDate);
    if (!isNaN(base.getTime())) {
      base.setDate(base.getDate() + days);
      setDueDate(base.toISOString().split('T')[0]);
    }
  }, [invoiceDate, duePeriod]);

  // Client info
  const [client, setClient] = useState({
    name: 'Acme Corporation',
    email: 'accounts@acme.com',
    phone: '+1 (555) 987-6543',
    address: '456 Business Park Ave',
    city: 'New York, NY 10001',
  });

  // Line items
  const [items, setItems] = useState<LineItem[]>(DEFAULT_ITEMS);

  // Financials
  const [taxRate, setTaxRate] = useState(10);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('Thank you for your business! Payment is due within 30 days of invoice date.');
  const [paymentTerms, setPaymentTerms] = useState('Net 30');

  const printRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const subtotal = items.reduce((s, i) => s + i.qty * i.rate, 0);
  const discountAmt = (subtotal * discount) / 100;
  const taxable = subtotal - discountAmt;
  const taxAmt = (taxable * taxRate) / 100;
  const total = taxable + taxAmt;

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n);

  const addItem = () => setItems(p => [...p, { id: uid(), description: '', qty: 1, rate: 0 }]);
  const removeItem = (id: string) => setItems(p => p.filter(i => i.id !== id));
  const updateItem = (id: string, key: keyof LineItem, value: string | number) =>
    setItems(p => p.map(i => i.id === id ? { ...i, [key]: value } : i));

  const [pdfLoading, setPdfLoading] = useState(false);
  const [driveLoading, setDriveLoading] = useState(false);
  const [downloadStep, setDownloadStep] = useState<'idle' | 'building' | 'uploading'>('idle');

  // ── Shared PDF builder — returns a jsPDF instance ready to save/upload ──
  const buildPdf = async (): Promise<jsPDF | null> => {
    if (!printRef.current) return null;
    const SCALE = 3;
    const A4_W = 210;
    const A4_H = 297;
    const MARGIN = 12;
    const contentW = A4_W - MARGIN * 2;
    const pxToMm = (px: number) => (px * 25.4) / (96 * SCALE);

    const canvas = await html2canvas(printRef.current, {
      scale: SCALE,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });

    let headerCanvas: HTMLCanvasElement | null = null;
    let headerMmH = 0;
    if (headerRef.current) {
      headerCanvas = await html2canvas(headerRef.current, {
        scale: SCALE,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      headerMmH = pxToMm(headerCanvas.height) * (contentW / pxToMm(headerCanvas.width));
    }

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const imgW = contentW;
    const imgH = pxToMm(canvas.height) * (contentW / pxToMm(canvas.width));
    const pageContentH = A4_H - MARGIN * 2;
    const headerReserve = headerCanvas ? headerMmH + 4 : 0;
    let yOffset = 0;
    let pageCount = 0;

    while (yOffset < imgH) {
      if (pageCount > 0) pdf.addPage();
      const isFirstPage = pageCount === 0;
      const availH = isFirstPage ? pageContentH : pageContentH - headerReserve;
      const sliceH = Math.min(availH, imgH - yOffset);
      const srcY = (yOffset / imgH) * canvas.height;
      const srcH = (sliceH / imgH) * canvas.height;
      const slice = document.createElement('canvas');
      slice.width = canvas.width;
      slice.height = srcH;
      const ctx = slice.getContext('2d')!;
      ctx.drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, canvas.width, srcH);
      const yPos = isFirstPage ? MARGIN : MARGIN + headerReserve;
      pdf.addImage(slice.toDataURL('image/png'), 'PNG', MARGIN, yPos, imgW, sliceH);
      if (!isFirstPage && headerCanvas) {
        pdf.addImage(headerCanvas.toDataURL('image/png'), 'PNG', MARGIN, MARGIN, imgW, headerMmH);
        pdf.setDrawColor(220, 220, 220);
        pdf.setLineWidth(0.3);
        pdf.line(MARGIN, MARGIN + headerMmH + 1.5, MARGIN + imgW, MARGIN + headerMmH + 1.5);
      }
      yOffset += sliceH;
      pageCount++;
    }
    return pdf;
  };

  // ── Download PDF + Save to Google Drive (combined) ──
  const handleDownloadAndSave = async () => {
    const isInIframe = (() => { try { return window.self !== window.top; } catch { return true; } })();

    setPdfLoading(true);
    setDownloadStep('building');
    try {
      // 1. Build PDF once
      const pdf = await buildPdf();
      if (!pdf) return;

      // 2. Download locally immediately
      pdf.save(`Invoice-${invoiceNo}.pdf`);

      // 3. Skip Drive upload when inside an iframe (popup will always be blocked)
      if (isInIframe) return;

      // 4. Upload to Google Drive
      setDownloadStep('uploading');
      const blob = pdf.output('blob');

      // Load GIS script once
      await new Promise<void>((resolve, reject) => {
        if ((window as any).google?.accounts) { resolve(); return; }
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('Failed to load Google Identity Services. Check your internet connection.'));
        document.head.appendChild(s);
      });

      // Request OAuth2 token — '' prompt skips consent for returning users
      const accessToken = await new Promise<string>((resolve, reject) => {
        const client = (window as any).google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_DRIVE_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/drive.file',
          callback: (resp: any) => {
            if (resp.error) {
              if (resp.error === 'access_denied') reject(new Error('__dismissed__'));
              else reject(new Error(`Google auth error: ${resp.error}`));
            } else {
              resolve(resp.access_token as string);
            }
          },
          error_callback: (err: any) => {
            if (err?.type === 'popup_failed_to_open' || err?.type === 'popup_blocked') {
              reject(new Error(
                'Popup blocked by your browser.\n\nPlease allow popups for this site:\n' +
                '• Chrome: click the popup-blocked icon in the address bar → "Always allow"\n' +
                '• Firefox: click "Options" on the blocked-popup bar → "Allow"\n\n' +
                'Then click "Download PDF" again.'
              ));
            } else {
              reject(new Error(err?.message ?? 'Google sign-in failed'));
            }
          },
        });
        client.requestAccessToken({ prompt: '' });
      });

      // Multipart upload
      const filename = `Invoice-${invoiceNo}.pdf`;
      const metadata = JSON.stringify({ name: filename, mimeType: 'application/pdf' });
      const form = new FormData();
      form.append('metadata', new Blob([metadata], { type: 'application/json' }));
      form.append('file', blob, filename);

      const res = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
        { method: 'POST', headers: { Authorization: `Bearer ${accessToken}` }, body: form }
      );
      if (!res.ok) throw new Error(`Drive upload failed (${res.status}): ${res.statusText}`);
      const data = await res.json();

      // Open the uploaded file in Google Drive
      const url = data.webViewLink ?? `https://drive.google.com/file/d/${data.id}/view`;
      window.open(url, '_blank');
    } catch (err: any) {
      if (err?.message && err.message !== '__dismissed__') {
        console.error('Download / Drive upload failed:', err);
        alert(err.message);
      }
    } finally {
      setPdfLoading(false);
      setDownloadStep('idle');
    }
  };

  const handlePrint = handleDownloadAndSave;
  const handleSaveToDrive = handleDownloadAndSave;

  const handleNewInvoice = () => {
    const digits10 = String(Date.now() % 10000000000).padStart(10, '0');
    setInvoiceNo(`IS-${digits10}`);
    const today = new Date().toISOString().split('T')[0];
    setInvoiceDate(today);
    setPaymentTerms('Net 30');
    setCurrency('MMK');
    setClient({ name: '', email: '', phone: '', address: '', city: '' });
    setItems([{ id: uid(), description: '', qty: 1, rate: 0 }]);
    setTaxRate(10);
    setDiscount(0);
    setNotes('Thank you for your business! Payment is due within 30 days of invoice date.');
  };

  /* ── Save profile to Google Sheets + session state ── */
  const handleSaveProfile = async () => {
    if (!formProfile.name.trim()) return;
    setProfileSaving(true);
    const entry: ProfileEntry = {
      id: uid(),
      savedAt: new Date().toISOString(),
      ...formProfile,
      logo: formLogo,
    };

    // Fire-and-forget to Google Sheets (no-cors)
    try {
      fetch(GOOGLE_SHEETS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: entry.id,
          savedAt: entry.savedAt,
          name: entry.name,
          email: entry.email,
          phone: entry.phone,
          website: entry.website,
          address: entry.address,
          city_state_zip: entry.city,
          logo: entry.logo,
        }),
      });
    } catch { /* silent */ }

    setProfiles(p => [...p, entry]);
    setShowProfileForm(false);
    setFormProfile({ name: '', email: '', phone: '', website: '', address: '', city: '' });
    setFormLogo('');
    setProfileSaving(false);
  };

  /* ── Use profile → load into invoice ── */
  const handleUseProfile = (p: ProfileEntry) => {
    setActiveProfileId(p.id);
    setCompany({
      name: p.name,
      email: p.email,
      phone: p.phone,
      address: p.address,
      city: [p.city, [p.state, p.zip].filter(Boolean).join(' '), p.country].filter(Boolean).join(', '),
      website: p.website,
    });
    setLogoUrl(p.logo);
  };

  /* ── Delete profile ── */
  const handleDeleteProfile = (id: string) => {
    setProfiles(p => p.filter(x => x.id !== id));
    if (activeProfileId === id) setActiveProfileId(null);
  };

  /* ── Fetch profiles from Google Sheets (gviz JSON endpoint) ── */
  const SHEET_ID = '1wFDQSufxlokrQO25Dyi9TC0nmFjasvv8A7nJWJTBTLk';
  const SHEET_GID = '113580469';
  const fetchProfilesFromSheets = async () => {
    setProfilesLoading(true);
    setProfilesError('');
    try {
      // Target the specific sheet tab by gid; headers=1 ensures row 1 is treated as header
      const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&gid=${SHEET_GID}&headers=1`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();

      // Strip Google's /*O_o*/ JSONP prefix robustly and extract the JSON argument
      const jsonStr = text
        .replace(/^[^(]*\(/, '')  // remove everything up to and including the first "("
        .replace(/\);?\s*$/, ''); // remove the trailing ");" or ")"
      if (!jsonStr) throw new Error('Empty response from Google Sheets');

      const data = JSON.parse(jsonStr);

      // Check for API-level errors (e.g. sheet not public)
      if (data.status === 'error') {
        const reason = data.errors?.[0]?.detailed_message || data.errors?.[0]?.message || 'Access denied';
        throw new Error(reason);
      }

      if (!data.table) throw new Error('No table data. Make sure the sheet is set to "Anyone with the link can view".');

      const cols: string[] = (data.table.cols as { label: string }[]).map(c => (c.label || '').toLowerCase().trim());

      const findCol = (names: string[]) => {
        for (const n of names) {
          const i = cols.findIndex(c => c === n || c.includes(n));
          if (i >= 0) return i;
        }
        return -1;
      };

      const val = (row: { c: ({ v: unknown; f?: string } | null)[] }, i: number) => {
        if (i < 0 || !row.c || row.c[i] == null) return '';
        const cell = row.c[i]!;
        return String(cell.f ?? cell.v ?? '');
      };

      const rows: { c: ({ v: unknown; f?: string } | null)[] }[] = data.table.rows ?? [];

      const loaded: ProfileEntry[] = rows
        .map(row => ({
          id:      val(row, findCol(['id'])) || uid(),
          savedAt: val(row, findCol(['savedat', 'saved_at', 'timestamp', 'date', 'created'])),
          name:    val(row, findCol(['company name', 'company', 'name', 'business'])),
          email:   val(row, findCol(['email'])),
          phone:   val(row, findCol(['phone', 'mobile', 'tel'])),
          website: val(row, findCol(['website', 'web', 'url'])),
          address: val(row, findCol(['address', 'street'])),
          city:    val(row, findCol(['city'])),
          state:   val(row, findCol(['state'])),
          zip:     val(row, findCol(['zip', 'postal', 'postcode'])),
          country: val(row, findCol(['country'])),
          logo:    val(row, findCol(['logo', 'logo url', 'logo_url'])),
        }))
        .filter(p => p.name.trim() !== '');

      setProfiles(loaded);
      setLastSynced(new Date());
      setProfilePage(0);
      // Auto-activate the first profile from Google Sheets
      if (loaded.length > 0) handleUseProfile(loaded[0]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setProfilesError(`Could not load from Google Sheets: ${msg}`);
    } finally {
      setProfilesLoading(false);
    }
  };

  /* ── Auto-load on mount ── */
  React.useEffect(() => {
    fetchProfilesFromSheets();
  }, []);

  /* ── Form logo reader ── */
  const readFormLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFormLogo(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', height: '100%', padding: '24px 28px' }}>

      {/* ── View Script Modal ��─ */}
      {showScriptModal && <ViewScriptModal onClose={() => setShowScriptModal(false)} />}

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexShrink: 0 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={onBack}
            style={{ width: '36px', height: '36px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', flexShrink: 0 }}
            onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(255,107,53,0.4)'; b.style.color = '#FF6B35'; }}
            onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(255,255,255,0.1)'; b.style.color = 'rgba(255,255,255,0.6)'; }}
          >
            <i className="pi pi-arrow-left" style={{ fontSize: '13px' }} />
          </button>
          <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: 'linear-gradient(135deg, #FF3CAC22, #784BA022)', border: '1px solid #FF3CAC30', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="pi pi-file-edit" style={{ fontSize: '17px', color: '#FF3CAC' }} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' }}>Invoice Generator</h2>
            <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>Create professional invoices instantly</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
          {/* Business Profile */}
          


        </div>
      </motion.div>

      {/* ── Two-column layout ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        style={{ flex: 1, display: 'flex', justifyContent: 'center', minHeight: 0 }}
        className="invoice-layout"
      >

        {/* ══════════════════════════════════════════════
            LEFT — Business Profile Manager
        ══════════════════════════════════════════════ */}
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}.is-scroll::-webkit-scrollbar{width:5px}.is-scroll::-webkit-scrollbar-track{background:transparent}.is-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:4px}.is-scroll::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,0.22)}`}</style>
        <div style={{ display: 'flex', width: '100%', height: 'calc(100vh - 160px)', overflow: 'hidden' }}>

          {/* ════════════════════════════════════════════
              LEFT — Business Profile Sidebar (330px)
          ════════════════════════════════════════════ */}
          <div className="is-scroll" style={{ width: '330px', flexShrink: 0, overflowY: 'auto', paddingRight: '16px', paddingBottom: '24px', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

          {/* Panel header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: '16px',
          }}>
            {/* Left — icon + title + status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0,
                background: 'linear-gradient(135deg, rgba(0,210,255,0.18), rgba(120,75,160,0.22))',
                border: '1px solid rgba(0,210,255,0.3)',
                boxShadow: '0 2px 10px rgba(0,210,255,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <i className="pi pi-building" style={{ fontSize: '14px', color: '#00D2FF' }} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff', letterSpacing: '0.01em' }}>Profiles</span>
                  {profiles.length > 0 && (
                    null
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
                  <span style={{
                    width: '5px', height: '5px', borderRadius: '50%', flexShrink: 0,
                    background: profilesLoading ? '#FFB347' : lastSynced ? '#00E5A0' : 'rgba(255,255,255,0.2)',
                    boxShadow: profilesLoading ? '0 0 6px rgba(255,179,71,0.6)' : lastSynced ? '0 0 6px rgba(0,229,160,0.5)' : 'none',
                  }} />
                  <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)' }}>
                    {profilesLoading
                      ? 'Syncing from Google Sheets…'
                      : lastSynced
                        ? `Synced ${lastSynced.toLocaleTimeString()}`
                        : `${profiles.length} saved · click Use to load`}
                  </span>
                </div>
              </div>
            </div>

            {/* Right — action buttons */}
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              {/* Sync button */}
              <button
                onClick={() => fetchProfilesFromSheets()}
                disabled={profilesLoading}
                title="Sync from Google Sheets"
                style={{
                  width: '32px', height: '32px', borderRadius: '9px',
                  border: '1px solid rgba(0,229,160,0.22)', background: 'rgba(0,229,160,0.05)',
                  color: profilesLoading ? 'rgba(0,229,160,0.3)' : '#00E5A0',
                  cursor: profilesLoading ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.18s',
                  flexShrink: 0,
                }}
                onMouseEnter={e => { if (!profilesLoading) { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(0,229,160,0.13)'; b.style.borderColor = 'rgba(0,229,160,0.45)'; b.style.boxShadow = '0 0 10px rgba(0,229,160,0.15)'; }}}
                onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(0,229,160,0.05)'; b.style.borderColor = 'rgba(0,229,160,0.22)'; b.style.boxShadow = 'none'; }}
              >
                <i className={`pi ${profilesLoading ? 'pi-spin pi-spinner' : 'pi-refresh'}`} style={{ fontSize: '11px' }} />
              </button>
              {/* New Profile button */}
              <button
                onClick={() => setShowProfileForm(true)}
                style={{
                  padding: '0 13px', height: '32px', borderRadius: '9px', fontSize: '11px', fontWeight: 700,
                  border: 'none',
                  background: 'linear-gradient(135deg, rgba(0,210,255,0.22), rgba(120,75,160,0.28))',
                  boxShadow: '0 0 0 1px rgba(0,210,255,0.28) inset',
                  color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px',
                  transition: 'all 0.18s', letterSpacing: '0.01em',
                }}
                onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'linear-gradient(135deg, rgba(0,210,255,0.34), rgba(120,75,160,0.4))'; b.style.boxShadow = '0 0 0 1px rgba(0,210,255,0.45) inset, 0 4px 14px rgba(0,210,255,0.18)'; }}
                onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'linear-gradient(135deg, rgba(0,210,255,0.22), rgba(120,75,160,0.28))'; b.style.boxShadow = '0 0 0 1px rgba(0,210,255,0.28) inset'; }}
              >
                <i className="pi pi-plus" style={{ fontSize: '10px' }} />
                New
              </button>
            </div>
          </div>

          {/* ── ERROR BANNER ── */}
          {profilesError && !profilesLoading && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                marginBottom: '14px', padding: '10px 14px', borderRadius: '10px',
                background: 'rgba(255,77,77,0.08)', border: '1px solid rgba(255,77,77,0.25)',
                display: 'flex', alignItems: 'center', gap: '10px',
              }}
            >
              <i className="pi pi-exclamation-triangle" style={{ fontSize: '13px', color: '#FF5555', flexShrink: 0 }} />
              <div style={{ flex: 1, fontSize: '11px', color: 'rgba(255,180,180,0.9)', lineHeight: '1.5' }}>{profilesError}</div>
              <button
                onClick={() => fetchProfilesFromSheets()}
                style={{
                  padding: '4px 10px', borderRadius: '6px', fontSize: '10px', fontWeight: 700,
                  border: '1px solid rgba(255,77,77,0.3)', background: 'rgba(255,77,77,0.12)',
                  color: '#FF5555', cursor: 'pointer', flexShrink: 0,
                }}
              >Retry</button>
            </motion.div>
          )}

          {/* ── LOADING SKELETON ── */}
          {profilesLoading && profiles.length === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  borderRadius: '14px', padding: '14px 16px',
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0,
                      background: 'rgba(255,255,255,0.06)',
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ height: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.08)', width: '70%' }} />
                      <div style={{ height: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', width: '90%' }} />
                      <div style={{ height: '9px', borderRadius: '6px', background: 'rgba(255,255,255,0.04)', width: '55%' }} />
                    </div>
                  </div>
                  <div style={{ height: '28px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', marginTop: '10px' }} />
                </div>
              ))}
            </div>
          )}



          {/* ── EMPTY STATE ── */}
          {!profilesLoading && !profilesError && profiles.length === 0 && !showProfileForm && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: '48px 24px', borderRadius: '16px', gap: '16px',
                background: 'rgba(255,255,255,0.012)',
                border: '1.5px dashed rgba(255,255,255,0.07)',
              }}
            >
              <div style={{
                width: '52px', height: '52px', borderRadius: '16px',
                background: 'rgba(0,210,255,0.07)', border: '1px solid rgba(0,210,255,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <i className="pi pi-building" style={{ fontSize: '22px', color: 'rgba(0,210,255,0.45)' }} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', marginBottom: '6px' }}>No business profiles found</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.22)', lineHeight: '1.6', maxWidth: '260px' }}>
                  No data was returned from Google Sheets.<br />
                  Make sure the sheet is public and has rows, then click Refresh.
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button
                  onClick={() => fetchProfilesFromSheets()}
                  style={{
                    padding: '7px 14px', borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                    border: '1px solid rgba(0,229,160,0.3)', background: 'rgba(0,229,160,0.07)',
                    color: '#00E5A0', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(0,229,160,0.15)'; }}
                  onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(0,229,160,0.07)'; }}
                >
                  <i className="pi pi-refresh" style={{ fontSize: '10px' }} /> Refresh
                </button>
                <button
                  onClick={() => setShowProfileForm(true)}
                  style={{
                    padding: '7px 14px', borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                    border: '1px solid rgba(0,210,255,0.25)', background: 'rgba(0,210,255,0.07)',
                    color: '#00D2FF', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(0,210,255,0.15)'; }}
                  onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(0,210,255,0.07)'; }}
                >
                  <i className="pi pi-plus" style={{ fontSize: '10px' }} /> Add Profile
                </button>
              </div>
            </motion.div>
          )}

          {/* ── ADD PROFILE FORM ── */}
          {showProfileForm && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                background: 'rgba(255,255,255,0.025)',
                border: '1px solid rgba(0,210,255,0.18)',
                borderRadius: '16px',
                overflow: 'hidden',
              }}
            >
              {/* Form header */}
              <div style={{
                padding: '13px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(0,210,255,0.05)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="pi pi-plus-circle" style={{ fontSize: '13px', color: '#00D2FF' }} />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>New Business Profile</span>
                </div>
                <button
                  onClick={() => { setShowProfileForm(false); setFormProfile({ name: '', email: '', phone: '', website: '', address: '', city: '' }); setFormLogo(''); }}
                  style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '13px', padding: '4px', transition: 'color 0.2s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#FF5555'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.4)'; }}
                >
                  <i className="pi pi-times" />
                </button>
              </div>

              {/* Form logo upload (inline, compact) */}
              <div style={{ padding: '16px 18px 0' }}>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>Profile Logo</div>
                {formLogo ? (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 14px', borderRadius: '10px',
                    border: '1px solid rgba(0,229,160,0.25)', background: 'rgba(0,229,160,0.05)', marginBottom: '14px',
                  }}>
                    <img src={formLogo} alt="logo" style={{ width: '60px', height: '36px', objectFit: 'contain', background: '#fff', borderRadius: '6px', padding: '4px' }} />
                    <div style={{ flex: 1, fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Logo ready · base64</div>
                    <button onClick={() => setFormLogo('')} style={{ background: 'none', border: 'none', color: 'rgba(255,100,100,0.7)', cursor: 'pointer', fontSize: '12px' }}>
                      <i className="pi pi-trash" />
                    </button>
                  </div>
                ) : (
                  <label style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '10px 14px', borderRadius: '10px', cursor: 'pointer',
                    border: '1.5px dashed rgba(255,107,53,0.25)', background: 'rgba(255,107,53,0.03)',
                    marginBottom: '14px', transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => { const el = e.currentTarget as HTMLLabelElement; el.style.borderColor = 'rgba(255,107,53,0.5)'; el.style.background = 'rgba(255,107,53,0.07)'; }}
                    onMouseLeave={e => { const el = e.currentTarget as HTMLLabelElement; el.style.borderColor = 'rgba(255,107,53,0.25)'; el.style.background = 'rgba(255,107,53,0.03)'; }}
                  >
                    <i className="pi pi-image" style={{ fontSize: '16px', color: '#FF6B35' }} />
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Upload logo (PNG, JPG, SVG)</span>
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={readFormLogo} />
                  </label>
                )}

                {/* Form fields */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '16px' }}>
                  <Field label="Company Name *">
                    <Input value={formProfile.name} onChange={v => setFormProfile(p => ({ ...p, name: v }))} placeholder="Acme Ltd." />
                  </Field>
                  <Grid2>
                    <Field label="Email">
                      <Input value={formProfile.email} onChange={v => setFormProfile(p => ({ ...p, email: v }))} placeholder="hello@company.com" />
                    </Field>
                    <Field label="Phone">
                      <Input value={formProfile.phone} onChange={v => setFormProfile(p => ({ ...p, phone: v }))} placeholder="+1 555 000 1234" />
                    </Field>
                  </Grid2>
                  <Field label="Website">
                    <Input value={formProfile.website} onChange={v => setFormProfile(p => ({ ...p, website: v }))} placeholder="www.company.com" />
                  </Field>
                  <Field label="Address">
                    <Input value={formProfile.address} onChange={v => setFormProfile(p => ({ ...p, address: v }))} placeholder="123 Main St" />
                  </Field>
                  <Field label="City / State / ZIP">
                    <Input value={formProfile.city} onChange={v => setFormProfile(p => ({ ...p, city: v }))} placeholder="San Francisco, CA 94105" />
                  </Field>
                </div>
              </div>

              {/* Form actions */}
              <div style={{
                padding: '14px 18px', borderTop: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', gap: '10px', justifyContent: 'flex-end',
                background: 'rgba(255,255,255,0.015)',
              }}>
                <button
                  onClick={() => { setShowProfileForm(false); setFormProfile({ name: '', email: '', phone: '', website: '', address: '', city: '' }); setFormLogo(''); }}
                  style={{
                    padding: '8px 16px', borderRadius: '9px', fontSize: '12px', fontWeight: 600,
                    border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)',
                    color: 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.08)'; b.style.color = '#fff'; }}
                  onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.04)'; b.style.color = 'rgba(255,255,255,0.5)'; }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProfile}
                  disabled={profileSaving || !formProfile.name.trim()}
                  style={{
                    padding: '8px 20px', borderRadius: '9px', fontSize: '12px', fontWeight: 700,
                    border: 'none',
                    background: formProfile.name.trim()
                      ? 'linear-gradient(135deg, #00D2FF, #784BA0)'
                      : 'rgba(255,255,255,0.07)',
                    color: formProfile.name.trim() ? '#fff' : 'rgba(255,255,255,0.3)',
                    cursor: formProfile.name.trim() ? 'pointer' : 'not-allowed',
                    display: 'flex', alignItems: 'center', gap: '7px',
                    boxShadow: formProfile.name.trim() ? '0 4px 16px rgba(0,210,255,0.2)' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  {profileSaving
                    ? <><i className="pi pi-spin pi-spinner" style={{ fontSize: '12px' }} />Saving…</>
                    : <><i className="pi pi-check" style={{ fontSize: '12px' }} />Save Profile</>}
                </button>
              </div>
            </motion.div>
          )}

          {/* ── PROFILE LIST ── */}
          {profiles.length > 0 && (() => {
            const COLS = 1;
            const totalPages = Math.ceil(profiles.length / COLS);
            const safePage = Math.min(profilePage, totalPages - 1);
            const pageProfiles = profiles.slice(safePage * COLS, safePage * COLS + COLS);
            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: showProfileForm ? '12px' : 0 }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={safePage}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                  >
                    {pageProfiles.map((p, pCardIdx) => {
                      const isActive = activeProfileId === p.id;
                      const shortId = p.id ? p.id.slice(-6).toUpperCase() : '——';
                      const savedDate = p.savedAt ? (() => { try { return new Date(p.savedAt).toLocaleDateString(); } catch { return ''; } })() : '';
                      return (
                        <motion.div
                          key={p.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.22, delay: pCardIdx * 0.05 }}
                          style={{
                            background: isActive ? 'linear-gradient(160deg, rgba(0,210,255,0.09), rgba(120,75,160,0.07))' : 'rgba(255,255,255,0.022)',
                            border: isActive ? '1px solid rgba(0,210,255,0.35)' : '1px solid rgba(255,255,255,0.08)',
                            borderRadius: '14px', overflow: 'hidden', transition: 'all 0.2s',
                            boxShadow: isActive ? '0 0 20px rgba(0,210,255,0.08)' : 'none',
                          }}
                        >
                          {/* Card Header */}
                          <div style={{ padding: '11px 13px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: isActive ? 'rgba(0,210,255,0.04)' : 'rgba(255,255,255,0.012)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '42px', height: '42px', borderRadius: '10px', flexShrink: 0, background: p.logo ? '#fff' : 'linear-gradient(135deg, rgba(0,210,255,0.18), rgba(120,75,160,0.2))', border: `1px solid ${isActive ? 'rgba(0,210,255,0.3)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                              {p.logo ? <img src={p.logo} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} /> : <i className="pi pi-building" style={{ fontSize: '17px', color: isActive ? '#00D2FF' : 'rgba(255,255,255,0.35)' }} />}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
                                <span style={{ fontSize: '12px', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name || '—'}</span>
                                {isActive && <span style={{ fontSize: '8px', fontWeight: 800, color: '#00D2FF', background: 'rgba(0,210,255,0.13)', border: '1px solid rgba(0,210,255,0.35)', borderRadius: '4px', padding: '1px 5px', letterSpacing: '0.07em', flexShrink: 0 }}>ACTIVE</span>}
                              </div>
                              <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                <span style={{ fontSize: '9px', fontWeight: 700, color: 'rgba(180,120,255,0.85)', background: 'rgba(120,75,160,0.14)', border: '1px solid rgba(120,75,160,0.28)', borderRadius: '4px', padding: '1px 5px', fontFamily: 'monospace' }}>#{shortId}</span>
                                {savedDate && <span style={{ fontSize: '9px', color: 'rgba(255,200,80,0.6)', fontFamily: 'monospace' }}>{savedDate}</span>}
                              </div>
                            </div>
                          </div>
                          {/* Card Body — compact */}
                          <div style={{ padding: '9px 13px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            {p.email && <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><i className="pi pi-envelope" style={{ fontSize: '9px', color: 'rgba(0,210,255,0.65)', width: '10px', flexShrink: 0 }} /><span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.65)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.email}</span></div>}
                            {p.phone && <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><i className="pi pi-phone" style={{ fontSize: '9px', color: 'rgba(0,229,160,0.65)', width: '10px', flexShrink: 0 }} /><span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.65)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.phone}</span></div>}
                            {(p.address || p.city) && <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><i className="pi pi-map-marker" style={{ fontSize: '9px', color: 'rgba(255,107,53,0.75)', width: '10px', flexShrink: 0 }} /><span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{[p.address, p.city, [p.state, p.zip].filter(Boolean).join(' '), p.country].filter(Boolean).join(' · ')}</span></div>}
                            {p.logo && <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}><span style={{ fontSize: '9px', fontWeight: 700, color: '#00E5A0', background: 'rgba(0,229,160,0.1)', border: '1px solid rgba(0,229,160,0.22)', borderRadius: '4px', padding: '1px 7px' }}>Logo attached</span></div>}
                          </div>
                          {/* Card Footer */}
                          <div style={{ padding: '8px 13px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '7px' }}>
                            <button onClick={() => handleUseProfile(p)}
                              style={{ flex: 1, padding: '6px 0', borderRadius: '8px', fontSize: '11px', fontWeight: 700, border: `1px solid ${isActive ? 'rgba(0,210,255,0.4)' : 'rgba(0,229,160,0.3)'}`, background: isActive ? 'rgba(0,210,255,0.13)' : 'rgba(0,229,160,0.09)', color: isActive ? '#00D2FF' : '#00E5A0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', transition: 'all 0.2s' }}
                              onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = isActive ? 'rgba(0,210,255,0.22)' : 'rgba(0,229,160,0.18)'; }}
                              onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = isActive ? 'rgba(0,210,255,0.13)' : 'rgba(0,229,160,0.09)'; }}>
                              <i className={`pi ${isActive ? 'pi-check-circle' : 'pi-check'}`} style={{ fontSize: '10px' }} />
                              {isActive ? 'Active' : 'Use'}
                            </button>
                            
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                {/* Carousel navigation */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginTop: '4px' }}>
                    <button
                      onClick={() => setProfilePage(p => Math.max(0, p - 1))}
                      disabled={safePage === 0}
                      style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: safePage === 0 ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.6)', cursor: safePage === 0 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
                      onMouseEnter={e => { if (safePage > 0) { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(0,210,255,0.1)'; b.style.borderColor = 'rgba(0,210,255,0.3)'; b.style.color = '#00D2FF'; }}}
                      onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.04)'; b.style.borderColor = 'rgba(255,255,255,0.1)'; b.style.color = safePage === 0 ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.6)'; }}
                    ><i className="pi pi-chevron-left" style={{ fontSize: '10px' }} /></button>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      {Array.from({ length: totalPages }).map((_, i) => (
                        <button key={i} onClick={() => setProfilePage(i)} style={{ width: i === safePage ? '18px' : '6px', height: '6px', borderRadius: '3px', border: 'none', padding: 0, cursor: 'pointer', background: i === safePage ? 'linear-gradient(90deg, #00D2FF, #784BA0)' : 'rgba(255,255,255,0.15)', transition: 'all 0.25s' }} />
                      ))}
                    </div>
                    <button
                      onClick={() => setProfilePage(p => Math.min(totalPages - 1, p + 1))}
                      disabled={safePage === totalPages - 1}
                      style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: safePage === totalPages - 1 ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.6)', cursor: safePage === totalPages - 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
                      onMouseEnter={e => { if (safePage < totalPages - 1) { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(0,210,255,0.1)'; b.style.borderColor = 'rgba(0,210,255,0.3)'; b.style.color = '#00D2FF'; }}}
                      onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.04)'; b.style.borderColor = 'rgba(255,255,255,0.1)'; b.style.color = safePage === totalPages - 1 ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.6)'; }}
                    ><i className="pi pi-chevron-right" style={{ fontSize: '10px' }} /></button>
                  </div>
                )}
              </motion.div>
            );
          })()}

          {/* ── INVOICE DETAILS (moved under profile list) ── */}
          <div style={{ marginTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}>
            <SectionBlock title="Invoice Details" icon="pi-file" color="#FF3CAC">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Field label="Invoice Number">
                  <Input value={invoiceNo} onChange={setInvoiceNo} placeholder="IS-0000000000" />
                </Field>
                <Grid2>
                  <Field label="Invoice Date">
                    <Input type="date" value={invoiceDate} onChange={setInvoiceDate} />
                  </Field>
                  <Field label="Payment Terms">
                    <Input value={paymentTerms} onChange={setPaymentTerms} placeholder="Net 30" />
                  </Field>
                </Grid2>
                <Field label={`Due In: ${duePeriod} days  ·  Due: ${dueDate}`}>
                  <input type="range" min={3} max={120} value={duePeriod} onChange={e => setDuePeriod(Number(e.target.value))} style={{ width: '100%', accentColor: '#FF3CAC', cursor: 'pointer' }} />
                </Field>
                <Field label="Currency">
                  <CurrencySelect value={currency} onChange={setCurrency} />
                </Field>
              </div>
            </SectionBlock>
          </div>

          {/* ── BILL TO (under Invoice Details) ── */}
          <div style={{ marginTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}>
            <SectionBlock title="Bill To — Client" icon="pi-user" color="#FF6B35">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Field label="Client / Company Name">
                  <Input value={client.name} onChange={v => setClient(p => ({ ...p, name: v }))} placeholder="Acme Corporation" />
                </Field>
                <Grid2>
                  <Field label="Email">
                    <Input value={client.email} onChange={v => setClient(p => ({ ...p, email: v }))} placeholder="accounts@client.com" />
                  </Field>
                  <Field label="Phone">
                    <Input value={client.phone} onChange={v => setClient(p => ({ ...p, phone: v }))} placeholder="+1 555 987 6543" />
                  </Field>
                </Grid2>
                <Field label="Address">
                  <Input value={client.address} onChange={v => setClient(p => ({ ...p, address: v }))} placeholder="456 Business Park Ave" />
                </Field>
                <Field label="City / State / ZIP">
                  <Input value={client.city} onChange={v => setClient(p => ({ ...p, city: v }))} placeholder="New York, NY 10001" />
                </Field>
              </div>
            </SectionBlock>
          </div>

          {/* ── FINANCIALS (under Bill To) ── */}
          <div style={{ marginTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}>
            <SectionBlock title="Financials" icon="pi-calculator" color="#784BA0">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <Grid2>
                  <Field label={`Tax — ${taxRate}%`}>
                    <input type="range" min={0} max={30} step={0.5} value={taxRate} onChange={e => setTaxRate(Number(e.target.value))} style={{ width: '100%', accentColor: '#784BA0', cursor: 'pointer' }} />
                  </Field>
                  <Field label={`Discount — ${discount}%`}>
                    <input type="range" min={0} max={50} step={1} value={discount} onChange={e => setDiscount(Number(e.target.value))} style={{ width: '100%', accentColor: '#784BA0', cursor: 'pointer' }} />
                  </Field>
                </Grid2>
              </div>
            </SectionBlock>
          </div>

          {/* ── NOTES & TERMS (under Financials) ── */}
          <div style={{ marginTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}>
            <SectionBlock title="Notes & Terms" icon="pi-comment" color="#FF6B35">
              <textarea value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="Payment instructions, thank you message, terms…" rows={3}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.65', fontSize: '12px', fontFamily: 'inherit' }}
                onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,107,53,0.4)')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')} />
            </SectionBlock>
          </div>

          </div>{/* ══ END LEFT SIDEBAR ══ */}

          {/* ════════════════════════════════════════════
              MIDDLE — Invoice Form (420px)
          ════════════════════════════════════════════ */}
          {/* ══ END MIDDLE FORM ══ */}

          {/* ════════════════════════════════════════════
              RIGHT — Live Preview (flex: 1)
          ════════════════════════════════════════════ */}
          <div className="is-scroll" style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', paddingLeft: '16px', paddingBottom: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

            {/* Preview header */}
            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(120,75,160,0.12)', border: '1px solid rgba(120,75,160,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="pi pi-eye" style={{ fontSize: '12px', color: '#784BA0' }} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>Live Preview</div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>A4 · updates in real-time</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleNewInvoice}
                  style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 700, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.75)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', transition: 'all 0.2s' }}
                  onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.11)'; b.style.borderColor = 'rgba(255,255,255,0.3)'; b.style.color = '#fff'; }}
                  onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,255,255,0.06)'; b.style.borderColor = 'rgba(255,255,255,0.15)'; b.style.color = 'rgba(255,255,255,0.75)'; }}>
                  <i className="pi pi-plus" style={{ fontSize: '10px' }} /> New Invoice
                </button>
                {/* Download PDF + Save to Google Drive (combined) */}
                <button onClick={handleDownloadAndSave} disabled={pdfLoading}
                  title="Download PDF and save to Google Drive"
                  style={{ padding: '6px 14px', borderRadius: '8px', fontSize: '11px', fontWeight: 700, border: '1px solid rgba(66,133,244,0.45)', background: pdfLoading ? 'rgba(66,133,244,0.22)' : 'rgba(66,133,244,0.12)', color: '#7ab4f8', cursor: pdfLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 8px rgba(66,133,244,0.15)', transition: 'all 0.2s', opacity: pdfLoading ? 0.75 : 1 }}
                  onMouseEnter={e => { if (!pdfLoading) { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(66,133,244,0.22)'; b.style.borderColor = 'rgba(66,133,244,0.7)'; b.style.transform = 'translateY(-1px)'; b.style.boxShadow = '0 6px 18px rgba(66,133,244,0.25)'; } }}
                  onMouseLeave={e => { if (!pdfLoading) { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(66,133,244,0.12)'; b.style.borderColor = 'rgba(66,133,244,0.45)'; b.style.transform = 'translateY(0)'; b.style.boxShadow = '0 2px 8px rgba(66,133,244,0.15)'; } }}>
                  {pdfLoading
                    ? <i className="pi pi-spin pi-spinner" style={{ fontSize: '11px' }} />
                    : <>
                        <i className="pi pi-download" style={{ fontSize: '11px' }} />
                        <svg width="11" height="11" viewBox="0 0 87.3 78" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, opacity: 0.85 }}>
                          <path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3L27.5 53H0c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/>
                          <path d="M43.65 25L29.9 1.2C28.55.4 27 0 25.45 0c-1.55 0-3.1.4-4.5 1.2L6.6 11.55 23.5 41z" fill="#00ac47"/>
                          <path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5H59.8l5.65 9.5z" fill="#ea4335"/>
                          <path d="M43.65 25L57.4 1.2C56 .4 54.45 0 52.9 0H34.4c-1.55 0-3.1.4-4.5 1.2z" fill="#00832d"/>
                          <path d="M59.8 53H27.5L13.75 76.8c1.4.8 2.95 1.2 4.5 1.2h50.3c1.55 0 3.1-.4 4.5-1.2z" fill="#2684fc"/>
                          <path d="M73.4 26.5L60.1 11.55 46.35 25l20.2 35H87.3c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/>
                        </svg>
                      </>
                  }
                  {downloadStep === 'building' ? 'Generating…' : downloadStep === 'uploading' ? 'Uploading…' : 'Download PDF'}
                </button>
              </div>
            </div>

            {/* Line Items */}
            <SectionBlock title="Line Items" icon="pi-list" color="#00E5A0">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>

                {/* Column headers */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '16px 1fr 54px 104px 112px 28px',
                  gap: '6px', padding: '5px 8px',
                  background: 'rgba(0,229,160,0.04)', borderRadius: '8px',
                  border: '1px solid rgba(0,229,160,0.08)',
                }}>
                  {['#', 'Description', 'Qty', 'Rate', 'Amount', ''].map((h, hi) => (
                    <div key={hi} style={{
                      fontSize: '9px', color: 'rgba(255,255,255,0.32)', fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.07em',
                      textAlign: hi >= 2 && hi <= 4 ? 'right' : 'left',
                    }}>{h}</div>
                  ))}
                </div>

                {/* Item rows */}
                <AnimatePresence>
                  {items.map((item, itemIdx) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.18 }}
                      style={{
                        display: 'grid', gridTemplateColumns: '16px 1fr 54px 104px 112px 28px',
                        gap: '6px', alignItems: 'center',
                        padding: '5px 8px',
                        borderRadius: '9px',
                        background: itemIdx % 2 === 0 ? 'rgba(255,255,255,0.018)' : 'transparent',
                        border: '1px solid transparent',
                        transition: 'border-color 0.15s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(0,229,160,0.1)')}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = 'transparent')}
                    >
                      {/* Row number */}
                      <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.2)', fontWeight: 600, textAlign: 'center', userSelect: 'none' }}>
                        {itemIdx + 1}
                      </div>
                      <input
                        value={item.description}
                        onChange={e => updateItem(item.id, 'description', e.target.value)}
                        placeholder={`Item ${itemIdx + 1} description`}
                        style={{ ...inputStyle, fontSize: '12px', padding: '6px 10px' }}
                        onFocus={e => (e.currentTarget.style.borderColor = 'rgba(0,229,160,0.45)')}
                        onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
                      />
                      <input
                        type="number" min={0}
                        value={item.qty}
                        onChange={e => updateItem(item.id, 'qty', Math.max(0, Number(e.target.value)))}
                        style={{ ...inputStyle, fontSize: '12px', padding: '6px 6px', textAlign: 'right' }}
                        onFocus={e => (e.currentTarget.style.borderColor = 'rgba(0,229,160,0.45)')}
                        onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
                      />
                      <input
                        type="number" min={0} step={0.01}
                        value={item.rate}
                        onChange={e => updateItem(item.id, 'rate', Math.max(0, Number(e.target.value)))}
                        style={{ ...inputStyle, fontSize: '12px', padding: '6px 6px', textAlign: 'right' }}
                        onFocus={e => (e.currentTarget.style.borderColor = 'rgba(0,229,160,0.45)')}
                        onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
                      />
                      {/* Amount chip */}
                      <div style={{
                        fontSize: '11px', fontWeight: 700, textAlign: 'right',
                        padding: '4px 8px', borderRadius: '6px',
                        background: item.qty * item.rate > 0 ? 'rgba(0,229,160,0.08)' : 'transparent',
                        color: item.qty * item.rate > 0 ? '#00E5A0' : 'rgba(255,255,255,0.18)',
                        border: item.qty * item.rate > 0 ? '1px solid rgba(0,229,160,0.18)' : '1px solid transparent',
                        transition: 'all 0.2s', whiteSpace: 'nowrap',
                      }}>
                        {fmt(item.qty * item.rate)}
                      </div>
                      {/* Delete */}
                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={items.length <= 1}
                        title="Remove item"
                        style={{
                          width: '28px', height: '28px', borderRadius: '7px',
                          border: '1px solid rgba(255,77,77,0.18)', background: 'rgba(255,77,77,0.04)',
                          color: items.length <= 1 ? 'rgba(255,100,100,0.2)' : 'rgba(255,100,100,0.5)',
                          cursor: items.length <= 1 ? 'not-allowed' : 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'all 0.15s', flexShrink: 0,
                        }}
                        onMouseEnter={e => { if (items.length > 1) { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,77,77,0.2)'; b.style.color = '#FF5555'; b.style.borderColor = 'rgba(255,77,77,0.5)'; b.style.boxShadow = '0 0 8px rgba(255,77,77,0.2)'; }}}
                        onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,77,77,0.04)'; b.style.color = items.length <= 1 ? 'rgba(255,100,100,0.2)' : 'rgba(255,100,100,0.5)'; b.style.borderColor = 'rgba(255,77,77,0.18)'; b.style.boxShadow = 'none'; }}
                      >
                        <i className="pi pi-times" style={{ fontSize: '9px' }} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Add Line Item */}
                <button
                  onClick={addItem}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
                    padding: '9px', borderRadius: '9px', width: '100%', marginTop: '2px',
                    border: '1.5px dashed rgba(0,229,160,0.25)', background: 'transparent',
                    color: '#00E5A0', cursor: 'pointer', fontSize: '11px', fontWeight: 700,
                    transition: 'all 0.2s', letterSpacing: '0.02em',
                  }}
                  onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(0,229,160,0.55)'; b.style.background = 'rgba(0,229,160,0.06)'; b.style.boxShadow = '0 0 12px rgba(0,229,160,0.08)'; }}
                  onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(0,229,160,0.25)'; b.style.background = 'transparent'; b.style.boxShadow = 'none'; }}
                >
                  <i className="pi pi-plus" style={{ fontSize: '10px' }} />
                  Add Line Item
                  <span style={{ fontSize: '9px', opacity: 0.45, fontWeight: 400 }}>({items.length} item{items.length !== 1 ? 's' : ''})</span>
                </button>

                {/* Totals panel */}
                <div style={{
                  display: 'flex', flexDirection: 'column',
                  borderRadius: '12px', overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.08)',
                  marginTop: '6px',
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 14px', background: 'rgba(255,255,255,0.022)' }}>
                    <TotalRow label="Subtotal" value={fmt(subtotal)} />
                    {discount > 0 && <TotalRow label={`Discount (${discount}%)`} value={`−${fmt(discountAmt)}`} color="#FFB347" />}
                    <TotalRow label={`Tax (${taxRate}%)`} value={fmt(taxAmt)} />
                  </div>
                  {/* Total Due — accent strip */}
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '12px 14px',
                    background: 'linear-gradient(135deg, rgba(255,60,172,0.1), rgba(120,75,160,0.14))',
                    borderTop: '1px solid rgba(255,60,172,0.15)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <span style={{ fontWeight: 700, fontSize: '13px', color: '#fff' }}>Total Due</span>
                      <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', fontWeight: 400 }}>{currency?.code ?? ''}</span>
                    </div>
                    <span style={{
                      fontWeight: 900, fontSize: '20px',
                      background: 'linear-gradient(135deg, #FF3CAC, #784BA0)',
                      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                    }}>{fmt(total)}</span>
                  </div>
                </div>

              </div>
            </SectionBlock>

            {/* A4 Invoice Preview — zoom-scaled to fit column */}
            <div style={{ width: '100%', paddingBottom: '8px' }}>
              <div style={{ width: '100%' }}>
                <InvoicePreview
                  logoUrl={logoUrl}
                  company={company}
                  client={client}
                  invoiceNo={invoiceNo}
                  invoiceDate={invoiceDate}
                  dueDate={dueDate}
                  paymentTerms={paymentTerms}
                  currency={currency}
                  items={items}
                  subtotal={subtotal}
                  discountAmt={discountAmt}
                  taxAmt={taxAmt}
                  total={total}
                  taxRate={taxRate}
                  discount={discount}
                  notes={notes}
                  fmt={fmt}
                  printRef={printRef}
                  headerRef={headerRef}
                />
              </div>
            </div>

          </div>{/* ══ END RIGHT PREVIEW ══ */}

        </div>{/* ══ END 3-COLUMN WRAPPER ══ */}

      </motion.div>


    </div>
  );
};
