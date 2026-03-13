import React from 'react';
import { DatasetTablePanel, type ColumnDef } from './DatasetTablePanel';
import { LANGUAGES } from './languages-data';

const ACCENT = '#9ECE6A';

const fmtSpeakers = (v: string) => {
  const n = parseInt(v);
  if (isNaN(n) || n === 0) return '<1M';
  if (n >= 1000) return `${(n / 1000).toFixed(1)}B`;
  return `${n}M`;
};

const COLUMNS: ColumnDef[] = [
  { key: 'iso639_1', label: 'ISO 639-1', width: '80px',              sortable: true,  badge: true, align: 'center' },
  { key: 'iso639_2', label: 'ISO 639-2', width: '80px',              sortable: true,  badge: true, align: 'center' },
  { key: 'name',     label: 'Language',  width: 'minmax(140px,1fr)', sortable: true  },
  { key: 'nativeName',label:'Native Name',width:'minmax(140px,1fr)', sortable: false,
    render: (val) => <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>{val}</span> },
  { key: 'speakers', label: 'Speakers',  width: '100px',             sortable: true,  align: 'right',
    sortValue: (v) => parseInt(v) || 0,
    render: (val) => <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: ACCENT, fontWeight: 700 }}>{fmtSpeakers(val)}</span> },
  { key: 'family',   label: 'Family',    width: 'minmax(120px,1fr)', sortable: true  },
  { key: 'region',   label: 'Region',    width: 'minmax(120px,1fr)', sortable: true  },
];

const rows = LANGUAGES.map(l => ({ ...l }));

export const LanguagesPanel: React.FC = () => (
  <DatasetTablePanel
    rows={rows}
    columns={COLUMNS}
    filterKey="family"
    accent={ACCENT}
    downloadFilename="world-languages"
    downloadSheetName="World Languages"
    entityLabel="languages"
  />
);
