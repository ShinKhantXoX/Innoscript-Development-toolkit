import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const RANGES = ['24h', '7d', '30d', '90d'] as const;
type Range = typeof RANGES[number];

const generateApiData = (range: Range) => {
  const points = range === '24h' ? 24 : range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const labels24h = Array.from({ length: 24 }, (_, i) => `${i}:00`);
  const labels7d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const labels30d = Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`);
  const labels90d = Array.from({ length: 90 }, (_, i) => `Day ${i + 1}`);
  const labels = range === '24h' ? labels24h : range === '7d' ? labels7d : range === '30d' ? labels30d : labels90d;
  return labels.map((label, i) => ({
    label,
    requests: Math.floor(800 + Math.sin(i * 0.5) * 300 + Math.random() * 200),
    errors: Math.floor(10 + Math.random() * 30),
    latency: Math.floor(80 + Math.sin(i * 0.3) * 40 + Math.random() * 20),
  }));
};

const buildData = [
  { name: 'Mon', builds: 12, pass: 11, fail: 1 },
  { name: 'Tue', builds: 18, pass: 16, fail: 2 },
  { name: 'Wed', builds: 15, pass: 14, fail: 1 },
  { name: 'Thu', builds: 22, pass: 20, fail: 2 },
  { name: 'Fri', builds: 28, pass: 26, fail: 2 },
  { name: 'Sat', builds: 8, pass: 8, fail: 0 },
  { name: 'Sun', builds: 5, pass: 5, fail: 0 },
];

const langData = [
  { name: 'TypeScript', value: 42, color: '#00D2FF' },
  { name: 'React/JSX', value: 28, color: '#FF6B35' },
  { name: 'Python', value: 14, color: '#784BA0' },
  { name: 'Go', value: 10, color: '#00D464' },
  { name: 'Other', value: 6, color: '#FF3CAC' },
];

const SUMMARY_STATS = [
  { label: 'Total API Requests', value: '2.4M', change: '+18%', up: true, color: '#00D2FF' },
  { label: 'Avg Response Time', value: '112ms', change: '-8ms', up: true, color: '#00D464' },
  { label: 'Error Rate', value: '0.32%', change: '-0.1%', up: true, color: '#FF6B35' },
  { label: 'Build Success Rate', value: '94.8%', change: '+2.1%', up: true, color: '#784BA0' },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(4,8,15,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '12px' }}>
      <div style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '6px' }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: p.color }} />
          <span style={{ color: 'rgba(255,255,255,0.6)' }}>{p.name}:</span>
          <span style={{ color: '#fff', fontWeight: 600 }}>{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</span>
        </div>
      ))}
    </div>
  );
};

export const AnalyticsPage: React.FC = () => {
  const [range, setRange] = useState<Range>('7d');
  const data = generateApiData(range);

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, color: '#fff', fontWeight: 800 }}>Analytics Dashboard</h2>
          <p style={{ margin: '3px 0 0', color: 'rgba(255,255,255,0.35)', fontSize: '12.5px' }}>Real-time insights across all services</p>
        </div>
        <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '3px' }}>
          {RANGES.map(r => (
            <button key={r} onClick={() => setRange(r)} style={{ height: '30px', padding: '0 14px', borderRadius: '7px', background: range === r ? 'rgba(120,75,160,0.25)' : 'transparent', border: `1px solid ${range === r ? 'rgba(120,75,160,0.4)' : 'transparent'}`, color: range === r ? '#784BA0' : 'rgba(255,255,255,0.35)', fontSize: '12px', fontWeight: range === r ? 700 : 400, cursor: 'pointer', transition: 'all 0.2s' }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
        {SUMMARY_STATS.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            style={{ borderRadius: '12px', padding: '16px 18px', background: 'rgba(255,255,255,0.03)', border: `1px solid ${s.color}20`, position: 'relative', overflow: 'hidden' }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, ${s.color}80, transparent)` }} />
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', marginBottom: '5px' }}>{s.label}</div>
            <div style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 800 }}>{s.value}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
              <i className={s.up ? 'pi pi-arrow-up' : 'pi pi-arrow-down'} style={{ fontSize: '9px', color: s.up ? '#00D464' : '#FF3CAC' }} />
              <span style={{ color: s.up ? '#00D464' : '#FF3CAC', fontSize: '11px', fontWeight: 600 }}>{s.change}</span>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11px' }}>this period</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* API Traffic chart */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        style={{ borderRadius: '14px', padding: '20px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <i className="pi pi-chart-line" style={{ color: '#00D2FF', fontSize: '14px' }} />
          <span style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>API Traffic Overview</span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00D2FF" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#00D2FF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="errGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF3CAC" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#FF3CAC" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="label" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', paddingTop: '8px' }} />
            <Area type="monotone" dataKey="requests" name="Requests" stroke="#00D2FF" strokeWidth={2} fill="url(#reqGrad)" dot={false} />
            <Area type="monotone" dataKey="errors" name="Errors" stroke="#FF3CAC" strokeWidth={1.5} fill="url(#errGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Two charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>

        {/* Build stats */}
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
          style={{ borderRadius: '14px', padding: '20px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
            <i className="pi pi-chart-bar" style={{ color: '#FF6B35', fontSize: '13px' }} />
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '13.5px' }}>Build Statistics (7d)</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={buildData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barSize={10} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="pass" name="Passed" fill="#00D464" radius={[3, 3, 0, 0]} />
              <Bar dataKey="fail" name="Failed" fill="#FF3CAC" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Language breakdown */}
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
          style={{ borderRadius: '14px', padding: '20px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
            <i className="pi pi-code" style={{ color: '#784BA0', fontSize: '13px' }} />
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '13.5px' }}>Code Generation Breakdown</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={langData} cx="50%" cy="50%" innerRadius={42} outerRadius={65} dataKey="value" strokeWidth={0}>
                  {langData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} opacity={0.85} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {langData.map(l => (
                <div key={l.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: l.color, flexShrink: 0 }} />
                  <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', flex: 1 }}>{l.name}</span>
                  <span style={{ color: l.color, fontSize: '12px', fontWeight: 700 }}>{l.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Latency chart */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        style={{ borderRadius: '14px', padding: '20px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <i className="pi pi-clock" style={{ color: '#00D464', fontSize: '14px' }} />
          <span style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>Response Latency (ms)</span>
          <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.25)', fontSize: '12px' }}>P50 avg: 112ms · P95: 380ms</span>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="label" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="latency" name="Latency (ms)" stroke="#00D464" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#00D464' }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};
