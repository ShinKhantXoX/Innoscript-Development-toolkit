import React from 'react';
import { DatasetTablePanel, type ColumnDef } from './DatasetTablePanel';
import { AIRPORTS } from './airports-data';

const ACCENT = '#A97EDB';

const COLUMNS: ColumnDef[] = [
  { key: 'iata',    label: 'IATA',     width: '70px',              sortable: true, badge: true, align: 'center' },
  { key: 'icao',    label: 'ICAO',     width: '80px',              sortable: true, badge: true, align: 'center' },
  { key: 'name',    label: 'Airport',  width: 'minmax(200px,2fr)', sortable: true },
  { key: 'city',    label: 'City',     width: 'minmax(120px,1fr)', sortable: true },
  { key: 'country', label: 'Country',  width: 'minmax(130px,1fr)', sortable: true },
  { key: 'region',  label: 'Region',   width: '110px',             sortable: true },
  { key: 'coords',  label: 'Coordinates', width: '140px',          sortable: false, align: 'center',
    render: (val) => <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: 'rgba(255,255,255,0.35)' }}>{val}</span> },
];

const rows = AIRPORTS.map(a => ({ ...a }));

export const AirportsPanel: React.FC = () => (
  <DatasetTablePanel
    rows={rows}
    columns={COLUMNS}
    filterKey="region"
    accent={ACCENT}
    downloadFilename="world-airports"
    downloadSheetName="World Airports"
    entityLabel="airports"
  />
);
