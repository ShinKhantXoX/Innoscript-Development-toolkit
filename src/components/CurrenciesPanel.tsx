import React from 'react';
import { DatasetTablePanel, type ColumnDef } from './DatasetTablePanel';
import { CURRENCIES } from './currencies-data';

const ACCENT = '#FFB400';

const COLUMNS: ColumnDef[] = [
  { key: 'code',     label: 'ISO Code',     width: '90px',              sortable: true,  badge: true,  align: 'center' },
  { key: 'symbol',   label: 'Symbol',        width: '70px',              sortable: false, align: 'center',
    render: (val) => <span style={{ fontSize: '15px', fontWeight: 700, color: ACCENT, display: 'block', textAlign: 'center' }}>{val}</span> },
  { key: 'name',     label: 'Currency Name', width: 'minmax(160px,1fr)', sortable: true  },
  { key: 'countries',label: 'Used In',       width: 'minmax(200px,2fr)', sortable: false,
    render: (val) => <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{val}</span> },
  { key: 'decimals', label: 'Decimals',      width: '80px',              sortable: true,  align: 'center',
    render: (val) => <span style={{ display: 'inline-block', background: 'rgba(255,255,255,0.06)', borderRadius: '5px', padding: '1px 8px', fontSize: '11px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.55)' }}>{val}</span> },
  { key: 'region',   label: 'Region',        width: '110px',             sortable: true  },
];

const rows = CURRENCIES.map(c => ({ ...c }));

export const CurrenciesPanel: React.FC = () => (
  <DatasetTablePanel
    rows={rows}
    columns={COLUMNS}
    filterKey="region"
    accent={ACCENT}
    downloadFilename="world-currencies"
    downloadSheetName="World Currencies"
    entityLabel="currencies"
  />
);
