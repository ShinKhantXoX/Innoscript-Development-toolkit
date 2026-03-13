import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Secret {
  id: string; name: string; value: string; category: string;
  createdAt: string; updatedAt: string; masked: boolean;
}

const CATEGORIES = ['All', 'API Keys', 'Tokens', 'Database', 'Secrets', 'Certificates'];
const CAT_COLORS: Record<string, string> = {
  'API Keys': '#FF6B35', 'Tokens': '#00D2FF', 'Database': '#784BA0', 'Secrets': '#FF3CAC', 'Certificates': '#00D464',
};

const INIT_SECRETS: Secret[] = [
  { id: '1', name: 'OPENAI_API_KEY', value: 'sk-proj-abc123def456ghi789...', category: 'API Keys', createdAt: '2024-01-15', updatedAt: '2024-03-10', masked: true },
  { id: '2', name: 'STRIPE_SECRET_KEY', value: 'sk_live_51HxxxxxYYYYYZZZZZ...', category: 'API Keys', createdAt: '2024-01-20', updatedAt: '2024-02-28', masked: true },
  { id: '3', name: 'DATABASE_URL', value: 'postgresql://user:pass@host:5432/db', category: 'Database', createdAt: '2024-01-10', updatedAt: '2024-01-10', masked: true },
  { id: '4', name: 'JWT_SECRET', value: 'innoscript_jwt_super_secret_2024_key', category: 'Secrets', createdAt: '2024-01-10', updatedAt: '2024-03-01', masked: true },
  { id: '5', name: 'GITHUB_TOKEN', value: 'ghp_xxxxxxxxxxxxxxxxxxxx', category: 'Tokens', createdAt: '2024-02-01', updatedAt: '2024-02-01', masked: true },
  { id: '6', name: 'AWS_ACCESS_KEY_ID', value: 'AKIAIOSFODNN7EXAMPLE', category: 'API Keys', createdAt: '2024-02-14', updatedAt: '2024-03-05', masked: true },
  { id: '7', name: 'REDIS_URL', value: 'redis://:password@redis.innoscript.dev:6379', category: 'Database', createdAt: '2024-01-22', updatedAt: '2024-01-22', masked: true },
  { id: '8', name: 'SESSION_SECRET', value: 'random_session_secret_phrase_here', category: 'Secrets', createdAt: '2024-01-10', updatedAt: '2024-01-10', masked: true },
];

export const SecureVaultPage: React.FC = () => {
  const [secrets, setSecrets] = useState<Secret[]>(INIT_SECRETS);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [vaultLocked, setVaultLocked] = useState(false);
  const [newSecret, setNewSecret] = useState({ name: '', value: '', category: 'API Keys' });

  const filtered = secrets.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'All' || s.category === activeCategory;
    return matchSearch && matchCat;
  });

  const toggleReveal = (id: string) => {
    if (vaultLocked) return;
    setRevealed(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const copySecret = (secret: Secret) => {
    navigator.clipboard.writeText(secret.value).catch(() => {});
    setCopied(secret.id);
    setTimeout(() => setCopied(null), 2000);
  };

  const deleteSecret = (id: string) => {
    setSecrets(prev => prev.filter(s => s.id !== id));
    setDeleteConfirm(null);
  };

  const addSecret = () => {
    if (!newSecret.name || !newSecret.value) return;
    setSecrets(prev => [...prev, {
      id: Date.now().toString(),
      ...newSecret,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      masked: true,
    }]);
    setNewSecret({ name: '', value: '', category: 'API Keys' });
    setShowAdd(false);
  };

  const maskedValue = (val: string) => {
    if (val.length <= 8) return '•'.repeat(val.length);
    return val.slice(0, 6) + '•'.repeat(Math.min(val.length - 10, 20)) + val.slice(-4);
  };

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(58,123,213,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="pi pi-shield" style={{ color: '#3A7BD5', fontSize: '16px' }} />
            </div>
            <h2 style={{ margin: 0, color: '#fff', fontWeight: 800, fontSize: '1.2rem' }}>Secure Vault</h2>
            {vaultLocked && (
              <span style={{ background: 'rgba(255,60,172,0.15)', border: '1px solid rgba(255,60,172,0.3)', borderRadius: '6px', padding: '2px 8px', color: '#FF3CAC', fontSize: '11px', fontWeight: 700 }}>
                <i className="pi pi-lock" style={{ fontSize: '9px', marginRight: '4px' }} />LOCKED
              </span>
            )}
          </div>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.35)', fontSize: '12.5px' }}>
            {secrets.length} secrets stored · End-to-end encrypted
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setVaultLocked(v => !v)} style={{ height: '36px', padding: '0 16px', borderRadius: '9px', background: vaultLocked ? 'rgba(255,60,172,0.15)' : 'rgba(255,255,255,0.05)', border: `1px solid ${vaultLocked ? 'rgba(255,60,172,0.3)' : 'rgba(255,255,255,0.09)'}`, color: vaultLocked ? '#FF3CAC' : 'rgba(255,255,255,0.5)', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <i className={`pi ${vaultLocked ? 'pi-lock' : 'pi-lock-open'}`} style={{ fontSize: '12px' }} />
            {vaultLocked ? 'Unlock Vault' : 'Lock Vault'}
          </button>
          <button onClick={() => setShowAdd(true)} style={{ height: '36px', padding: '0 16px', borderRadius: '9px', background: 'linear-gradient(135deg, #3A7BD5, #784BA0)', border: 'none', color: '#fff', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', boxShadow: '0 4px 18px rgba(58,123,213,0.3)' }}>
            <i className="pi pi-plus" style={{ fontSize: '11px' }} /> Add Secret
          </button>
        </div>
      </motion.div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px', maxWidth: '320px' }}>
          <i className="pi pi-search" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', fontSize: '12px', pointerEvents: 'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search secrets…" style={{ width: '100%', height: '36px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '9px', color: '#fff', fontSize: '12.5px', paddingLeft: '33px', paddingRight: '10px', outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} style={{ height: '34px', padding: '0 14px', borderRadius: '20px', background: activeCategory === cat ? `${CAT_COLORS[cat] ?? '#fff'}20` : 'rgba(255,255,255,0.03)', border: `1px solid ${activeCategory === cat ? (CAT_COLORS[cat] ?? 'rgba(255,255,255,0.4)') + '40' : 'rgba(255,255,255,0.07)'}`, color: activeCategory === cat ? (CAT_COLORS[cat] ?? '#fff') : 'rgba(255,255,255,0.4)', fontSize: '12px', fontWeight: activeCategory === cat ? 700 : 400, cursor: 'pointer', transition: 'all 0.2s' }}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Secrets grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '12px' }}>
        <AnimatePresence>
          {filtered.map((secret, i) => {
            const catColor = CAT_COLORS[secret.category] ?? '#fff';
            const isRevealed = revealed.has(secret.id) && !vaultLocked;
            return (
              <motion.div key={secret.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.25, delay: i * 0.04 }}
                style={{ borderRadius: '12px', padding: '16px', background: 'rgba(255,255,255,0.025)', border: `1px solid rgba(255,255,255,0.07)`, position: 'relative', overflow: 'hidden', transition: 'border-color 0.2s' }}
                onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = `${catColor}30`}
                onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', bottom: 0, borderRadius: '12px 0 0 12px', background: catColor }} />
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                      <span style={{ color: '#fff', fontWeight: 700, fontSize: '13px', fontFamily: 'monospace' }}>{secret.name}</span>
                      <span style={{ background: `${catColor}18`, border: `1px solid ${catColor}30`, borderRadius: '4px', padding: '1px 7px', color: catColor, fontSize: '9.5px', fontWeight: 700 }}>{secret.category}</span>
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px' }}>Updated {secret.updatedAt}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '5px', marginLeft: '8px' }}>
                    <button onClick={() => copySecret(secret)} title="Copy" style={{ width: '28px', height: '28px', borderRadius: '7px', background: copied === secret.id ? 'rgba(0,212,100,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${copied === secret.id ? 'rgba(0,212,100,0.3)' : 'rgba(255,255,255,0.07)'}`, color: copied === secret.id ? '#00D464' : 'rgba(255,255,255,0.35)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                      <i className={`pi ${copied === secret.id ? 'pi-check' : 'pi-copy'}`} style={{ fontSize: '11px' }} />
                    </button>
                    <button onClick={() => setDeleteConfirm(secret.id)} title="Delete" style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(255,60,172,0.06)', border: '1px solid rgba(255,60,172,0.12)', color: 'rgba(255,60,172,0.45)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,60,172,0.15)'; (e.currentTarget as HTMLButtonElement).style.color = '#FF3CAC'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,60,172,0.06)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,60,172,0.45)'; }}
                    >
                      <i className="pi pi-trash" style={{ fontSize: '11px' }} />
                    </button>
                  </div>
                </div>

                {/* Value display */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ flex: 1, fontFamily: 'monospace', fontSize: '12px', color: isRevealed ? '#7FDBFF' : 'rgba(255,255,255,0.3)', wordBreak: 'break-all', letterSpacing: isRevealed ? 'normal' : '0.1em' }}>
                    {isRevealed ? secret.value : maskedValue(secret.value)}
                  </span>
                  <button onClick={() => toggleReveal(secret.id)} style={{ flexShrink: 0, background: 'none', border: 'none', cursor: vaultLocked ? 'not-allowed' : 'pointer', color: isRevealed ? '#00D2FF' : 'rgba(255,255,255,0.25)', padding: '2px', transition: 'color 0.2s' }}>
                    <i className={`pi ${isRevealed ? 'pi-eye-slash' : 'pi-eye'}`} style={{ fontSize: '13px' }} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px', color: 'rgba(255,255,255,0.2)' }}>
          <i className="pi pi-shield" style={{ fontSize: '32px', marginBottom: '10px', display: 'block' }} />
          <div style={{ fontSize: '14px' }}>No secrets found</div>
        </div>
      )}

      {/* Add Secret Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', backdropFilter: 'blur(8px)' }}
            onClick={() => setShowAdd(false)}
          >
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: '480px', borderRadius: '18px', background: '#04080F', border: '1px solid rgba(58,123,213,0.25)', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.8)' }}
            >
              <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: 'rgba(58,123,213,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="pi pi-plus" style={{ color: '#3A7BD5', fontSize: '14px' }} />
                </div>
                <span style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>Add New Secret</span>
                <button onClick={() => setShowAdd(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: '18px', lineHeight: 1 }}>×</button>
              </div>
              <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11.5px', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Secret Name</label>
                  <input value={newSecret.name} onChange={e => setNewSecret(p => ({ ...p, name: e.target.value }))} placeholder="e.g. DATABASE_URL" style={{ width: '100%', height: '38px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', color: '#fff', fontSize: '13px', padding: '0 12px', outline: 'none', fontFamily: 'monospace', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11.5px', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Value</label>
                  <textarea value={newSecret.value} onChange={e => setNewSecret(p => ({ ...p, value: e.target.value }))} placeholder="Enter secret value…" rows={3} style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', color: '#7FDBFF', fontSize: '12.5px', padding: '10px 12px', outline: 'none', fontFamily: 'monospace', resize: 'none', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11.5px', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Category</label>
                  <select value={newSecret.category} onChange={e => setNewSecret(p => ({ ...p, category: e.target.value }))} style={{ width: '100%', height: '38px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', color: '#fff', fontSize: '12.5px', padding: '0 12px', outline: 'none', cursor: 'pointer', boxSizing: 'border-box', appearance: 'none' }}>
                    {CATEGORIES.slice(1).map(c => <option key={c} value={c} style={{ background: '#08101C' }}>{c}</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                  <button onClick={() => setShowAdd(false)} style={{ flex: 1, height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', color: 'rgba(255,255,255,0.5)', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                  <button onClick={addSecret} style={{ flex: 2, height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #3A7BD5, #784BA0)', border: 'none', color: '#fff', fontSize: '13px', cursor: 'pointer', fontWeight: 700, boxShadow: '0 4px 16px rgba(58,123,213,0.3)' }}>
                    <i className="pi pi-shield" style={{ marginRight: '7px', fontSize: '12px' }} />Store Securely
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)' }}
          >
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              style={{ background: '#04080F', border: '1px solid rgba(255,60,172,0.25)', borderRadius: '16px', padding: '28px', maxWidth: '360px', textAlign: 'center' }}
            >
              <i className="pi pi-exclamation-triangle" style={{ fontSize: '28px', color: '#FF3CAC', marginBottom: '12px', display: 'block' }} />
              <h3 style={{ margin: '0 0 8px', color: '#fff', fontWeight: 700 }}>Delete Secret?</h3>
              <p style={{ margin: '0 0 20px', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>This action cannot be undone.</p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, height: '38px', borderRadius: '9px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', fontSize: '13px', cursor: 'pointer' }}>Cancel</button>
                <button onClick={() => deleteSecret(deleteConfirm)} style={{ flex: 1, height: '38px', borderRadius: '9px', background: 'linear-gradient(135deg, #FF3CAC, #784BA0)', border: 'none', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
