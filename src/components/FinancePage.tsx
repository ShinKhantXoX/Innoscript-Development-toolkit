import React, { useState } from 'react';
import { motion } from 'motion/react';
import { InvoiceGeneratorPage } from './InvoiceGeneratorPage';

const INVOICES = [
  { id: 'INV-2024-001', client: 'Acme Corporation',   amount: 4800,  status: 'paid',    date: '2024-01-15', due: '2024-02-15', service: 'Web Development' },
  { id: 'INV-2024-002', client: 'TechFlow Ltd',        amount: 2350,  status: 'pending', date: '2024-02-01', due: '2024-03-01', service: 'UI/UX Design' },
  { id: 'INV-2024-003', client: 'Global Ventures',     amount: 9200,  status: 'paid',    date: '2024-02-10', due: '2024-03-10', service: 'API Integration' },
  { id: 'INV-2024-004', client: 'StartupXYZ',          amount: 1500,  status: 'overdue', date: '2024-01-20', due: '2024-02-20', service: 'Consulting' },
  { id: 'INV-2024-005', client: 'DataSync Inc',        amount: 6750,  status: 'draft',   date: '2024-03-01', due: '2024-04-01', service: 'Data Pipeline' },
  { id: 'INV-2024-006', client: 'CloudNet Solutions',  amount: 3100,  status: 'paid',    date: '2024-03-05', due: '2024-04-05', service: 'Cloud Setup' },
  { id: 'INV-2024-007', client: 'Retail Masters',      amount: 5400,  status: 'pending', date: '2024-03-12', due: '2024-04-12', service: 'Mobile App' },
  { id: 'INV-2024-008', client: 'InnoTech Partners',   amount: 7800,  status: 'paid',    date: '2024-03-18', due: '2024-04-18', service: 'DevOps Setup' },
];

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  paid:    { label: 'Paid',    color: '#00E5A0', bg: '#00E5A015', icon: 'pi-check-circle' },
  pending: { label: 'Pending', color: '#F7C948', bg: '#F7C94815', icon: 'pi-clock' },
  overdue: { label: 'Overdue', color: '#FF4D4D', bg: '#FF4D4D15', icon: 'pi-exclamation-circle' },
  draft:   { label: 'Draft',   color: '#8B8FA8', bg: '#8B8FA815', icon: 'pi-file-edit' },
};

const FINANCE_TOOLS = [
  {
    id: 'invoice-generator',
    title: 'Invoice Generator',
    description: 'Create professional invoices with live preview, line items, tax & discount. Print or download as PDF instantly.',
    icon: 'pi-file-edit',
    gradient: 'linear-gradient(135deg, #FF3CAC, #784BA0)',
    glow: '#FF3CAC',
    badge: 'NEW',
    badgeColor: '#FF3CAC',
    stats: ['PDF Export', 'Live Preview', 'Custom Branding'],
  },
];

export const FinancePage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [view, setView] = useState<'dashboard' | 'invoice-generator'>('dashboard');

  if (view === 'invoice-generator') {
    return <InvoiceGeneratorPage onBack={() => setView('dashboard')} />;
  }

  const filtered = INVOICES.filter(inv => {
    const matchSearch =
      inv.id.toLowerCase().includes(search.toLowerCase()) ||
      inv.client.toLowerCase().includes(search.toLowerCase()) ||
      inv.service.toLowerCase().includes(search.toLowerCase());
    const matchFilter = activeFilter === 'all' || inv.status === activeFilter;
    return matchSearch && matchFilter;
  });

  const totalPaid    = INVOICES.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
  const totalPending = INVOICES.filter(i => i.status === 'pending').reduce((s, i) => s + i.amount, 0);
  const totalOverdue = INVOICES.filter(i => i.status === 'overdue').reduce((s, i) => s + i.amount, 0);

  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  return (
    <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', height: '100%', padding: '28px 32px' }}>

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        style={{ marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #00E5A022, #00E5A00c)',
            border: '1px solid #00E5A030',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 24px #00E5A020',
          }}>
            <i className="pi pi-wallet" style={{ fontSize: '18px', color: '#00E5A0' }} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' }}>Finance</h1>
            <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>Financial overview &amp; management</p>
          </div>
        </div>
        
      </motion.div>

      {/* ── Summary Cards ── */}
      

      {/* ── Finance Tools ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.12 }}
        style={{ marginBottom: '28px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <div style={{ width: '3px', height: '16px', borderRadius: '2px', background: 'linear-gradient(180deg, #FF3CAC, #784BA0)' }} />
          <h2 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#fff' }}>Finance Tools</h2>
          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)' }}>· {FINANCE_TOOLS.length} tools available</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
          {FINANCE_TOOLS.map((tool, i) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.15 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => !tool.disabled && setView('invoice-generator')}
              style={{
                background: 'rgba(255,255,255,0.025)',
                border: `1px solid rgba(255,255,255,0.07)`,
                borderRadius: '16px',
                padding: '20px',
                cursor: tool.disabled ? 'not-allowed' : 'pointer',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.25s',
                opacity: tool.disabled ? 0.55 : 1,
              }}
              whileHover={!tool.disabled ? { y: -3, scale: 1.01 } : {}}
              onMouseEnter={e => {
                if (tool.disabled) return;
                const el = e.currentTarget as HTMLDivElement;
                el.style.border = `1px solid ${tool.glow}30`;
                el.style.boxShadow = `0 8px 32px ${tool.glow}18`;
                el.style.background = 'rgba(255,255,255,0.04)';
              }}
              onMouseLeave={e => {
                if (tool.disabled) return;
                const el = e.currentTarget as HTMLDivElement;
                el.style.border = '1px solid rgba(255,255,255,0.07)';
                el.style.boxShadow = 'none';
                el.style.background = 'rgba(255,255,255,0.025)';
              }}
            >
              {/* Glow blob */}
              <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '80px', height: '80px', borderRadius: '50%', background: tool.gradient, opacity: 0.07, filter: 'blur(24px)', pointerEvents: 'none' }} />

              {/* Badge */}
              

              {/* Icon */}
              <div style={{
                width: '44px', height: '44px', borderRadius: '13px',
                background: tool.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '14px', boxShadow: `0 6px 20px ${tool.glow}35`,
              }}>
                <i className={`pi ${tool.icon}`} style={{ fontSize: '19px', color: '#fff' }} />
              </div>

              <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>{tool.title}</div>
              <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.4)', lineHeight: '1.55', marginBottom: '14px' }}>{tool.description}</div>

              {/* Feature tags */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {tool.stats.map(s => (
                  <span key={s} style={{
                    fontSize: '10px', padding: '2px 8px', borderRadius: '20px',
                    background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.35)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}>{s}</span>
                ))}
              </div>

              {/* CTA */}
              {!tool.disabled && (
                <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, background: tool.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Open Tool</span>
                  <div style={{ width: '26px', height: '26px', borderRadius: '8px', background: tool.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="pi pi-arrow-right" style={{ fontSize: '11px', color: '#fff' }} />
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Invoice Section ── */}
      
    </div>
  );
};