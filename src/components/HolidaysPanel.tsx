import React from 'react';
import { DatasetTablePanel, type ColumnDef } from './DatasetTablePanel';
import { HOLIDAYS_2025, HOLIDAY_MONTH_NAMES } from './holidays-data';

const ACCENT = '#FF9E64';

// Flag emoji from country code
const flag = (cc: string) =>
  cc.toUpperCase().split('').map(c => String.fromCodePoint(127397 + c.charCodeAt(0))).join('');

// Month names for filter options
const MONTH_FILTER_OPTS = [
  'All',
  ...Object.entries(HOLIDAY_MONTH_NAMES).map(([, v]) => v),
];

const TYPE_COLOR: Record<string, string> = {
  National:   '#00E5A0',
  Regional:   '#FFB400',
  Religious:  '#A97EDB',
  Observance: 'rgba(255,255,255,0.35)',
};

const COLUMNS: ColumnDef[] = [
  { key: 'country',  label: 'Country', width: 'minmax(160px,1fr)', sortable: true,
    render: (val, row) => (
      <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
        <span style={{ fontSize: '15px', flexShrink: 0 }}>{flag(row.countryCode)}</span>
        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.75)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{val}</span>
      </span>
    ) },
  { key: 'date',     label: 'Date',    width: '110px', sortable: true, align: 'center',
    render: (val) => <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: ACCENT, fontWeight: 700 }}>{val}</span> },
  { key: 'day',      label: 'Day',     width: '60px',  sortable: false, align: 'center',
    render: (val) => <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }}>{val}</span> },
  { key: 'name',     label: 'Holiday', width: 'minmax(220px,3fr)', sortable: true },
  { key: 'type',     label: 'Type',    width: '110px', sortable: true, align: 'center',
    render: (val) => {
      const col = TYPE_COLOR[val] ?? 'rgba(255,255,255,0.3)';
      return <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '5px', background: `${col}15`, border: `1px solid ${col}35`, color: col, fontSize: '10px', fontWeight: 700 }}>{val}</span>;
    } },
];

// Map month name back to "01"-"12" for filtering
const MONTH_NAME_TO_NUM: Record<string, string> = Object.fromEntries(
  Object.entries(HOLIDAY_MONTH_NAMES).map(([k, v]) => [v, k])
);

// Pre-process rows to include monthName for filter display
const rows = HOLIDAYS_2025.map(h => ({
  ...h,
  monthLabel: HOLIDAY_MONTH_NAMES[h.month] ?? h.month,
}));

export const HolidaysPanel: React.FC = () => (
  <DatasetTablePanel
    rows={rows}
    columns={COLUMNS}
    filterKey="monthLabel"
    filterLabel="Month"
    secondaryKey="country"
    secondaryLabel="Countries"
    accent={ACCENT}
    downloadFilename="public-holidays-2025"
    downloadSheetName="Public Holidays 2025"
    entityLabel="holidays"
  />
);
