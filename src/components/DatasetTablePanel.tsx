import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface ColumnDef {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  badge?: boolean;
  render?: (val: string, row: Record<string, string>) => React.ReactNode;
  sortValue?: (val: string) => number;
  skipDownload?: boolean;
}

export interface DatasetTablePanelProps {
  rows: Record<string, string>[];
  columns: ColumnDef[];
  filterKey?: string;
  filterLabel?: string;
  secondaryKey?: string;
  secondaryLabel?: string;
  accent: string;
  downloadFilename: string;
  downloadSheetName?: string;
  entityLabel?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────
export const DatasetTablePanel: React.FC<DatasetTablePanelProps> = ({
  rows, columns, filterKey, filterLabel = 'Category',
  secondaryKey, secondaryLabel = 'All',
  accent, downloadFilename, downloadSheetName = 'Data', entityLabel = 'entries',
}) => {
  const [search,         setSearch]         = useState('');
  const [activeFilter,   setActiveFilter]   = useState('All');
  const [secondary,      setSecondary]      = useState('All');
  const [sortKey,        setSortKey]        = useState('');
  const [sortAsc,        setSortAsc]        = useState(true);
  const [copied,         setCopied]         = useState<string | null>(null);
  const [showDlMenu,     setShowDlMenu]     = useState(false);
  const [searchFocused,  setSearchFocused]  = useState(false);
  const dlRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (dlRef.current && !dlRef.current.contains(e.target as Node)) setShowDlMenu(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // ── Filter options ───────────────────────────────────────────────────────────
  const filterOptions = useMemo(() => {
    if (!filterKey) return [] as string[];
    return Array.from(new Set(rows.map(r => r[filterKey]).filter(Boolean))).sort();
  }, [rows, filterKey]);

  const secondaryOptions = useMemo(() => {
    if (!secondaryKey) return [] as string[];
    return Array.from(new Set(rows.map(r => r[secondaryKey]).filter(Boolean))).sort();
  }, [rows, secondaryKey]);

  const filterCounts = useMemo(() => {
    const c: Record<string, number> = { All: rows.length };
    filterOptions.forEach(o => { c[o] = rows.filter(r => r[filterKey!] === o).length; });
    return c;
  }, [rows, filterOptions, filterKey]);

  // ── Filtered / sorted data ───────────────────────────────────────────────────
  const displayRows = useMemo(() => {
    const q = search.toLowerCase().trim();
    let result = rows.filter(r => {
      const f1 = !filterKey || activeFilter === 'All' || r[filterKey] === activeFilter;
      const f2 = !secondaryKey || secondary === 'All' || r[secondaryKey] === secondary;
      const fs = !q || Object.values(r).some(v => v.toLowerCase().includes(q));
      return f1 && f2 && fs;
    });
    if (sortKey) {
      const col = columns.find(c => c.key === sortKey);
      result = [...result].sort((a, b) => {
        const va = a[sortKey] ?? '', vb = b[sortKey] ?? '';
        let na: number, nb: number;
        if (col?.sortValue) { na = col.sortValue(va); nb = col.sortValue(vb); }
        else { na = parseFloat(va.replace(/[^0-9.-]/g, '')); nb = parseFloat(vb.replace(/[^0-9.-]/g, '')); }
        if (!isNaN(na) && !isNaN(nb)) return sortAsc ? na - nb : nb - na;
        return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      });
    }
    return result;
  }, [rows, search, activeFilter, secondary, filterKey, secondaryKey, sortKey, sortAsc, columns]);

  const handleSort = (key: string) => { if (sortKey === key) setSortAsc(p => !p); else { setSortKey(key); setSortAsc(true); } };
  const handleCopy = (val: string, k: string) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopied(k); setTimeout(() => setCopied(null), 1400);
  };

  // ── Downloads ────────────────────────────────────────────────────────────────
  const dlCols = columns.filter(c => !c.skipDownload);
  const suffix = activeFilter === 'All' ? '' : `-${activeFilter.toLowerCase().replace(/\s+/g, '-')}`;

  const dlJSON = () => {
    const arr = displayRows.map(r => Object.fromEntries(dlCols.map(c => [c.key, r[c.key] ?? ''])));
    const blob = new Blob([JSON.stringify(arr, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${downloadFilename}${suffix}.json`; a.click(); setShowDlMenu(false);
  };
  const dlCSV = () => {
    const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [dlCols.map(c => esc(c.label)).join(','), ...displayRows.map(r => dlCols.map(c => esc(r[c.key] ?? '')).join(','))];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${downloadFilename}${suffix}.csv`; a.click(); setShowDlMenu(false);
  };
  const dlExcel = () => {
    const ws = XLSX.utils.aoa_to_sheet([dlCols.map(c => c.label), ...displayRows.map(r => dlCols.map(c => r[c.key] ?? ''))]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, downloadSheetName);
    XLSX.writeFile(wb, `${downloadFilename}${suffix}.xlsx`); setShowDlMenu(false);
  };
  const dlPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(13); doc.text(downloadSheetName ?? 'Data', 14, 15);
    doc.setFontSize(9); doc.setTextColor(130); doc.text(`${displayRows.length} ${entityLabel} · InnoScript DataHub`, 14, 22);
    autoTable(doc, { startY: 28, head: [dlCols.map(c => c.label)], body: displayRows.slice(0, 500).map(r => dlCols.map(c => r[c.key] ?? '')), styles: { fontSize: 7, cellPadding: 2 }, headStyles: { fillColor: [parseInt(accent.slice(1,3),16), parseInt(accent.slice(3,5),16), parseInt(accent.slice(5,7),16)], textColor: 255, fontStyle: 'bold' }, alternateRowStyles: { fillColor: [248, 248, 252] } });
    doc.save(`${downloadFilename}${suffix}.pdf`); setShowDlMenu(false);
  };

  const DL_OPTS = [
    { label: 'JSON',  icon: 'pi pi-code',     color: '#FFB400', fn: dlJSON  },
    { label: 'CSV',   icon: 'pi pi-list',     color: '#00D2FF', fn: dlCSV   },
    { label: 'Excel', icon: 'pi pi-table',    color: '#00E5A0', fn: dlExcel },
    { label: 'PDF',   icon: 'pi pi-file-pdf', color: '#FF3CAC', fn: dlPDF   },
  ];

  const gridCols = `48px ${columns.map(c => c.width || 'minmax(100px, 1fr)').join(' ')}`;

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Filter tabs ── */}
      {filterKey && filterOptions.length > 0 && (
        <div style={{ display: 'flex', gap: '4px', padding: '8px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', overflowX: 'auto', scrollbarWidth: 'none', flexShrink: 0 }}>
          {(['All', ...filterOptions] as string[]).map(opt => {
            const active = activeFilter === opt;
            return (
              <button key={opt} onClick={() => setActiveFilter(opt)}
                style={{ padding: '4px 11px', borderRadius: '7px', border: `1px solid ${active ? `${accent}45` : 'rgba(255,255,255,0.07)'}`, background: active ? `${accent}18` : 'rgba(255,255,255,0.03)', color: active ? accent : 'rgba(255,255,255,0.35)', fontSize: '11px', fontWeight: active ? 700 : 400, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {opt}
                <span style={{ background: active ? `${accent}22` : 'rgba(255,255,255,0.06)', color: active ? accent : 'rgba(255,255,255,0.3)', borderRadius: '4px', fontSize: '9px', fontWeight: 700, padding: '1px 4px' }}>{filterCounts[opt] ?? 0}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Toolbar: search, secondary filter, stats, download ── */}
      <div style={{ padding: '10px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0, flexWrap: 'wrap' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 180px', minWidth: '140px' }}>
          <i className="pi pi-search" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: searchFocused ? accent : 'rgba(255,255,255,0.22)', fontSize: '12px', pointerEvents: 'none', transition: 'color 0.2s' }} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
            placeholder={`Search ${displayRows.length} ${entityLabel}…`}
            style={{ width: '100%', height: '33px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: `1px solid ${searchFocused ? `${accent}55` : 'rgba(255,255,255,0.09)'}`, color: '#fff', fontSize: '12px', paddingLeft: '30px', paddingRight: search ? '28px' : '10px', outline: 'none', boxSizing: 'border-box', boxShadow: searchFocused ? `0 0 0 3px ${accent}14` : 'none', transition: 'all 0.2s' }} />
          {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: '11px', padding: 0 }}>✕</button>}
        </div>

        {/* Secondary filter dropdown */}
        {secondaryKey && secondaryOptions.length > 0 && (
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <select value={secondary} onChange={e => setSecondary(e.target.value)}
              style={{ height: '33px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: secondary === 'All' ? 'rgba(255,255,255,0.4)' : '#fff', fontSize: '11px', padding: '0 28px 0 10px', outline: 'none', cursor: 'pointer', appearance: 'none', WebkitAppearance: 'none' }}>
              <option value="All">All {secondaryLabel}</option>
              {secondaryOptions.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
            <i className="pi pi-angle-down" style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'rgba(255,255,255,0.3)', fontSize: '10px' }} />
          </div>
        )}

        {/* Stats badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 11px', borderRadius: '8px', background: `${accent}10`, border: `1px solid ${accent}25`, flexShrink: 0 }}>
          <span style={{ color: accent, fontSize: '12px', fontWeight: 700 }}>{displayRows.length.toLocaleString()}</span>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>/ {rows.length.toLocaleString()} {entityLabel}</span>
        </div>

        {/* Download dropdown */}
        <div style={{ position: 'relative', flexShrink: 0 }} ref={dlRef}>
          <motion.button onClick={() => setShowDlMenu(p => !p)} whileHover={{ scale: 1.03 } as React.CSSProperties}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 13px', borderRadius: '8px', background: showDlMenu ? `${accent}18` : `${accent}0C`, border: `1px solid ${showDlMenu ? `${accent}55` : `${accent}28`}`, color: accent, fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s' }}>
            <i className="pi pi-download" style={{ fontSize: '11px' }} /> Export <i className={`pi pi-angle-${showDlMenu ? 'up' : 'down'}`} style={{ fontSize: '10px' }} />
          </motion.button>
          <AnimatePresence>
            {showDlMenu && (
              <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.97 }} transition={{ duration: 0.13 }}
                style={{ position: 'absolute', right: 0, top: '110%', zIndex: 50, background: 'rgba(6,14,30,0.98)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '6px', minWidth: '155px', boxShadow: '0 12px 40px rgba(0,0,0,0.7)' }}>
                <div style={{ padding: '4px 8px 7px', color: 'rgba(255,255,255,0.22)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{displayRows.length.toLocaleString()} {entityLabel}</div>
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
      <div style={{ display: 'grid', gridTemplateColumns: gridCols, padding: '7px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.015)', flexShrink: 0, minWidth: 'fit-content', overflowX: 'hidden' }}>
        <div style={{ color: 'rgba(255,255,255,0.18)', fontSize: '10px', textAlign: 'center', userSelect: 'none' }}>#</div>
        {columns.map(col => (
          <div key={col.key} onClick={() => col.sortable && handleSort(col.key)}
            style={{ color: sortKey === col.key ? accent : 'rgba(255,255,255,0.3)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', cursor: col.sortable ? 'pointer' : 'default', userSelect: 'none', textAlign: col.align || 'left', display: 'flex', alignItems: 'center', gap: '3px', justifyContent: col.align === 'center' ? 'center' : col.align === 'right' ? 'flex-end' : 'flex-start', overflow: 'hidden' }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{col.label}</span>
            {col.sortable && <span style={{ opacity: sortKey === col.key ? 1 : 0.3, fontSize: '10px', flexShrink: 0 }}>{sortKey === col.key ? (sortAsc ? '↑' : '↓') : '↕'}</span>}
          </div>
        ))}
      </div>

      {/* ── Table body ── */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', scrollbarWidth: 'thin', scrollbarColor: `${accent}20 transparent` }}>
        <AnimatePresence>
          {displayRows.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '60px 20px' }}>
              <span style={{ fontSize: '40px' }}>🔍</span>
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', margin: 0 }}>No {entityLabel} match your filters</p>
              <button onClick={() => { setSearch(''); setActiveFilter('All'); setSecondary('All'); }}
                style={{ background: `${accent}0C`, border: `1px solid ${accent}30`, color: accent, borderRadius: '8px', padding: '6px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Clear filters
              </button>
            </motion.div>
          ) : (
            displayRows.map((row, ri) => (
              <div key={ri}
                style={{ display: 'grid', gridTemplateColumns: gridCols, padding: '7px 20px', borderBottom: '1px solid rgba(255,255,255,0.03)', alignItems: 'center', minWidth: 'fit-content', transition: 'background 0.12s' }}
                onMouseEnter={e => (e.currentTarget.style.background = `${accent}07`)}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <div style={{ color: 'rgba(255,255,255,0.14)', fontSize: '10px', textAlign: 'center', userSelect: 'none' }}>{ri + 1}</div>
                {columns.map(col => {
                  const val = row[col.key] ?? '';
                  const cellKey = `${ri}-${col.key}`;
                  const isCopied = copied === cellKey;
                  if (col.render) return <div key={col.key} style={{ textAlign: col.align || 'left', overflow: 'hidden' }}>{col.render(val, row)}</div>;
                  if (col.badge) return (
                    <div key={col.key} style={{ textAlign: col.align || 'center' }}>
                      <span onClick={() => handleCopy(val, cellKey)} title="Click to copy"
                        style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '6px', background: isCopied ? `${accent}18` : 'rgba(255,255,255,0.06)', border: `1px solid ${isCopied ? `${accent}45` : 'rgba(255,255,255,0.1)'}`, color: isCopied ? accent : 'rgba(255,255,255,0.85)', fontSize: '11px', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
                        {isCopied ? '✓ Copied' : val}
                      </span>
                    </div>
                  );
                  return (
                    <div key={col.key} onClick={() => handleCopy(val, cellKey)} title={val}
                      style={{ fontSize: '12px', color: isCopied ? accent : 'rgba(255,255,255,0.6)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer', padding: '2px 5px', borderRadius: '5px', textAlign: col.align || 'left', background: isCopied ? `${accent}0A` : 'transparent', border: isCopied ? `1px solid ${accent}25` : '1px solid transparent', transition: 'all 0.14s' }}>
                      {isCopied ? '✓ Copied' : val}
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
