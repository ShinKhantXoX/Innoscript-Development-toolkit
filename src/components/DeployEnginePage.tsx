import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Deployment {
  id: string; env: string; branch: string; status: 'success' | 'failed' | 'running' | 'pending';
  version: string; time: string; duration: string; author: string; commit: string;
}

const DEPLOYMENTS: Deployment[] = [
  { id: 'd1', env: 'Production', branch: 'main', status: 'success', version: 'v2.4.1', time: '2h ago', duration: '3m 12s', author: 'Admin', commit: 'feat: add OAuth2 support' },
  { id: 'd2', env: 'Staging', branch: 'develop', status: 'success', version: 'v2.5.0-rc1', time: '4h ago', duration: '2m 48s', author: 'Dev Engineer', commit: 'fix: resolve token refresh bug' },
  { id: 'd3', env: 'Development', branch: 'feature/ui-revamp', status: 'running', version: 'v2.5.0-dev', time: 'just now', duration: '1m 34s', author: 'Dev Engineer', commit: 'chore: update UI components' },
  { id: 'd4', env: 'Production', branch: 'main', status: 'failed', version: 'v2.4.0', time: '1d ago', duration: '1m 08s', author: 'Admin', commit: 'hotfix: critical auth bypass' },
  { id: 'd5', env: 'Staging', branch: 'develop', status: 'success', version: 'v2.4.1-rc2', time: '2d ago', duration: '3m 02s', author: 'Admin', commit: 'test: add integration tests' },
];

const ENV_CONFIG = [
  { name: 'Production', color: '#FF3CAC', icon: 'pi pi-globe', version: 'v2.4.1', uptime: '99.99%', region: 'US-East-1', lastDeploy: '2h ago', instances: 4 },
  { name: 'Staging', color: '#FF6B35', icon: 'pi pi-desktop', version: 'v2.5.0-rc1', uptime: '99.95%', region: 'US-West-2', lastDeploy: '4h ago', instances: 2 },
  { name: 'Development', color: '#00D2FF', icon: 'pi pi-code', version: 'v2.5.0-dev', uptime: '98.2%', region: 'EU-Central-1', lastDeploy: 'just now', instances: 1 },
];

const STATUS_MAP = {
  success: { color: '#00D464', bg: 'rgba(0,212,100,0.12)', icon: 'pi pi-check-circle', label: 'Success' },
  failed: { color: '#FF3CAC', bg: 'rgba(255,60,172,0.12)', icon: 'pi pi-times-circle', label: 'Failed' },
  running: { color: '#FF6B35', bg: 'rgba(255,107,53,0.12)', icon: 'pi pi-spin pi-spinner', label: 'Running' },
  pending: { color: '#784BA0', bg: 'rgba(120,75,160,0.12)', icon: 'pi pi-clock', label: 'Pending' },
};

export const DeployEnginePage: React.FC = () => {
  const [selectedEnv, setSelectedEnv] = useState<string | null>(null);
  const [deploying, setDeploying] = useState<string | null>(null);
  const [deployments, setDeployments] = useState<Deployment[]>(DEPLOYMENTS);
  const [logOpen, setLogOpen] = useState<string | null>(null);
  const [branch, setBranch] = useState('main');

  const handleDeploy = async (envName: string) => {
    setDeploying(envName);
    const newDeploy: Deployment = {
      id: 'new_' + Date.now(),
      env: envName, branch,
      status: 'running',
      version: 'v2.5.1-build',
      time: 'just now', duration: '0s',
      author: 'Admin',
      commit: 'Triggered from portal',
    };
    setDeployments(prev => [newDeploy, ...prev]);
    await new Promise(r => setTimeout(r, 3000));
    setDeployments(prev => prev.map(d => d.id === newDeploy.id ? { ...d, status: 'success', duration: '2m 55s' } : d));
    setDeploying(null);
  };

  const BUILD_LOGS = [
    '[00:00] 🚀 Starting deployment pipeline...',
    '[00:02] ✅ Source code fetched from branch: ' + branch,
    '[00:08] ✅ Dependencies installed (npm ci)',
    '[00:42] ✅ TypeScript compilation successful',
    '[00:58] ✅ Tests passed (147 tests, 0 failures)',
    '[01:14] ✅ Build artifacts generated (4.2MB)',
    '[01:28] ✅ Docker image built and tagged',
    '[01:45] ✅ Health checks passed',
    '[02:12] ✅ Blue-green swap completed',
    '[02:15] 🎉 Deployment successful!',
  ];

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Environment cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
        {ENV_CONFIG.map((env, i) => (
          <motion.div
            key={env.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            style={{
              borderRadius: '14px', padding: '20px',
              background: selectedEnv === env.name ? `${env.color}0e` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${selectedEnv === env.name ? env.color + '40' : 'rgba(255,255,255,0.07)'}`,
              cursor: 'pointer', transition: 'all 0.25s',
              position: 'relative', overflow: 'hidden',
            }}
            onClick={() => setSelectedEnv(selectedEnv === env.name ? null : env.name)}
            whileHover={{ scale: 1.01 }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, ${env.color}80, transparent)` }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${env.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className={env.icon} style={{ color: env.color, fontSize: '14px' }} />
                </div>
                <div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>{env.name}</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>{env.version}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(0,212,100,0.1)', border: '1px solid rgba(0,212,100,0.2)', borderRadius: '20px', padding: '3px 9px' }}>
                <span className="animate-pulse" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00D464', display: 'inline-block' }} />
                <span style={{ color: '#00D464', fontSize: '10px', fontWeight: 700 }}>Live</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
              {[['Uptime', env.uptime], ['Region', env.region], ['Instances', env.instances.toString()], ['Last Deploy', env.lastDeploy]].map(([k, v]) => (
                <div key={k} style={{ padding: '8px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', marginBottom: '2px' }}>{k}</div>
                  <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12.5px', fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={e => { e.stopPropagation(); handleDeploy(env.name); }}
                disabled={!!deploying}
                style={{
                  flex: 1, height: '34px', borderRadius: '8px', border: 'none', cursor: deploying ? 'not-allowed' : 'pointer',
                  background: deploying === env.name ? `${env.color}20` : `linear-gradient(135deg, ${env.color}CC, ${env.color}88)`,
                  color: '#fff', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  opacity: deploying && deploying !== env.name ? 0.4 : 1,
                  transition: 'all 0.2s',
                }}
              >
                {deploying === env.name
                  ? <><i className="pi pi-spin pi-spinner" style={{ fontSize: '11px' }} /> Deploying…</>
                  : <><i className="pi pi-cloud-upload" style={{ fontSize: '11px' }} /> Deploy</>}
              </button>
              <button
                onClick={e => { e.stopPropagation(); setLogOpen(env.name); }}
                style={{ height: '34px', padding: '0 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <i className="pi pi-file-o" style={{ fontSize: '11px' }} /> Logs
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Branch selector */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 18px', borderRadius: '12px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <i className="pi pi-code-branch" style={{ color: '#784BA0', fontSize: '14px' }} />
        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12.5px', fontWeight: 600 }}>Deploy Branch:</span>
        <div style={{ position: 'relative', flex: 1, maxWidth: '280px' }}>
          <select value={branch} onChange={e => setBranch(e.target.value)} style={{ width: '100%', height: '32px', background: 'rgba(120,75,160,0.12)', border: '1px solid rgba(120,75,160,0.3)', borderRadius: '7px', color: '#784BA0', fontSize: '12px', fontWeight: 700, padding: '0 10px', outline: 'none', appearance: 'none', cursor: 'pointer' }}>
            <option style={{ background: '#08101C' }} value="main">main</option>
            <option style={{ background: '#08101C' }} value="develop">develop</option>
            <option style={{ background: '#08101C' }} value="feature/ui-revamp">feature/ui-revamp</option>
            <option style={{ background: '#08101C' }} value="hotfix/security">hotfix/security</option>
          </select>
          <i className="pi pi-chevron-down" style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', fontSize: '9px', color: '#784BA0', pointerEvents: 'none' }} />
        </div>
        <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px' }}>→</span>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{selectedEnv ?? 'Select environment above to deploy'}</span>
      </motion.div>

      {/* Deployment history */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{ borderRadius: '14px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="pi pi-history" style={{ color: '#FF6B35', fontSize: '14px' }} />
          <span style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>Deployment History</span>
          <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.25)', fontSize: '12px' }}>{deployments.length} total</span>
        </div>
        <div style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Environment', 'Branch', 'Version', 'Commit', 'Author', 'Duration', 'Status', 'Time'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.25)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {deployments.map((d, i) => {
                const s = STATUS_MAP[d.status];
                const envColor = ENV_CONFIG.find(e => e.name === d.env)?.color ?? '#fff';
                return (
                  <motion.tr key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.025)', transition: 'background 0.15s', cursor: 'default' }}
                    onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: `${envColor}15`, border: `1px solid ${envColor}30`, borderRadius: '5px', padding: '2px 8px', color: envColor, fontSize: '11px', fontWeight: 700 }}>{d.env}</span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.55)', fontSize: '12px', fontFamily: 'monospace' }}>{d.branch}</td>
                    <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontFamily: 'monospace' }}>{d.version}</td>
                    <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.45)', fontSize: '11.5px', maxWidth: '180px' }}>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>{d.commit}</span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.55)', fontSize: '12px' }}>{d.author}</td>
                    <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.4)', fontSize: '11.5px', fontFamily: 'monospace' }}>{d.duration}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: s.bg, borderRadius: '6px', padding: '3px 8px', color: s.color, fontSize: '11px', fontWeight: 600 }}>
                        <i className={s.icon} style={{ fontSize: '9px' }} />{s.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.3)', fontSize: '11.5px' }}>{d.time}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Log modal */}
      <AnimatePresence>
        {logOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', backdropFilter: 'blur(8px)' }}
            onClick={() => setLogOpen(null)}
          >
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: '640px', borderRadius: '16px', background: '#04080F', border: '1px solid rgba(255,107,53,0.2)', overflow: 'hidden' }}
            >
              <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="pi pi-file-o" style={{ color: '#FF6B35' }} />
                <span style={{ color: '#fff', fontWeight: 700 }}>Deployment Logs — {logOpen}</span>
                <button onClick={() => setLogOpen(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: '16px' }}>×</button>
              </div>
              <div style={{ padding: '16px 20px', fontFamily: 'monospace', fontSize: '12px', lineHeight: 1.8, maxHeight: '400px', overflow: 'auto', background: 'rgba(0,0,0,0.4)' }}>
                {BUILD_LOGS.map((line, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                    style={{ color: line.includes('✅') ? '#00D464' : line.includes('🎉') ? '#FF6B35' : line.includes('🚀') ? '#00D2FF' : 'rgba(255,255,255,0.55)' }}
                  >{line}</motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
