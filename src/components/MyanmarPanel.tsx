import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MYANMAR_STATE_COLORS } from './myanmar-data';

const ACCENT = '#FF6B35';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface MyanmarSheetData {
  headers: string[];
  rows: string[][];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function detectFilterCol(headers: string[]): number {
  const keywords = ['stateregion', 'state/region', 'stateandregion', 'state', 'region',
    'division', 'province', 'တိုင်', 'ပြည်နယ်', 'stateorregion'];
  const norm = (s: string) => s.toLowerCase().replace(/[\s/_-]/g, '');
  for (const kw of keywords) {
    const i = headers.findIndex(h => norm(h).includes(kw));
    if (i >= 0) return i;
  }
  // Fallback: first column whose unique values are between 5 and 30 (categorical)
  for (let i = 0; i < headers.length; i++) {
    const uniq = new Set<string>();
    // (rows not available here — caller handles this fallback if needed)
    void uniq;
  }
  return -1;
}

// ─── Component ────────────────────────────────────────────────────────────────
export const MyanmarPanel: React.FC<{
  sheetData: MyanmarSheetData | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
  activeFilter: string;
  onFilterChange: (s: string) => void;
}> = ({ sheetData, loading, error, onRetry, activeFilter, onFilterChange }) => {
  const [search,        setSearch]        = useState('');
  const [sortCol,       setSortCol]       = useState(-1);
  const [sortAsc,       setSortAsc]       = useState(true);
  const [copied,        setCopied]        = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [showDlMenu,    setShowDlMenu]    = useState(false);
  const dlRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (dlRef.current && !dlRef.current.contains(e.target as Node)) setShowDlMenu(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // ── Derived from sheet ───────────────────────────────────────────────────────
  const { headers, rows, filterColIdx, filterOptions } = useMemo(() => {
    if (!sheetData) return { headers: [] as string[], rows: [] as string[][], filterColIdx: -1, filterOptions: [] as string[] };
    const { headers, rows } = sheetData;
    let filterColIdx = detectFilterCol(headers);
    // Fallback: find first column with 3–25 unique values
    if (filterColIdx < 0) {
      for (let i = 0; i < headers.length; i++) {
        const uniq = new Set(rows.map(r => r[i]).filter(Boolean));
        if (uniq.size >= 3 && uniq.size <= 25) { filterColIdx = i; break; }
      }
    }
    const filterOptions = filterColIdx >= 0
      ? Array.from(new Set(rows.map(r => r[filterColIdx]).filter(Boolean))).sort()
      : [];
    return { headers, rows, filterColIdx, filterOptions };
  }, [sheetData]);

  // ── Filtered + sorted rows ───────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return rows
      .filter(row => {
        const fm = filterColIdx < 0 || activeFilter === 'All' || row[filterColIdx] === activeFilter;
        const sm = !q || row.some(cell => (cell ?? '').toLowerCase().includes(q));
        return fm && sm;
      })
      .sort((a, b) => {
        if (sortCol < 0) return 0;
        const va = a[sortCol] ?? '', vb = b[sortCol] ?? '';
        const na = parseFloat(va.replace(/[^0-9.-]/g, '')), nb = parseFloat(vb.replace(/[^0-9.-]/g, ''));
        if (!isNaN(na) && !isNaN(nb)) return sortAsc ? na - nb : nb - na;
        return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      });
  }, [rows, search, activeFilter, filterColIdx, sortCol, sortAsc]);

  const filterCounts = useMemo(() => {
    const c: Record<string, number> = { All: rows.length };
    filterOptions.forEach(opt => { c[opt] = rows.filter(r => r[filterColIdx] === opt).length; });
    return c;
  }, [rows, filterOptions, filterColIdx]);

  const handleSort = (i: number) => { if (sortCol === i) setSortAsc(p => !p); else { setSortCol(i); setSortAsc(true); } };
  const handleCopy = (val: string, key: string) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopied(key); setTimeout(() => setCopied(null), 1400);
  };

  // ── Downloads ────────────────────────────────────────────────────────────────
  const suffix = activeFilter === 'All' ? '' : `-${activeFilter.toLowerCase().replace(/\s+/g, '-')}`;
  const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const dlJSON = () => {
    const arr = filtered.map(row => Object.fromEntries(headers.map((h, i) => [h, row[i] ?? ''])));
    const blob = new Blob([JSON.stringify(arr, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `myanmar-administrative${suffix}.json`; a.click(); setShowDlMenu(false);
  };
  const dlCSV = () => {
    const lines = [headers.map(esc).join(','), ...filtered.map(r => headers.map((_, i) => esc(r[i] ?? '')).join(','))];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `myanmar-administrative${suffix}.csv`; a.click(); setShowDlMenu(false);
  };
  const dlExcel = () => {
    const ws = XLSX.utils.aoa_to_sheet([headers, ...filtered.map(r => headers.map((_, i) => r[i] ?? ''))]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Myanmar Administrative');
    XLSX.writeFile(wb, `myanmar-administrative${suffix}.xlsx`); setShowDlMenu(false);
  };
  const dlPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    const title = activeFilter === 'All' ? 'Myanmar Administrative Directory' : `Myanmar — ${activeFilter}`;
    doc.setFontSize(13); doc.text(title, 14, 15);
    doc.setFontSize(9); doc.setTextColor(120);
    doc.text(`${filtered.length.toLocaleString()} rows · InnoScript DataHub`, 14, 22);
    autoTable(doc, {
      startY: 28, head: [headers], body: filtered.slice(0, 2000).map(r => headers.map((_, i) => r[i] ?? '')),
      styles: { fontSize: 7, cellPadding: 2 },
      headStyles: { fillColor: [180, 60, 10], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [250, 246, 243] },
    });
    doc.save(`myanmar-administrative${suffix}.pdf`); setShowDlMenu(false);
  };

  const DL_OPTS = [
    { label: 'JSON',  icon: 'pi pi-code',     color: '#FFB400', fn: dlJSON  },
    { label: 'CSV',   icon: 'pi pi-list',     color: '#00D2FF', fn: dlCSV   },
    { label: 'Excel', icon: 'pi pi-table',    color: '#00E5A0', fn: dlExcel },
    { label: 'PDF',   icon: 'pi pi-file-pdf', color: '#FF3CAC', fn: dlPDF   },
  ];

  // ── Grid layout ──────────────────────────────────────────────────────────────
  const colW = headers.length <= 4 ? '1fr' : headers.length <= 7 ? 'minmax(110px,1fr)' : 'minmax(90px,1fr)';
  const gridCols = `48px ${headers.map(() => colW).join(' ')}`;

  // ── Loading state ────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        style={{ width: '40px', height: '40px', borderRadius: '50%', border: `3px solid ${ACCENT}22`, borderTop: `3px solid ${ACCENT}` }} />
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', margin: '0 0 6px', fontWeight: 600 }}>Loading Myanmar Administrative Data…</p>
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px', margin: 0 }}>Fetching live data from Google Sheets</p>
      </div>
    </div>
  );

  // ── Error state ──────────────────────────────────────────────────────────────
  if (error) return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '40px' }}>
      <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: 'rgba(247,118,142,0.1)', border: '1px solid rgba(247,118,142,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <i className="pi pi-exclamation-circle" style={{ color: '#F7768E', fontSize: '24px' }} />
      </div>
      <div style={{ textAlign: 'center', maxWidth: '440px' }}>
        <p style={{ color: '#F7768E', fontSize: '14px', margin: '0 0 8px', fontWeight: 600 }}>Failed to load Myanmar data</p>
        <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px', margin: '0 0 14px', lineHeight: 1.6 }}>{error}</p>
        <p style={{ color: 'rgba(255,255,255,0.22)', fontSize: '11px', margin: 0 }}>
          Ensure the sheet is shared as <strong style={{ color: '#FFB400' }}>"Anyone with the link can view"</strong>.
        </p>
      </div>
      <button onClick={onRetry}
        style={{ background: `${ACCENT}10`, border: `1px solid ${ACCENT}30`, color: ACCENT, borderRadius: '9px', padding: '8px 22px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px' }}>
        <i className="pi pi-refresh" /> Retry
      </button>
    </div>
  );

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Filter tabs ── */}
      {filterOptions.length > 0 && (
        <div style={{ display: 'flex', gap: '4px', padding: '8px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', overflowX: 'auto', scrollbarWidth: 'none', flexShrink: 0, alignItems: 'center' }}>
          <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', flexShrink: 0, marginRight: '4px' }}>
            {headers[filterColIdx] ?? 'Filter'}
          </span>
          {(['All', ...filterOptions] as string[]).map(opt => {
            const active = activeFilter === opt;
            const sc = MYANMAR_STATE_COLORS[opt] ?? { bg: `${ACCENT}08`, border: `${ACCENT}22`, text: ACCENT, dot: ACCENT };
            return (
              <button key={opt} onClick={() => onFilterChange(opt)}
                style={{ padding: '4px 10px', borderRadius: '7px', border: `1px solid ${active ? sc.border : 'rgba(255,255,255,0.07)'}`, background: active ? sc.bg : 'rgba(255,255,255,0.03)', color: active ? sc.text : 'rgba(255,255,255,0.35)', fontSize: '11px', fontWeight: active ? 700 : 400, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                {opt !== 'All' && <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: active ? sc.dot : 'rgba(255,255,255,0.2)', flexShrink: 0, display: 'inline-block' }} />}
                {opt === 'All' && <i className="pi pi-globe" style={{ fontSize: '10px' }} />}
                {opt}
                <span style={{ background: active ? `${sc.dot}22` : 'rgba(255,255,255,0.06)', color: active ? sc.text : 'rgba(255,255,255,0.28)', borderRadius: '4px', fontSize: '9px', fontWeight: 700, padding: '1px 4px' }}>
                  {filterCounts[opt] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Toolbar ── */}
      <div style={{ padding: '10px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0, flexWrap: 'wrap', background: 'rgba(255,255,255,0.01)' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: '160px' }}>
          <i className="pi pi-search" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: searchFocused ? ACCENT : 'rgba(255,255,255,0.22)', fontSize: '12px', pointerEvents: 'none', transition: 'color 0.2s' }} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
            placeholder={`Search across all ${headers.length} columns…`}
            style={{ width: '100%', height: '34px', borderRadius: '9px', background: 'rgba(255,255,255,0.05)', border: `1px solid ${searchFocused ? `${ACCENT}50` : 'rgba(255,255,255,0.09)'}`, color: '#fff', fontSize: '12px', paddingLeft: '32px', paddingRight: search ? '28px' : '10px', outline: 'none', boxSizing: 'border-box', boxShadow: searchFocused ? `0 0 0 3px ${ACCENT}14` : 'none', transition: 'all 0.2s' }} />
          {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: '11px', padding: 0 }}>✕</button>}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '8px', background: `${ACCENT}10`, border: `1px solid ${ACCENT}25`, flexShrink: 0 }}>
          <i className="pi pi-map" style={{ color: ACCENT, fontSize: '11px' }} />
          <span style={{ color: ACCENT, fontSize: '12px', fontWeight: 700 }}>{filtered.length.toLocaleString()}</span>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>/ {rows.length.toLocaleString()} rows</span>
          <span style={{ width: '1px', height: '12px', background: 'rgba(255,255,255,0.1)' }} />
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>{headers.length} cols</span>
        </div>

        {/* Download */}
        <div style={{ position: 'relative', flexShrink: 0 }} ref={dlRef}>
          <motion.button onClick={() => setShowDlMenu(p => !p)} whileHover={{ scale: 1.03 } as React.CSSProperties}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 13px', borderRadius: '8px', background: showDlMenu ? `${ACCENT}18` : `${ACCENT}0C`, border: `1px solid ${showDlMenu ? `${ACCENT}55` : `${ACCENT}28`}`, color: ACCENT, fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s' }}>
            <i className="pi pi-download" style={{ fontSize: '11px' }} /> Export
            <i className={`pi pi-angle-${showDlMenu ? 'up' : 'down'}`} style={{ fontSize: '10px' }} />
          </motion.button>
          <AnimatePresence>
            {showDlMenu && (
              <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.97 }} transition={{ duration: 0.13 }}
                style={{ position: 'absolute', right: 0, top: '110%', zIndex: 50, background: 'rgba(6,14,30,0.98)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '6px', minWidth: '160px', boxShadow: '0 12px 40px rgba(0,0,0,0.7)' }}>
                <div style={{ padding: '4px 8px 7px', color: 'rgba(255,255,255,0.22)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {filtered.length.toLocaleString()} rows · {headers.length} cols
                </div>
                {DL_OPTS.map(o => (
                  <button key={o.label} onClick={o.fn}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', borderRadius: '7px', border: 'none', cursor: 'pointer', background: 'transparent', color: 'rgba(255,255,255,0.7)', fontSize: '12px', transition: 'all 0.12s' }}
                    onMouseEnter={e => { (e.currentTarget.style.background = `${o.color}12`); (e.currentTarget.style.color = o.color); }}
                    onMouseLeave={e => { (e.currentTarget.style.background = 'transparent'); (e.currentTarget.style.color = 'rgba(255,255,255,0.7)'); }}>
                    <i className={o.icon} style={{ fontSize: '12px', color: o.color }} /> Download {o.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Table header ── */}
      <div style={{ display: 'grid', gridTemplateColumns: gridCols, padding: '7px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.015)', flexShrink: 0, overflowX: 'hidden' }}>
        <div style={{ color: 'rgba(255,255,255,0.18)', fontSize: '10px', textAlign: 'center', userSelect: 'none' }}>#</div>
        {headers.map((h, i) => (
          <div key={i} onClick={() => handleSort(i)}
            style={{ color: sortCol === i ? ACCENT : 'rgba(255,255,255,0.3)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', cursor: 'pointer', userSelect: 'none', display: 'flex', alignItems: 'center', gap: '3px', overflow: 'hidden' }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h}</span>
            <span style={{ opacity: sortCol === i ? 1 : 0.3, fontSize: '10px', flexShrink: 0 }}>{sortCol === i ? (sortAsc ? '↑' : '↓') : '↕'}</span>
          </div>
        ))}
      </div>

      {/* ── Table body ── */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', scrollbarWidth: 'thin', scrollbarColor: `${ACCENT}20 transparent` }}>
        <AnimatePresence>
          {filtered.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '60px 20px' }}>
              <span style={{ fontSize: '40px' }}>🇲🇲</span>
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', margin: 0 }}>No rows match your filters</p>
              <button onClick={() => { setSearch(''); onFilterChange('All'); }}
                style={{ background: `${ACCENT}0C`, border: `1px solid ${ACCENT}30`, color: ACCENT, borderRadius: '8px', padding: '6px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Clear filters
              </button>
            </motion.div>
          ) : (
            filtered.map((row, ri) => (
              <div key={ri}
                style={{ display: 'grid', gridTemplateColumns: gridCols, padding: '7px 20px', borderBottom: '1px solid rgba(255,255,255,0.03)', alignItems: 'center', minWidth: 'fit-content', transition: 'background 0.12s' }}
                onMouseEnter={e => (e.currentTarget.style.background = `${ACCENT}07`)}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <div style={{ color: 'rgba(255,255,255,0.14)', fontSize: '10px', textAlign: 'center', userSelect: 'none' }}>{ri + 1}</div>
                {headers.map((_, ci) => {
                  const cell = row[ci] ?? '';
                  const cellKey = `${ri}-${ci}`;
                  const isCopied = copied === cellKey;
                  const isFilterCol = ci === filterColIdx;
                  const sc = isFilterCol ? MYANMAR_STATE_COLORS[cell] : null;
                  return (
                    <div key={ci} onClick={() => handleCopy(cell, cellKey)} title={cell}
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer', padding: '2px 6px', borderRadius: '5px', transition: 'all 0.14s', background: isCopied ? `${ACCENT}0A` : 'transparent', border: isCopied ? `1px solid ${ACCENT}25` : '1px solid transparent' }}>
                      {isFilterCol && sc ? (
                        <span style={{ fontSize: '11.5px', fontWeight: 700, color: isCopied ? ACCENT : sc.text }}>
                          {isCopied ? '✓ Copied' : cell}
                        </span>
                      ) : (
                        <span style={{ fontSize: '12px', color: isCopied ? ACCENT : 'rgba(255,255,255,0.65)' }}>
                          {isCopied ? '✓ Copied' : cell}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </AnimatePresence>
        <div style={{ height: '20px' }} />
      </div>
    </div>
  );
};
