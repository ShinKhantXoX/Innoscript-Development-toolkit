// ─── NOTE: MYANMAR_DATA removed — data is now fetched live from Google Sheets.
// Only visual styling constants (colors, known state list) are kept here.

export const MYANMAR_STATE_REGIONS = [
  'All',
  'Ayeyarwady', 'Bago', 'Magway', 'Mandalay', 'Sagaing', 'Tanintharyi', 'Yangon',
  'Chin', 'Kachin', 'Kayah', 'Kayin', 'Mon', 'Rakhine', 'Shan',
  'Naypyidaw',
];

export const MYANMAR_STATE_COLORS: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  Ayeyarwady: { bg: 'rgba(0,210,255,0.1)',    border: 'rgba(0,210,255,0.28)',   text: '#00D2FF', dot: '#00D2FF' },
  Bago:       { bg: 'rgba(255,180,0,0.1)',     border: 'rgba(255,180,0,0.28)',   text: '#FFB400', dot: '#FFB400' },
  Magway:     { bg: 'rgba(255,107,53,0.1)',    border: 'rgba(255,107,53,0.28)',  text: '#FF6B35', dot: '#FF6B35' },
  Mandalay:   { bg: 'rgba(169,126,219,0.12)',  border: 'rgba(169,126,219,0.3)', text: '#A97EDB', dot: '#A97EDB' },
  Sagaing:    { bg: 'rgba(0,229,160,0.1)',     border: 'rgba(0,229,160,0.28)',   text: '#00E5A0', dot: '#00E5A0' },
  Tanintharyi:{ bg: 'rgba(255,60,172,0.1)',    border: 'rgba(255,60,172,0.28)',  text: '#FF3CAC', dot: '#FF3CAC' },
  Yangon:     { bg: 'rgba(255,215,0,0.1)',     border: 'rgba(255,215,0,0.28)',   text: '#FFD700', dot: '#FFD700' },
  Chin:       { bg: 'rgba(100,200,255,0.1)',   border: 'rgba(100,200,255,0.28)', text: '#64C8FF', dot: '#64C8FF' },
  Kachin:     { bg: 'rgba(80,220,120,0.1)',    border: 'rgba(80,220,120,0.28)',  text: '#50DC78', dot: '#50DC78' },
  Kayah:      { bg: 'rgba(255,130,100,0.1)',   border: 'rgba(255,130,100,0.28)', text: '#FF8264', dot: '#FF8264' },
  Kayin:      { bg: 'rgba(0,229,160,0.1)',     border: 'rgba(0,229,160,0.28)',   text: '#00E5A0', dot: '#00E5A0' },
  Mon:        { bg: 'rgba(169,126,219,0.12)',  border: 'rgba(169,126,219,0.3)', text: '#A97EDB', dot: '#A97EDB' },
  Rakhine:    { bg: 'rgba(255,180,0,0.1)',     border: 'rgba(255,180,0,0.28)',   text: '#FFB400', dot: '#FFB400' },
  Shan:       { bg: 'rgba(255,107,53,0.1)',    border: 'rgba(255,107,53,0.28)',  text: '#FF6B35', dot: '#FF6B35' },
  Naypyidaw:  { bg: 'rgba(0,210,255,0.1)',     border: 'rgba(0,210,255,0.28)',   text: '#00D2FF', dot: '#00D2FF' },
};