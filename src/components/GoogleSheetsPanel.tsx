import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ─── Types ────────────────────────────────────────────────────────────────────
interface SheetTab { title: string; sheetId: number; index: number }
interface SheetData { headers: string[]; rows: string[][] }
interface SavedConnection {
  id: string;
  name: string;
  spreadsheetId: string;
  apiKeyMasked: string;
  lastFetched: string;
  rowCount: number;
  sheetCount: number;
}

// ─── Utilities ────────────────────────────────────────────────────────────────
const extractId = (input: string): string => {
  const match = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : input.trim();
};

const nanoid = () => Math.random().toString(36).slice(2, 10);

// Parse CSV or TSV to 2D array
const parseDelimited = (raw: string): string[][] => {
  const delimiter = raw.includes('\t') ? '\t' : ',';
  const result: string[][] = [];
  let row: string[] = [], cell = '', inQ = false;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (c === '"') {
      if (inQ && raw[i + 1] === '"') { cell += '"'; i++; }
      else inQ = !inQ;
    } else if (c === delimiter && !inQ) {
      row.push(cell); cell = '';
    } else if ((c === '\r' || c === '\n') && !inQ) {
      if (c === '\r' && raw[i + 1] === '\n') i++;
      row.push(cell); if (row.some(v => v !== '')) result.push(row);
      row = []; cell = '';
    } else cell += c;
  }
  row.push(cell);
  if (row.some(v => v !== '')) result.push(row);
  return result;
};

// ─── API helpers ──────────────────────────────────────────────────────────────
const getSheetMeta = async (id: string, key: string) => {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${id}?key=${encodeURIComponent(key)}&fields=properties.title,sheets.properties`,
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `HTTP ${res.status} — check your API key and Sheet ID`);
  }
  const d = await res.json();
  return {
    title: d.properties?.title ?? 'Untitled',
    sheets: (d.sheets ?? []).map((s: any) => ({
      title: s.properties?.title ?? 'Sheet',
      sheetId: s.properties?.sheetId,
      index: s.properties?.index,
    })) as SheetTab[],
  };
};

const fetchSheetValues = async (id: string, sheetName: string, range: string, key: string): Promise<SheetData> => {
  const fullRange = encodeURIComponent(`${sheetName}!${range}`);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${fullRange}?key=${encodeURIComponent(key)}`,
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `HTTP ${res.status}`);
  }
  const d = await res.json();
  const values: string[][] = d.values ?? [];
  if (values.length === 0) return { headers: [], rows: [] };
  return { headers: values[0].map(h => String(h)), rows: values.slice(1) };
};

// Fetch public sheet without API key via gviz endpoint
const fetchPublicSheet = async (id: string, sheetName?: string): Promise<SheetData> => {
  const sheetParam = sheetName ? `&sheet=${encodeURIComponent(sheetName)}` : '';
  const url = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:json${sheetParam}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Sheet not accessible. Make sure it\'s shared as "Anyone with the link can view".');
  const text = await res.text();
  const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*?)\);?\s*$/);
  if (!match) throw new Error('Unexpected response. The sheet may not be public or published.');
  const data = JSON.parse(match[1]);
  const cols = data.table?.cols ?? [];
  const rowsRaw = data.table?.rows ?? [];
  const headers = cols.map((c: any) => c.label || c.id || '');
  const rows = rowsRaw.map((r: any) =>
    (r.c ?? []).map((cell: any, ci: number) => {
      if (!cell) return '';
      const fmt = cell.f != null ? String(cell.f) : '';
      const val = cell.v != null ? String(cell.v) : '';
      return fmt || val;
    })
  );
  return { headers, rows };
};

// ─── Component ────────────────────────────────────────────────────────────────
export const GoogleSheetsPanel: React.FC = () => {
  // Connection form
  const [mode,       setMode]       = useState<'api' | 'public' | 'paste'>('api');
  const [urlInput,   setUrlInput]   = useState('');
  const [apiKey,     setApiKey]     = useState(() => localStorage.getItem('gs-api-key') ?? '');
  const [showKey,    setShowKey]    = useState(false);
  const [rangeInput, setRangeInput] = useState('A1:Z1000');
  const [pasteText,  setPasteText]  = useState('');

  // Loaded state
  const [data,          setData]         = useState<SheetData | null>(null);
  const [tabs,          setTabs]         = useState<SheetTab[]>([]);
  const [activeTabIdx,  setActiveTabIdx] = useState(0);
  const [spreadTitle,   setSpreadTitle]  = useState('');
  const [loading,       setLoading]      = useState(false);
  const [error,         setError]        = useState('');
  const [successMsg,    setSuccessMsg]   = useState('');

  // Table UI
  const [search,        setSearch]       = useState('');
  const [sortCol,       setSortCol]      = useState(-1);
  const [sortAsc,       setSortAsc]      = useState(true);
  const [copiedCell,    setCopiedCell]   = useState<string | null>(null);
  const [searchFocused, setSearchFocused]= useState(false);
  const [showDlMenu,    setShowDlMenu]   = useState(false);
  const dlRef = useRef<HTMLDivElement>(null);

  // Close download menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dlRef.current && !dlRef.current.contains(e.target as Node)) setShowDlMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Saved connections
  const [saved, setSaved] = useState<SavedConnection[]>(() => {
    try { return JSON.parse(localStorage.getItem('gs-saved') ?? '[]'); } catch { return []; }
  });
  const [showSaved, setShowSaved] = useState(false);
  const [showHelp,  setShowHelp]  = useState(false);

  // ── Fetch ────────────────────────────────────────────────────────────────────
  const persistConnection = useCallback((spreadsheetId: string, title: string, key: string, rowCount: number, sheetCount: number) => {
    const maskedKey = key ? `${key.slice(0, 8)}…${key.slice(-4)}` : '';
    const conn: SavedConnection = {
      id: nanoid(), name: title, spreadsheetId,
      apiKeyMasked: maskedKey, lastFetched: new Date().toLocaleString(),
      rowCount, sheetCount,
    };
    setSaved(prev => {
      const deduped = prev.filter(c => c.spreadsheetId !== spreadsheetId);
      const next = [conn, ...deduped].slice(0, 10);
      localStorage.setItem('gs-saved', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleFetch = useCallback(async (overrideSheetName?: string, overrideId?: string) => {
    const id = overrideId ?? extractId(urlInput);
    if (!id) { setError('Enter a valid Google Sheet URL or Spreadsheet ID'); return; }
    setLoading(true); setError(''); setSuccessMsg(''); setData(null); setTabs([]);

    try {
      if (mode === 'api') {
        if (!apiKey.trim()) { setError('API key is required for this mode'); setLoading(false); return; }
        localStorage.setItem('gs-api-key', apiKey);
        const meta = await getSheetMeta(id, apiKey);
        setTabs(meta.sheets); setSpreadTitle(meta.title);
        const sheetName = overrideSheetName ?? meta.sheets[0]?.title ?? 'Sheet1';
        const idx = meta.sheets.findIndex(s => s.title === sheetName);
        setActiveTabIdx(idx >= 0 ? idx : 0);
        const result = await fetchSheetValues(id, sheetName, rangeInput, apiKey);
        setData(result);
        setSuccessMsg(`"${meta.title}" · ${meta.sheets.length} sheet${meta.sheets.length !== 1 ? 's' : ''} · ${result.rows.length} rows · ${result.headers.length} columns`);
        persistConnection(id, meta.title, apiKey, result.rows.length, meta.sheets.length);
      } else {
        // Public / gviz
        const result = await fetchPublicSheet(id, overrideSheetName);
        setData(result); setTabs([]); setSpreadTitle('Public Sheet');
        setSuccessMsg(`Loaded ${result.rows.length} rows · ${result.headers.length} columns`);
        persistConnection(id, 'Public Sheet', '', result.rows.length, 1);
      }
    } catch (e: any) {
      setError(e.message ?? 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [mode, urlInput, apiKey, rangeInput, persistConnection]);

  const handleTabSwitch = async (tab: SheetTab, idx: number) => {
    if (idx === activeTabIdx) return;
    setActiveTabIdx(idx); setSearch('');
    const id = extractId(urlInput);
    setLoading(true); setError('');
    try {
      const result = await fetchSheetValues(id, tab.title, rangeInput, apiKey);
      setData(result);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handlePasteImport = () => {
    if (!pasteText.trim()) { setError('Paste some CSV or TSV data first'); return; }
    const parsed = parseDelimited(pasteText.trim());
    if (parsed.length < 1) { setError('Could not parse the pasted data'); return; }
    const headers = parsed[0].map(h => String(h));
    const rows = parsed.slice(1).filter(r => r.some(c => c.trim()));
    setData({ headers, rows }); setTabs([]); setSpreadTitle('Pasted Data');
    setError(''); setSuccessMsg(`Imported ${rows.length} rows · ${headers.length} columns`);
  };

  // ── Table processing ─────────────────────────────────────────────────────────
  const { filteredRows, visibleHeaders } = useMemo(() => {
    if (!data) return { filteredRows: [], visibleHeaders: [] };
    const q = search.toLowerCase().trim();
    let rows = q
      ? data.rows.filter(r => r.some(c => c.toLowerCase().includes(q)))
      : [...data.rows];
    if (sortCol >= 0) {
      rows = [...rows].sort((a, b) => {
        const va = a[sortCol] ?? '', vb = b[sortCol] ?? '';
        const na = Number(va), nb = Number(vb);
        if (!isNaN(na) && !isNaN(nb)) return sortAsc ? na - nb : nb - na;
        return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      });
    }
    return { filteredRows: rows, visibleHeaders: data.headers };
  }, [data, search, sortCol, sortAsc]);

  const handleSortCol = (idx: number) => {
    if (sortCol === idx) setSortAsc(p => !p);
    else { setSortCol(idx); setSortAsc(true); }
  };

  const handleCopyCell = (val: string, key: string) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedCell(key);
    setTimeout(() => setCopiedCell(null), 1400);
  };

  // ── Downloads ────────────────────────────────────────────────────────────────
  const base = (spreadTitle || 'sheet').toLowerCase().replace(/\s+/g, '-');

  const dlJSON = () => {
    const arr = filteredRows.map(r => {
      const obj: Record<string, string> = {};
      visibleHeaders.forEach((h, i) => { obj[h || `col_${i}`] = r[i] ?? ''; });
      return obj;
    });
    const blob = new Blob([JSON.stringify(arr, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `${base}.json`; a.click(); setShowDlMenu(false);
  };

  const dlCSV = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [visibleHeaders.map(esc).join(','), ...filteredRows.map(r => visibleHeaders.map((_, i) => esc(r[i] ?? '')).join(','))];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `${base}.csv`; a.click(); setShowDlMenu(false);
  };

  const dlExcel = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([visibleHeaders, ...filteredRows]);
    XLSX.utils.book_append_sheet(wb, ws, spreadTitle || 'Sheet');
    XLSX.writeFile(wb, `${base}.xlsx`); setShowDlMenu(false);
  };

  const dlPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(13); doc.text(spreadTitle || 'Sheet Data', 14, 15);
    doc.setFontSize(9); doc.setTextColor(130);
    doc.text(`${filteredRows.length} rows · exported by InnoScript DataHub`, 14, 22);
    autoTable(doc, {
      startY: 28,
      head: [visibleHeaders.length ? visibleHeaders : ['Data']],
      body: filteredRows.slice(0, 500),
      styles: { fontSize: 7, cellPadding: 2, overflow: 'linebreak' },
      headStyles: { fillColor: [30, 100, 220], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 248, 255] },
    });
    doc.save(`${base}.pdf`); setShowDlMenu(false);
  };

  const DL_OPTIONS = [
    { label: 'JSON',  icon: 'pi pi-code',     color: '#FFB400', fn: dlJSON  },
    { label: 'CSV',   icon: 'pi pi-list',     color: '#00D2FF', fn: dlCSV   },
    { label: 'Excel', icon: 'pi pi-table',    color: '#00E5A0', fn: dlExcel },
    { label: 'PDF',   icon: 'pi pi-file-pdf', color: '#FF3CAC', fn: dlPDF   },
  ];

  // ── Shared styles ─────────────────────────────────────────────────────────────
  const inputStyle: React.CSSProperties = {
    width: '100%', height: '36px', borderRadius: '9px', boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff', fontSize: '12px', padding: '0 12px', outline: 'none',
    fontFamily: 'JetBrains Mono, Fira Code, monospace',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  };
  const labelStyle: React.CSSProperties = {
    color: 'rgba(255,255,255,0.35)', fontSize: '10px', fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '5px', display: 'block',
  };
  const tabBtn = (active: boolean, color = '#1E64DC'): React.CSSProperties => ({
    padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px',
    fontWeight: active ? 700 : 500, transition: 'all 0.15s',
    background: active ? `${color}20` : 'transparent',
    color: active ? color : 'rgba(255,255,255,0.4)',
    borderBottom: active ? `2px solid ${color}` : '2px solid transparent',
  });

  const ACCENT = '#1E64DC';

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Connection panel ── */}
      <div style={{
        padding: '16px 20px 14px', flexShrink: 0,
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(4,8,18,0.6)',
      }}>

        {/* Mode tabs */}
        <div style={{ display: 'flex', gap: '2px', marginBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {[
            { key: 'api',    label: '🔑 API Key',     subtitle: 'Full access'       },
            { key: 'public', label: '🔓 Public Sheet', subtitle: 'No key needed'     },
            { key: 'paste',  label: '📋 Paste CSV',    subtitle: 'Offline / manual'  },
          ].map(t => (
            <button key={t.key} onClick={() => { setMode(t.key as any); setError(''); setSuccessMsg(''); }}
              style={tabBtn(mode === t.key, ACCENT)}>
              {t.label}
              <span style={{ marginLeft: '5px', fontSize: '10px', opacity: 0.55 }}>{t.subtitle}</span>
            </button>
          ))}
          <div style={{ flex: 1 }} />
          {/* Help toggle */}
          <button onClick={() => setShowHelp(p => !p)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: showHelp ? ACCENT : 'rgba(255,255,255,0.25)', fontSize: '11px', padding: '0 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <i className="pi pi-info-circle" style={{ fontSize: '12px' }} /> Help
          </button>
          {/* Saved */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowSaved(p => !p)}
              style={{ background: showSaved ? `${ACCENT}18` : 'none', border: showSaved ? `1px solid ${ACCENT}40` : '1px solid transparent', cursor: 'pointer', color: showSaved ? ACCENT : 'rgba(255,255,255,0.3)', fontSize: '11px', padding: '4px 10px', borderRadius: '7px', display: 'flex', alignItems: 'center', gap: '5px', transition: 'all 0.15s' }}>
              <i className="pi pi-history" style={{ fontSize: '11px' }} />
              Recent
              {saved.length > 0 && <span style={{ background: ACCENT, color: '#fff', borderRadius: '9px', fontSize: '9px', fontWeight: 700, padding: '1px 5px' }}>{saved.length}</span>}
            </button>
            <AnimatePresence>
              {showSaved && saved.length > 0 && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                  style={{ position: 'absolute', right: 0, top: '110%', zIndex: 50, minWidth: '320px', background: 'rgba(6,14,30,0.98)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '8px', boxShadow: '0 16px 50px rgba(0,0,0,0.7)' }}>
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '4px 8px 8px' }}>Recent Connections</div>
                  {saved.map(c => (
                    <button key={c.id} onClick={() => { setUrlInput(c.spreadsheetId); setShowSaved(false); }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '2px', width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: 'transparent', textAlign: 'left', transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = `${ACCENT}12`)}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ color: '#fff', fontSize: '12px', fontWeight: 600 }}>{c.name}</div>
                      <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', fontFamily: 'monospace' }}>{c.spreadsheetId.slice(0, 24)}… · {c.rowCount} rows · {c.lastFetched}</div>
                    </button>
                  ))}
                  <button onClick={() => { setSaved([]); localStorage.removeItem('gs-saved'); setShowSaved(false); }}
                    style={{ width: '100%', marginTop: '4px', padding: '6px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: 'transparent', color: '#F7768E', fontSize: '11px', textAlign: 'center', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(247,118,142,0.08)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >Clear history</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Help box */}
        <AnimatePresence>
          {showHelp && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', marginBottom: '12px' }}>
              <div style={{ background: `${ACCENT}10`, border: `1px solid ${ACCENT}30`, borderRadius: '10px', padding: '12px 14px', fontSize: '11px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>
                {mode === 'api' && <>
                  <strong style={{ color: '#7DCFFF' }}>API Key Mode:</strong> Uses Google Sheets API v4. Works with any sheet you have access to.<br />
                  <strong style={{ color: '#FFB400' }}>Get an API Key:</strong> Go to <span style={{ color: ACCENT }}>console.cloud.google.com</span> → APIs & Services → Credentials → Create API Key → restrict to "Google Sheets API".<br />
                  <strong style={{ color: '#00E5A0' }}>Sheet URL:</strong> Paste the full URL from your browser, e.g. <span style={{ fontFamily: 'monospace', color: '#9ECE6A' }}>https://docs.google.com/spreadsheets/d/1BxiM…/edit</span>
                </>}
                {mode === 'public' && <>
                  <strong style={{ color: '#7DCFFF' }}>Public Sheet Mode:</strong> No API key needed. Your sheet must be shared as <strong style={{ color: '#FFB400' }}>"Anyone with the link can view"</strong>.<br />
                  Set sharing: Share → Change → Anyone with the link → Viewer → Done.<br />
                  This uses Google's Visualization Query API (gviz) under the hood.
                </>}
                {mode === 'paste' && <>
                  <strong style={{ color: '#7DCFFF' }}>Paste Mode:</strong> Select all cells in Google Sheets (<span style={{ color: '#BB9AF7' }}>Ctrl+A</span>), copy (<span style={{ color: '#BB9AF7' }}>Ctrl+C</span>), then paste below.<br />
                  Supports both <strong style={{ color: '#FFB400' }}>CSV</strong> (comma-separated) and <strong style={{ color: '#FFB400' }}>TSV</strong> (tab-separated, default Google Sheets copy format).
                </>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── API Key / Public mode form ── */}
        {(mode === 'api' || mode === 'public') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px', alignItems: 'end' }}>
              <div>
                <label style={labelStyle}>Google Sheet URL or Spreadsheet ID</label>
                <input
                  value={urlInput}
                  onChange={e => setUrlInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleFetch()}
                  placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA… or just the ID"
                  style={inputStyle}
                />
              </div>
              <motion.button
                onClick={() => handleFetch()}
                disabled={loading}
                whileHover={!loading ? { scale: 1.03 } as React.CSSProperties : {}}
                whileTap={!loading ? { scale: 0.96 } : {}}
                style={{
                  height: '36px', padding: '0 22px', borderRadius: '9px', border: 'none',
                  background: loading ? 'rgba(30,100,220,0.12)' : `linear-gradient(135deg, ${ACCENT}, #6A5ACD)`,
                  color: loading ? 'rgba(255,255,255,0.35)' : '#fff',
                  fontSize: '12px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap',
                  boxShadow: loading ? 'none' : `0 2px 16px ${ACCENT}45`,
                  transition: 'all 0.2s',
                }}
              >
                {loading
                  ? <><i className="pi pi-spin pi-spinner" style={{ fontSize: '11px' }} /> Fetching…</>
                  : <><i className="pi pi-cloud-download" style={{ fontSize: '11px' }} /> Connect</>}
              </motion.button>
            </div>

            {mode === 'api' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Google Sheets API Key</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={e => setApiKey(e.target.value)}
                      placeholder="AIzaSy…"
                      style={{ ...inputStyle, paddingRight: '38px' }}
                    />
                    <button onClick={() => setShowKey(p => !p)}
                      style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: '12px', padding: 0 }}>
                      <i className={`pi ${showKey ? 'pi-eye-slash' : 'pi-eye'}`} />
                    </button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Range (optional)</label>
                  <input
                    value={rangeInput}
                    onChange={e => setRangeInput(e.target.value)}
                    placeholder="A1:Z1000"
                    style={inputStyle}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Paste mode ── */}
        {mode === 'paste' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <label style={labelStyle}>Paste CSV or TSV data (first row = headers)</label>
              <textarea
                value={pasteText}
                onChange={e => setPasteText(e.target.value)}
                placeholder="Name&#9;Age&#9;City&#10;Alice&#9;28&#9;Yangon&#10;Bob&#9;34&#9;Mandalay"
                style={{
                  ...inputStyle, height: '90px', resize: 'vertical', padding: '10px 12px',
                  lineHeight: 1.5, fontFamily: 'JetBrains Mono, monospace',
                }}
              />
            </div>
            <motion.button
              onClick={handlePasteImport}
              whileHover={{ scale: 1.02 } as React.CSSProperties} whileTap={{ scale: 0.97 }}
              style={{
                alignSelf: 'flex-start', height: '36px', padding: '0 22px', borderRadius: '9px', border: 'none',
                background: `linear-gradient(135deg, ${ACCENT}, #6A5ACD)`,
                color: '#fff', fontSize: '12px', fontWeight: 700, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px',
                boxShadow: `0 2px 14px ${ACCENT}40`,
              }}
            >
              <i className="pi pi-table" style={{ fontSize: '11px' }} /> Import Data
            </motion.button>
          </div>
        )}

        {/* Status messages */}
        <AnimatePresence mode="wait">
          {(error || successMsg) && (
            <motion.div
              key={error ? 'err' : 'ok'}
              initial={{ opacity: 0, y: -6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              style={{ marginTop: '10px', overflow: 'hidden' }}
            >
              <div style={{
                display: 'flex', alignItems: 'flex-start', gap: '8px',
                padding: '10px 14px', borderRadius: '9px',
                background: error ? 'rgba(247,118,142,0.08)' : 'rgba(0,229,160,0.08)',
                border: `1px solid ${error ? 'rgba(247,118,142,0.3)' : 'rgba(0,229,160,0.25)'}`,
              }}>
                <i className={`pi ${error ? 'pi-exclamation-circle' : 'pi-check-circle'}`}
                  style={{ color: error ? '#F7768E' : '#00E5A0', fontSize: '13px', marginTop: '1px', flexShrink: 0 }} />
                <span style={{ color: error ? '#F7768E' : '#00E5A0', fontSize: '12px', lineHeight: 1.5, flex: 1 }}>
                  {error || successMsg}
                </span>
                <button onClick={() => { setError(''); setSuccessMsg(''); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', fontSize: '11px', padding: 0, flexShrink: 0 }}>✕</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Sheet tabs (multi-sheet, API mode) ── */}
      {tabs.length > 1 && (
        <div style={{
          display: 'flex', gap: '2px', padding: '0 20px', flexShrink: 0,
          borderBottom: '1px solid rgba(255,255,255,0.05)', overflowX: 'auto', scrollbarWidth: 'none',
          background: 'rgba(4,8,18,0.4)',
        }}>
          {tabs.map((tab, idx) => (
            <button
              key={tab.sheetId}
              onClick={() => handleTabSwitch(tab, idx)}
              style={{
                padding: '8px 14px', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
                borderBottom: idx === activeTabIdx ? `2px solid ${ACCENT}` : '2px solid transparent',
                background: idx === activeTabIdx ? `${ACCENT}10` : 'transparent',
                color: idx === activeTabIdx ? '#fff' : 'rgba(255,255,255,0.35)',
                fontSize: '12px', fontWeight: idx === activeTabIdx ? 700 : 400,
                transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: '5px',
              }}
              onMouseEnter={e => { if (idx !== activeTabIdx) (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.65)'; }}
              onMouseLeave={e => { if (idx !== activeTabIdx) (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.35)'; }}
            >
              <i className="pi pi-table" style={{ fontSize: '9px', opacity: 0.6 }} />
              {tab.title}
            </button>
          ))}
        </div>
      )}

      {/* ── Table toolbar ── */}
      {data && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 20px',
          flexShrink: 0, borderBottom: '1px solid rgba(255,255,255,0.05)',
          flexWrap: 'wrap',
        }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 200px', minWidth: '160px' }}>
            <i className="pi pi-search" style={{
              position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)',
              color: searchFocused ? ACCENT : 'rgba(255,255,255,0.25)',
              fontSize: '12px', pointerEvents: 'none', transition: 'color 0.2s',
            }} />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
              placeholder={`Search ${filteredRows.length} rows…`}
              style={{
                width: '100%', height: '33px', borderRadius: '8px', boxSizing: 'border-box',
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${searchFocused ? `${ACCENT}60` : 'rgba(255,255,255,0.09)'}`,
                color: '#fff', fontSize: '12px', paddingLeft: '30px', paddingRight: '10px',
                outline: 'none',
                boxShadow: searchFocused ? `0 0 0 3px ${ACCENT}18` : 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
            />
            {search && (
              <button onClick={() => setSearch('')}
                style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: '11px', padding: 0 }}>✕</button>
            )}
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 11px', borderRadius: '8px', background: `${ACCENT}10`, border: `1px solid ${ACCENT}25`, flexShrink: 0 }}>
            <i className="pi pi-table" style={{ color: ACCENT, fontSize: '11px' }} />
            <span style={{ color: ACCENT, fontSize: '12px', fontWeight: 700 }}>{filteredRows.length}</span>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>/ {data.rows.length} rows</span>
            <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '11px', margin: '0 2px' }}>·</span>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>{data.headers.length} cols</span>
          </div>

          {/* Download dropdown */}
          <div style={{ position: 'relative', flexShrink: 0 }} ref={dlRef}>
            <motion.button
              onClick={() => setShowDlMenu(p => !p)}
              whileHover={{ background: `${ACCENT}20` } as React.CSSProperties}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 13px', borderRadius: '8px', cursor: 'pointer',
                background: showDlMenu ? `${ACCENT}18` : `${ACCENT}0F`,
                border: `1px solid ${showDlMenu ? `${ACCENT}60` : `${ACCENT}30`}`,
                color: ACCENT, fontSize: '12px', fontWeight: 700,
                transition: 'all 0.2s',
              }}
            >
              <i className="pi pi-download" style={{ fontSize: '11px' }} />
              Export
              <i className={`pi pi-angle-${showDlMenu ? 'up' : 'down'}`} style={{ fontSize: '10px' }} />
            </motion.button>
            <AnimatePresence>
              {showDlMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  style={{
                    position: 'absolute', right: 0, top: '110%', zIndex: 50,
                    background: 'rgba(6,14,30,0.98)', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px', padding: '6px', minWidth: '160px',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.7)',
                  }}
                >
                  <div style={{ padding: '4px 8px 8px', color: 'rgba(255,255,255,0.25)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {search ? `${filteredRows.length} filtered rows` : `${data.rows.length} rows`}
                  </div>
                  {DL_OPTIONS.map(opt => (
                    <button key={opt.label} onClick={opt.fn}
                      style={{ display: 'flex', alignItems: 'center', gap: '9px', width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: 'transparent', color: 'rgba(255,255,255,0.7)', fontSize: '12px', transition: 'all 0.12s' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = `${opt.color}12`; (e.currentTarget as HTMLButtonElement).style.color = opt.color; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.7)'; }}
                    >
                      <i className={opt.icon} style={{ fontSize: '12px', color: opt.color }} />
                      Download {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Reload */}
          <button
            onClick={() => handleFetch(tabs[activeTabIdx]?.title)}
            disabled={loading || mode === 'paste'}
            title="Refresh data"
            style={{ height: '33px', width: '33px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', cursor: loading || mode === 'paste' ? 'not-allowed' : 'pointer', color: 'rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}
            onMouseEnter={e => { if (!loading && mode !== 'paste') { (e.currentTarget as HTMLButtonElement).style.borderColor = `${ACCENT}50`; (e.currentTarget as HTMLButtonElement).style.color = ACCENT; } }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.35)'; }}
          >
            <i className={`pi ${loading ? 'pi-spin pi-spinner' : 'pi-refresh'}`} style={{ fontSize: '12px' }} />
          </button>
        </div>
      )}

      {/* ── Data table ── */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
        {loading && !data && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flex: 1, flexDirection: 'column' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              style={{ width: '36px', height: '36px', borderRadius: '50%', border: `3px solid ${ACCENT}25`, borderTop: `3px solid ${ACCENT}` }} />
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px' }}>Connecting to Google Sheets…</span>
          </div>
        )}

        {!data && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '16px', padding: '40px' }}>
            {/* Big icon */}
            <div style={{ width: '72px', height: '72px', borderRadius: '20px', background: `${ACCENT}12`, border: `1px solid ${ACCENT}28`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="pi pi-file-excel" style={{ color: ACCENT, fontSize: '28px' }} />
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px', fontWeight: 600, margin: '0 0 6px' }}>Connect your Google Sheet</p>
              <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px', margin: 0, maxWidth: '380px', lineHeight: 1.6 }}>
                Enter a Sheet URL above and click <strong style={{ color: ACCENT }}>Connect</strong> to browse, search, sort, and export your Google Sheets data directly in the portal.
              </p>
            </div>
            {/* Quick example */}
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px', padding: '12px 16px', maxWidth: '420px', width: '100%' }}>
              <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Example Sheet URL</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#9ECE6A', wordBreak: 'break-all' }}>
                https://docs.google.com/spreadsheets/d/<span style={{ color: '#7DCFFF' }}>1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms</span>/edit
              </div>
            </div>
          </div>
        )}

        {data && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Table header */}
            {visibleHeaders.length > 0 && (
              <div style={{
                display: 'grid', gridTemplateColumns: `40px repeat(${visibleHeaders.length}, minmax(100px, 1fr))`,
                padding: '7px 20px', flexShrink: 0,
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.015)', overflowX: 'hidden',
              }}>
                <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px', textAlign: 'center', userSelect: 'none' }}>#</div>
                {visibleHeaders.map((h, idx) => (
                  <div key={idx} onClick={() => handleSortCol(idx)}
                    style={{ color: sortCol === idx ? ACCENT : 'rgba(255,255,255,0.35)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', cursor: 'pointer', userSelect: 'none', display: 'flex', alignItems: 'center', gap: '3px', overflow: 'hidden' }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h || `Col ${idx + 1}`}</span>
                    <span style={{ opacity: sortCol === idx ? 1 : 0.3, fontSize: '10px', flexShrink: 0 }}>{sortCol === idx ? (sortAsc ? '↑' : '↓') : '↕'}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Table rows */}
            <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', scrollbarWidth: 'thin', scrollbarColor: `${ACCENT}25 transparent` }}>
              {filteredRows.length === 0 && !loading && (
                <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.25)', fontSize: '13px' }}>
                  {search ? `No rows match "${search}"` : 'No data found in this range'}
                </div>
              )}
              {filteredRows.map((row, ri) => (
                <div
                  key={ri}
                  style={{
                    display: 'grid', gridTemplateColumns: `40px repeat(${visibleHeaders.length}, minmax(100px, 1fr))`,
                    padding: '6px 20px', borderBottom: '1px solid rgba(255,255,255,0.03)',
                    alignItems: 'center', minWidth: 'max-content',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(30,100,220,0.05)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  {/* Row number */}
                  <div style={{ color: 'rgba(255,255,255,0.15)', fontSize: '11px', textAlign: 'center', userSelect: 'none' }}>{ri + 1}</div>
                  {visibleHeaders.map((_, ci) => {
                    const cellVal = row[ci] ?? '';
                    const cellKey = `${ri}-${ci}`;
                    const isCopied = copiedCell === cellKey;
                    return (
                      <div
                        key={ci}
                        onClick={() => handleCopyCell(cellVal, cellKey)}
                        title={`${cellVal} (click to copy)`}
                        style={{
                          fontSize: '12px', color: isCopied ? '#00E5A0' : 'rgba(255,255,255,0.65)',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          cursor: 'pointer', padding: '2px 6px', borderRadius: '5px',
                          background: isCopied ? 'rgba(0,229,160,0.08)' : 'transparent',
                          border: isCopied ? '1px solid rgba(0,229,160,0.25)' : '1px solid transparent',
                          transition: 'all 0.15s', maxWidth: '300px',
                        }}
                      >
                        {isCopied ? '✓ Copied' : cellVal}
                      </div>
                    );
                  })}
                </div>
              ))}
              <div style={{ height: '20px' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};