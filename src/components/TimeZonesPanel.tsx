import React from 'react';
import { DatasetTablePanel, type ColumnDef } from './DatasetTablePanel';
import { TIMEZONES } from './timezones-data';

const ACCENT = '#00D2FF';

// Sort UTC offsets numerically: "+05:30" → 5.5 hrs in minutes
const offsetToMins = (v: string): number => {
  const m = v.match(/([+-])(\d{2}):(\d{2})/);
  if (!m) return 0;
  const sign = m[1] === '-' ? -1 : 1;
  return sign * (parseInt(m[2]) * 60 + parseInt(m[3]));
};

const badgeStyle = (col: string): React.CSSProperties => ({
  display: 'inline-block', padding: '1px 7px', borderRadius: '5px',
  background: `${col}18`, border: `1px solid ${col}35`,
  color: col, fontSize: '11px', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace',
  whiteSpace: 'nowrap',
});

const COLUMNS: ColumnDef[] = [
  { key: 'iana',      label: 'IANA Name',    width: 'minmax(200px,2fr)', sortable: true,
    render: (val) => <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: 'rgba(255,255,255,0.8)' }}>{val}</span> },
  { key: 'utcOffset', label: 'UTC Offset',   width: '100px', sortable: true, align: 'center',
    sortValue: offsetToMins,
    render: (val) => <span style={badgeStyle(ACCENT)}>{val}</span> },
  { key: 'dstOffset', label: 'DST Offset',   width: '100px', sortable: false, align: 'center',
    render: (val) => <span style={{ ...badgeStyle('rgba(0,210,255,0.55)'), border: '1px solid rgba(0,210,255,0.2)' }}>{val}</span> },
  { key: 'abbr',     label: 'Abbr.',          width: '70px',  sortable: false, align: 'center',
    render: (val) => <span style={{ fontFamily: 'monospace', fontSize: '11px', color: '#FFB400', fontWeight: 700 }}>{val}</span> },
  { key: 'dstAbbr',  label: 'DST Abbr.',      width: '80px',  sortable: false, align: 'center',
    render: (val) => <span style={{ fontFamily: 'monospace', fontSize: '11px', color: 'rgba(255,180,0,0.5)' }}>{val}</span> },
  { key: 'city',     label: 'Cities / Territory', width: 'minmax(180px,2fr)', sortable: true,
    render: (val) => <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.5)' }}>{val}</span> },
  { key: 'region',   label: 'Region',         width: '110px', sortable: true },
];

const rows = TIMEZONES.map(t => ({ ...t }));

export const TimeZonesPanel: React.FC = () => (
  <DatasetTablePanel
    rows={rows}
    columns={COLUMNS}
    filterKey="region"
    accent={ACCENT}
    downloadFilename="world-timezones"
    downloadSheetName="Time Zones"
    entityLabel="time zones"
  />
);
