import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';

const sparkData = [
  { v: 42 }, { v: 58 }, { v: 45 }, { v: 72 }, { v: 61 }, { v: 88 }, { v: 75 },
  { v: 90 }, { v: 84 }, { v: 96 }, { v: 78 }, { v: 105 }, { v: 92 }, { v: 118 },
];

const apiCallData = [
  { v: 320 }, { v: 450 }, { v: 380 }, { v: 520 }, { v: 490 }, { v: 610 }, { v: 580 },
  { v: 720 }, { v: 650 }, { v: 810 }, { v: 740 }, { v: 890 }, { v: 820 }, { v: 960 },
];

const STATS = [
  { label: 'API Calls Today', value: '24,891', change: '+12.4%', up: true, icon: 'pi pi-bolt', color: '#FF6B35', data: apiCallData },
  { label: 'Builds Completed', value: '147', change: '+8.1%', up: true, icon: 'pi pi-check-circle', color: '#00D2FF', data: sparkData },
  { label: 'Deployments', value: '38', change: '+3.2%', up: true, icon: 'pi pi-server', color: '#784BA0', data: sparkData },
  { label: 'Active Users', value: '12', change: '-1', up: false, icon: 'pi pi-users', color: '#FF3CAC', data: sparkData },
];

const RECENT_ACTIVITY = [
  { id: 1, type: 'deploy', msg: 'Production deployment successful', sub: 'v2.4.1 → main branch', time: '2m ago', color: '#00D464', icon: 'pi pi-check' },
  { id: 2, type: 'build', msg: 'Build #147 completed', sub: 'React App — 4.2s', time: '8m ago', color: '#00D2FF', icon: 'pi pi-cog' },
  { id: 3, type: 'api', msg: 'API rate limit warning', sub: 'Payment service endpoint', time: '15m ago', color: '#FF6B35', icon: 'pi pi-exclamation-triangle' },
  { id: 4, type: 'vault', msg: 'New secret added to Vault', sub: 'STRIPE_SECRET_KEY stored', time: '32m ago', color: '#784BA0', icon: 'pi pi-shield' },
  { id: 5, type: 'team', msg: 'New team member invited', sub: 'sarah@innoscript.dev', time: '1h ago', color: '#FF3CAC', icon: 'pi pi-user-plus' },
  { id: 6, type: 'deploy', msg: 'Staging environment updated', sub: 'feature/auth-revamp', time: '2h ago', color: '#00D464', icon: 'pi pi-check' },
];

const QUICK_TOOLS = [
  { id: 'code-gen', label: 'Code Generator', icon: 'pi pi-code', color: '#FF6B35', desc: 'Generate boilerplate code' },
  { id: 'ui-gen', label: 'UI Generator', icon: 'pi pi-palette', color: '#00D2FF', desc: 'AI-powered UI components', badge: 'AI' },
  { id: 'api-builder', label: 'API Builder', icon: 'pi pi-bolt', color: '#FF3CAC', desc: 'Design & test APIs', badge: 'NEW' },
  { id: 'vault', label: 'Secure Vault', icon: 'pi pi-shield', color: '#784BA0', desc: 'Manage secrets & keys' },
];

const SERVICE_STATUS = [
  { label: 'API Gateway', status: 'operational', uptime: '99.98%' },
  { label: 'Build Server', status: 'operational', uptime: '99.95%' },
  { label: 'Deploy Engine', status: 'operational', uptime: '100%' },
  { label: 'CDN', status: 'operational', uptime: '99.99%' },
  { label: 'Database', status: 'operational', uptime: '99.97%' },
  { label: 'Auth Service', status: 'degraded', uptime: '98.12%' },
];

interface OverviewPageProps {
  onNavigate: (id: string) => void;
  userName: string;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate, userName }) => {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          borderRadius: '16px', padding: '20px 24px',
          background: 'linear-gradient(135deg, rgba(255,107,53,0.12) 0%, rgba(255,60,172,0.08) 50%, rgba(120,75,160,0.1) 100%)',
          border: '1px solid rgba(255,107,53,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
        }}
      >
        <div>
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '12px', marginBottom: '3px' }}>
            {greeting} — {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>
            Welcome back, <span style={{ background: 'linear-gradient(135deg, #FF6B35, #FF3CAC)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{userName}</span> 👋
          </h2>
          <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.35)', fontSize: '13px' }}>
            Your portal is healthy. 6 services running, 0 critical alerts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['pi pi-code', 'pi pi-palette', 'pi pi-bolt'].map((icon, i) => (
            <div key={i} style={{
              width: '38px', height: '38px', borderRadius: '10px',
              background: `rgba(255,255,255,0.05)`, border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <i className={icon} style={{ color: ['#FF6B35', '#00D2FF', '#FF3CAC'][i], fontSize: '14px' }} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            style={{
              borderRadius: '14px', padding: '18px 20px',
              background: 'rgba(255,255,255,0.03)',
              border: `1px solid ${stat.color}22`,
              position: 'relative', overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, ${stat.color}60, transparent)` }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11.5px', marginBottom: '6px', fontWeight: 500 }}>{stat.label}</div>
                <div style={{ color: '#fff', fontSize: '1.7rem', fontWeight: 800, lineHeight: 1 }}>{stat.value}</div>
                <div style={{ marginTop: '5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <i className={stat.up ? 'pi pi-arrow-up' : 'pi pi-arrow-down'} style={{ fontSize: '9px', color: stat.up ? '#00D464' : '#FF3CAC' }} />
                  <span style={{ color: stat.up ? '#00D464' : '#FF3CAC', fontSize: '11px', fontWeight: 600 }}>{stat.change}</span>
                  <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px' }}>vs yesterday</span>
                </div>
              </div>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${stat.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <i className={stat.icon} style={{ color: stat.color, fontSize: '14px' }} />
              </div>
            </div>
            <div style={{ height: '44px', marginTop: '10px' }}>
              <ResponsiveContainer width="100%" height={44}>
                <AreaChart data={stat.data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`grad-${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={stat.color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={stat.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke={stat.color} strokeWidth={1.5} fill={`url(#grad-${i})`} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main content row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '14px' }}>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{
            borderRadius: '14px', padding: '20px',
            background: 'rgba(255,255,255,0.025)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <i className="pi pi-history" style={{ color: '#00D2FF', fontSize: '14px' }} />
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>Recent Activity</span>
            </div>
            <button style={{ background: 'none', border: 'none', color: 'rgba(0,210,255,0.6)', fontSize: '11px', cursor: 'pointer', fontWeight: 600 }}>View all →</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {RECENT_ACTIVITY.map((act, i) => (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + i * 0.06 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px',
                  borderRadius: '10px', cursor: 'default',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.03)'}
                onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = 'transparent'}
              >
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: `${act.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className={act.icon} style={{ color: act.color, fontSize: '12px' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '12.5px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{act.msg}</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px', marginTop: '1px' }}>{act.sub}</div>
                </div>
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '10.5px', whiteSpace: 'nowrap', flexShrink: 0 }}>{act.time}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* Quick Tools */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            style={{
              borderRadius: '14px', padding: '18px',
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <i className="pi pi-th-large" style={{ color: '#FF6B35', fontSize: '13px' }} />
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '13.5px' }}>Quick Access</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {QUICK_TOOLS.map((tool, i) => (
                <motion.button
                  key={tool.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.35 + i * 0.07 }}
                  onClick={() => onNavigate(tool.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '11px', padding: '10px 12px',
                    borderRadius: '10px', background: 'rgba(255,255,255,0.025)',
                    border: `1px solid ${tool.color}18`, cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', width: '100%',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = `${tool.color}12`; (e.currentTarget as HTMLButtonElement).style.borderColor = `${tool.color}35`; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.025)'; (e.currentTarget as HTMLButtonElement).style.borderColor = `${tool.color}18`; }}
                >
                  <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: `${tool.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className={tool.icon} style={{ color: tool.color, fontSize: '12px' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '12px', fontWeight: 600 }}>{tool.label}</div>
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px' }}>{tool.desc}</div>
                  </div>
                  {tool.badge && (
                    <span style={{ background: 'linear-gradient(135deg, #FF3CAC, #784BA0)', borderRadius: '4px', padding: '1px 6px', fontSize: '8px', fontWeight: 800, color: '#fff', flexShrink: 0 }}>
                      {tool.badge}
                    </span>
                  )}
                  <i className="pi pi-arrow-right" style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px', flexShrink: 0 }} />
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Service Status */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            style={{
              borderRadius: '14px', padding: '18px',
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <i className="pi pi-server" style={{ color: '#784BA0', fontSize: '13px' }} />
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '13.5px' }}>Service Status</span>
              <span style={{ marginLeft: 'auto', background: 'rgba(0,212,100,0.12)', border: '1px solid rgba(0,212,100,0.25)', borderRadius: '20px', padding: '2px 9px', fontSize: '10px', color: '#00D464', fontWeight: 700 }}>
                5/6 Operational
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {SERVICE_STATUS.map((svc, i) => (
                <div key={svc.label} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '7px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)' }}>
                  <span className={svc.status === 'operational' ? 'animate-pulse' : ''} style={{ width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0, background: svc.status === 'operational' ? '#00D464' : '#FF6B35', boxShadow: svc.status === 'operational' ? '0 0 7px #00D464' : '0 0 7px #FF6B35', display: 'inline-block' }} />
                  <span style={{ flex: 1, color: 'rgba(255,255,255,0.7)', fontSize: '12px' }}>{svc.label}</span>
                  <span style={{ color: svc.status === 'operational' ? 'rgba(0,212,100,0.6)' : 'rgba(255,107,53,0.7)', fontSize: '10.5px', fontWeight: 600 }}>{svc.uptime}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};