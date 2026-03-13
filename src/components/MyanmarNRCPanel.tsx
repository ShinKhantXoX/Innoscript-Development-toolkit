import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  NRC_DATA,
  NRC_STATE_CODES,
  NRC_CITIZENSHIP_TYPES,
  type NRCEntry,
} from './myanmar-nrc-data';

// ─── NRC Format Builder ───────────────────────────────────────────────────────
const NRCBuilder: React.FC = () => {
  const [selState, setSelState]   = useState(12);
  const [selCode,  setSelCode]    = useState('MAYAKA');
  const [selType,  setSelType]    = useState('N');
  const [serial,   setSerial]     = useState('123456');
  const [copied,   setCopied]     = useState(false);

  const townships = useMemo(
    () => NRC_DATA.filter(e => e.stateCode === selState),
    [selState],
  );

  const handleStateChange = (code: number) => {
    setSelState(code);
    const first = NRC_DATA.find(e => e.stateCode === code);
    if (first) setSelCode(first.townshipCode);
  };

  const formatted = `${selState}/${selCode}(${selType})${serial.replace(/\D/g, '').slice(0, 6).padStart(6, '0')}`;
  const displayFormatted = `${selState} / ${selCode} (${selType}) ${serial.replace(/\D/g, '').slice(0, 6).padStart(6, '0')}`;

  const stateColor = NRC_STATE_CODES.find(s => s.code === selState)?.color ?? '#FF3CAC';
  const typeInfo   = NRC_CITIZENSHIP_TYPES.find(t => t.code === selType)!;

  const handleCopy = () => {
    navigator.clipboard.writeText(formatted).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const selectStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '12px',
    padding: '6px 10px',
    outline: 'none',
    cursor: 'pointer',
    appearance: 'none' as const,
    WebkitAppearance: 'none' as const,
  };

  return (
    <div style={{
      margin: '16px 20px',
      borderRadius: '14px',
      background: 'linear-gradient(135deg, rgba(255,60,172,0.07) 0%, rgba(120,75,160,0.07) 50%, rgba(0,210,255,0.05) 100%)',
      border: '1px solid rgba(255,60,172,0.2)',
      padding: '18px 20px',
      flexShrink: 0,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '8px',
          background: 'rgba(255,60,172,0.15)', border: '1px solid rgba(255,60,172,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i className="pi pi-id-card" style={{ color: '#FF3CAC', fontSize: '12px' }} />
        </div>
        <span style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>NRC Format Builder</span>
        <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px', marginLeft: '4px' }}>
          — interactive generator
        </span>
      </div>

      {/* Format breakdown legend */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '2px',
        marginBottom: '14px', flexWrap: 'wrap',
        fontFamily: 'JetBrains Mono, Fira Code, monospace', fontSize: '10px',
      }}>
        {[
          { seg: 'STATE CODE', color: stateColor,    ex: `${selState}`    },
          { seg: '/',          color: 'rgba(255,255,255,0.2)', ex: '/'  },
          { seg: 'TOWNSHIP',   color: '#FFB400',      ex: selCode          },
          { seg: '(TYPE)',     color: typeInfo.color, ex: `(${selType})`   },
          { seg: '6 DIGITS',   color: '#7DCFFF',      ex: serial.replace(/\D/g,'').slice(0,6).padStart(6,'0') },
        ].map(({ seg, color, ex }) => (
          <div key={seg} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', padding: '0 6px' }}>
            <span style={{ color, fontWeight: 700, letterSpacing: '0.05em' }}>{ex}</span>
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{seg}</span>
          </div>
        ))}
      </div>

      {/* Inputs */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px', alignItems: 'flex-end' }}>
        {/* State Code */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            State Code
          </label>
          <div style={{ position: 'relative' }}>
            <select value={selState} onChange={e => handleStateChange(Number(e.target.value))} style={{ ...selectStyle, paddingRight: '28px', minWidth: '120px' }}>
              {NRC_STATE_CODES.map(s => (
                <option key={s.code} value={s.code}>{s.code} — {s.region}</option>
              ))}
            </select>
            <i className="pi pi-angle-down" style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)', fontSize: '10px', pointerEvents: 'none' }} />
          </div>
        </div>

        {/* Township Code */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Township Code
          </label>
          <div style={{ position: 'relative' }}>
            <select value={selCode} onChange={e => setSelCode(e.target.value)} style={{ ...selectStyle, paddingRight: '28px', minWidth: '160px' }}>
              {townships.map(t => (
                <option key={t.townshipCode} value={t.townshipCode}>{t.townshipCode} — {t.townshipName}</option>
              ))}
            </select>
            <i className="pi pi-angle-down" style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)', fontSize: '10px', pointerEvents: 'none' }} />
          </div>
        </div>

        {/* Citizenship Type */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Type
          </label>
          <div style={{ position: 'relative' }}>
            <select value={selType} onChange={e => setSelType(e.target.value)} style={{ ...selectStyle, paddingRight: '28px', minWidth: '130px' }}>
              {NRC_CITIZENSHIP_TYPES.map(t => (
                <option key={t.code} value={t.code}>({t.code}) {t.label}</option>
              ))}
            </select>
            <i className="pi pi-angle-down" style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)', fontSize: '10px', pointerEvents: 'none' }} />
          </div>
        </div>

        {/* Serial Number */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Serial (6 digits)
          </label>
          <input
            type="text"
            maxLength={6}
            value={serial}
            onChange={e => setSerial(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            style={{
              ...selectStyle,
              width: '100px',
              fontFamily: 'JetBrains Mono, Fira Code, monospace',
              letterSpacing: '0.15em',
            }}
          />
        </div>
      </div>

      {/* Result */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{
          flex: 1, minWidth: '220px',
          background: 'rgba(0,0,0,0.35)',
          border: `1px solid ${stateColor}40`,
          borderRadius: '10px',
          padding: '10px 16px',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <i className="pi pi-id-card" style={{ color: stateColor, fontSize: '14px', flexShrink: 0 }} />
          <span style={{
            fontFamily: 'JetBrains Mono, Fira Code, monospace',
            fontSize: '16px',
            fontWeight: 700,
            color: '#fff',
            letterSpacing: '0.06em',
          }}>
            <span style={{ color: stateColor }}>{selState}</span>
            <span style={{ color: 'rgba(255,255,255,0.3)' }}> / </span>
            <span style={{ color: '#FFB400' }}>{selCode}</span>
            <span style={{ color: typeInfo.color }}> ({selType}) </span>
            <span style={{ color: '#7DCFFF' }}>{serial.replace(/\D/g,'').slice(0,6).padStart(6,'0')}</span>
          </span>
          <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', flexShrink: 0 }}>
            <span style={{ color: typeInfo.color, fontSize: '10px', fontWeight: 700 }}>{typeInfo.label}</span>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px' }}>{typeInfo.desc}</span>
          </div>
        </div>

        <motion.button
          onClick={handleCopy}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 18px', borderRadius: '10px',
            background: copied ? 'rgba(0,229,160,0.15)' : 'rgba(255,60,172,0.12)',
            border: `1px solid ${copied ? 'rgba(0,229,160,0.4)' : 'rgba(255,60,172,0.35)'}`,
            color: copied ? '#00E5A0' : '#FF3CAC',
            fontSize: '12px', fontWeight: 700, cursor: 'pointer',
            transition: 'all 0.2s',
            flexShrink: 0,
          }}
        >
          <i className={`pi ${copied ? 'pi-check' : 'pi-copy'}`} style={{ fontSize: '12px' }} />
          {copied ? 'Copied!' : 'Copy NRC'}
        </motion.button>
      </div>
    </div>
  );
};

// ─── Main Panel ───────────────────────────────────────────────────────────────
export const MyanmarNRCPanel: React.FC<{
  activeState: string;
  onStateChange: (s: string) => void;
}> = ({ activeState, onStateChange }) => {
  const [search,       setSearch]       = useState('');
  const [sortAsc,      setSortAsc]      = useState(true);
  const [sortKey,      setSortKey]      = useState<'townshipCode' | 'stateCode' | 'townshipName'>('stateCode');
  const [copied,       setCopied]       = useState<string | null>(null);
  const [searchFocused,setSearchFocused]= useState(false);

  const stateRegions = useMemo(() => ['All', ...NRC_STATE_CODES.map(s => s.region)], []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const activeCode = NRC_STATE_CODES.find(s => s.region === activeState)?.code ?? null;
    return NRC_DATA
      .filter(e => {
        const stateMatch = activeState === 'All' || e.stateCode === activeCode;
        const searchMatch = !q ||
          e.townshipCode.toLowerCase().includes(q) ||
          e.townshipName.toLowerCase().includes(q) ||
          e.stateRegion.toLowerCase().includes(q) ||
          String(e.stateCode).includes(q);
        return stateMatch && searchMatch;
      })
      .sort((a, b) => {
        let va: string | number, vb: string | number;
        if (sortKey === 'stateCode') { va = a.stateCode; vb = b.stateCode; }
        else { va = a[sortKey]; vb = b[sortKey]; }
        if (typeof va === 'number' && typeof vb === 'number')
          return sortAsc ? va - vb : vb - va;
        return sortAsc
          ? String(va).localeCompare(String(vb))
          : String(vb).localeCompare(String(va));
      });
  }, [search, activeState, sortKey, sortAsc]);

  const stateCounts = useMemo(() =>
    stateRegions.reduce((acc, r) => {
      if (r === 'All') { acc[r] = NRC_DATA.length; return acc; }
      const code = NRC_STATE_CODES.find(s => s.region === r)?.code ?? -1;
      acc[r] = NRC_DATA.filter(e => e.stateCode === code).length;
      return acc;
    }, {} as Record<string, number>)
  , [stateRegions]);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };

  const SortIcon = ({ col }: { col: typeof sortKey }) => (
    <span style={{ marginLeft: '4px', opacity: sortKey === col ? 0.9 : 0.3, fontSize: '10px' }}>
      {sortKey === col ? (sortAsc ? '↑' : '↓') : '↕'}
    </span>
  );

  const handleSort = (k: typeof sortKey) => {
    if (sortKey === k) setSortAsc(p => !p);
    else { setSortKey(k); setSortAsc(true); }
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── NRC Builder ── */}
      <NRCBuilder />

      {/* ── Toolbar ── */}
      <div style={{
        padding: '10px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0,
        flexWrap: 'wrap',
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: '160px' }}>
          <i className="pi pi-search" style={{
            position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)',
            color: searchFocused ? '#FF3CAC' : 'rgba(255,255,255,0.25)',
            fontSize: '12px', pointerEvents: 'none', transition: 'color 0.2s',
          }} />
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
            placeholder="Search code, township, state…"
            style={{
              width: '100%', height: '34px', borderRadius: '9px',
              background: 'rgba(255,255,255,0.05)',
              border: `1px solid ${searchFocused ? 'rgba(255,60,172,0.45)' : 'rgba(255,255,255,0.09)'}`,
              color: '#fff', fontSize: '12px', paddingLeft: '30px', paddingRight: '10px',
              outline: 'none', boxSizing: 'border-box',
              boxShadow: searchFocused ? '0 0 0 3px rgba(255,60,172,0.1)' : 'none',
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: '11px', padding: 0 }}>✕</button>
          )}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 11px', borderRadius: '8px', background: 'rgba(255,60,172,0.07)', border: '1px solid rgba(255,60,172,0.18)', flexShrink: 0 }}>
          <i className="pi pi-id-card" style={{ color: '#FF3CAC', fontSize: '11px' }} />
          <span style={{ color: '#FF3CAC', fontSize: '12px', fontWeight: 700 }}>{filtered.length}</span>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>/ {NRC_DATA.length} codes</span>
        </div>
      </div>

      {/* ── State/Region Tabs ── */}
      <div style={{
        padding: '8px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', gap: '5px', flexShrink: 0, overflowX: 'auto', scrollbarWidth: 'none',
      }}>
        {stateRegions.map(r => {
          const active = activeState === r;
          const sc = NRC_STATE_CODES.find(s => s.region === r);
          const col = sc?.color ?? '#FF3CAC';
          return (
            <button
              key={r}
              onClick={() => onStateChange(r)}
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '4px 10px', borderRadius: '7px', flexShrink: 0,
                background: active ? `${col}18` : 'rgba(255,255,255,0.03)',
                border: `1px solid ${active ? `${col}45` : 'rgba(255,255,255,0.07)'}`,
                color: active ? col : 'rgba(255,255,255,0.35)',
                fontSize: '11px', fontWeight: active ? 700 : 500,
                cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              {r !== 'All' && sc && (
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: active ? col : 'rgba(255,255,255,0.2)', display: 'inline-block', flexShrink: 0 }} />
              )}
              {r === 'All' && <i className="pi pi-globe" style={{ fontSize: '10px' }} />}
              {r !== 'All' ? <><span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', fontWeight: 600 }}>{sc?.code}</span> {r}</> : r}
              <span style={{ background: active ? `${col}22` : 'rgba(255,255,255,0.07)', color: active ? col : 'rgba(255,255,255,0.3)', borderRadius: '4px', fontSize: '9px', fontWeight: 700, padding: '1px 4px' }}>
                {stateCounts[r] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Table Header ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: '40px 90px 1fr 110px 90px 180px',
        padding: '7px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        flexShrink: 0, background: 'rgba(255,255,255,0.01)',
      }}>
        {[
          { label: '#',            col: null,             align: 'center' },
          { label: 'State #',      col: 'stateCode' as const,    align: 'center' },
          { label: 'Township Code',col: 'townshipCode' as const,  align: 'left'   },
          { label: 'Township Name',col: 'townshipName' as const,  align: 'left'   },
          { label: 'State/Region', col: null,             align: 'left'   },
          { label: 'NRC Example',  col: null,             align: 'left'   },
        ].map(({ label, col, align }) => (
          <div key={label} onClick={col ? () => handleSort(col) : undefined}
            style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', textAlign: align as 'left'|'center', cursor: col ? 'pointer' : 'default', userSelect: 'none' }}
          >
            {label}{col && <SortIcon col={col} />}
          </div>
        ))}
      </div>

      {/* ── Scrollable List ── */}
      <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,60,172,0.15) transparent' }}>
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '60px 20px' }}
            >
              <span style={{ fontSize: '40px' }}>🪪</span>
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px', margin: 0 }}>No NRC codes match your search</p>
              <button onClick={() => { setSearch(''); onStateChange('All'); }}
                style={{ background: 'rgba(255,60,172,0.08)', border: '1px solid rgba(255,60,172,0.25)', color: '#FF3CAC', borderRadius: '8px', padding: '6px 16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Clear filters
              </button>
            </motion.div>
          ) : (
            filtered.map((entry: NRCEntry, idx: number) => {
              const sc = NRC_STATE_CODES.find(s => s.code === entry.stateCode);
              const col = sc?.color ?? '#FF3CAC';
              const exampleNRC = `${entry.stateCode}/${entry.townshipCode}(N)xxxxxx`;
              const copyKey = `${entry.stateCode}-${entry.townshipCode}`;
              return (
                <motion.div
                  key={copyKey}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15, delay: Math.min(idx * 0.007, 0.18) }}
                  style={{
                    display: 'grid', gridTemplateColumns: '40px 90px 1fr 110px 90px 180px',
                    padding: '8px 20px', alignItems: 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.022)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  {/* # */}
                  <div style={{ color: 'rgba(255,255,255,0.18)', fontSize: '11px', textAlign: 'center' }}>{idx + 1}</div>

                  {/* State code badge */}
                  <div style={{ textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      width: '32px', height: '22px', borderRadius: '6px',
                      background: `${col}18`, border: `1px solid ${col}40`,
                      color: col, fontSize: '12px', fontWeight: 800,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}>{entry.stateCode}</span>
                  </div>

                  {/* Township Code (clickable copy) */}
                  <div>
                    <span
                      onClick={() => handleCopy(entry.townshipCode, copyKey + '-code')}
                      title="Click to copy"
                      style={{
                        display: 'inline-block',
                        padding: '2px 9px', borderRadius: '6px',
                        background: copied === copyKey + '-code' ? 'rgba(255,60,172,0.15)' : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${copied === copyKey + '-code' ? 'rgba(255,60,172,0.45)' : 'rgba(255,255,255,0.1)'}`,
                        color: copied === copyKey + '-code' ? '#FF3CAC' : 'rgba(255,255,255,0.8)',
                        fontSize: '12px', fontWeight: 700,
                        fontFamily: 'JetBrains Mono, Fira Code, monospace',
                        cursor: 'pointer', transition: 'all 0.15s', letterSpacing: '0.04em',
                      }}
                    >
                      {copied === copyKey + '-code' ? '✓ Copied' : entry.townshipCode}
                    </span>
                  </div>

                  {/* Township Name */}
                  <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '11.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {entry.townshipName}
                  </div>

                  {/* State/Region */}
                  <div style={{ color: col, fontSize: '11px', fontWeight: 700, opacity: 0.85 }}>
                    {entry.stateRegion}
                  </div>

                  {/* NRC Example (clickable copy full format) */}
                  <div>
                    <span
                      onClick={() => handleCopy(exampleNRC, copyKey + '-nrc')}
                      title="Click to copy example"
                      style={{
                        display: 'inline-block',
                        fontFamily: 'JetBrains Mono, Fira Code, monospace',
                        fontSize: '11px',
                        padding: '2px 8px', borderRadius: '6px',
                        background: copied === copyKey + '-nrc' ? 'rgba(0,229,160,0.12)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${copied === copyKey + '-nrc' ? 'rgba(0,229,160,0.3)' : 'rgba(255,255,255,0.08)'}`,
                        cursor: 'pointer', transition: 'all 0.15s',
                      }}
                    >
                      {copied === copyKey + '-nrc' ? (
                        <span style={{ color: '#00E5A0' }}>✓ Copied</span>
                      ) : (
                        <>
                          <span style={{ color: col }}>{entry.stateCode}</span>
                          <span style={{ color: 'rgba(255,255,255,0.2)' }}>/</span>
                          <span style={{ color: '#FFB400' }}>{entry.townshipCode}</span>
                          <span style={{ color: 'rgba(0,229,160,0.7)' }}>(N)</span>
                          <span style={{ color: 'rgba(255,255,255,0.25)' }}>xxxxxx</span>
                        </>
                      )}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
        <div style={{ height: '20px' }} />
      </div>
    </div>
  );
};
