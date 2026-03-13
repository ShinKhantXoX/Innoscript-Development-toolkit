import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface Header { key: string; value: string; enabled: boolean; }
interface HistoryItem { id: number; method: HttpMethod; url: string; status: number; time: string; duration: string; }

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: '#00D2FF', POST: '#00D464', PUT: '#FF6B35', PATCH: '#784BA0', DELETE: '#FF3CAC',
};

const SAMPLE_HISTORY: HistoryItem[] = [
  { id: 1, method: 'GET', url: '/api/users', status: 200, time: '2m ago', duration: '124ms' },
  { id: 2, method: 'POST', url: '/api/auth/login', status: 201, time: '5m ago', duration: '88ms' },
  { id: 3, method: 'PUT', url: '/api/users/42', status: 200, time: '12m ago', duration: '201ms' },
  { id: 4, method: 'DELETE', url: '/api/tokens/x9', status: 204, time: '1h ago', duration: '55ms' },
  { id: 5, method: 'GET', url: '/api/products', status: 404, time: '2h ago', duration: '32ms' },
];

const MOCK_RESPONSES: Record<string, object> = {
  'GET /api/users': { success: true, data: [{ id: 1, name: 'Admin User', email: 'admin@innoscript.dev', role: 'admin' }, { id: 2, name: 'Dev Engineer', email: 'dev@innoscript.dev', role: 'developer' }], total: 2 },
  'POST /api/auth/login': { success: true, token: 'innoscript_tok_abc123xyz', expiresIn: 86400, user: { id: 1, name: 'Admin User' } },
  DEFAULT: { success: true, message: 'Request processed successfully', timestamp: new Date().toISOString(), requestId: 'req_' + Math.random().toString(36).slice(2) },
};

export const ApiBuilderPage: React.FC = () => {
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [url, setUrl] = useState('https://api.innoscript.dev/v1/');
  const [activeTab, setActiveTab] = useState<'params' | 'headers' | 'body' | 'auth'>('headers');
  const [responseTab, setResponseTab] = useState<'body' | 'headers' | 'info'>('body');
  const [headers, setHeaders] = useState<Header[]>([
    { key: 'Content-Type', value: 'application/json', enabled: true },
    { key: 'Authorization', value: 'Bearer YOUR_TOKEN', enabled: true },
    { key: '', value: '', enabled: true },
  ]);
  const [body, setBody] = useState('{\n  "key": "value"\n}');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<{ status: number; data: object; duration: string } | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(SAMPLE_HISTORY);
  const [showHistory, setShowHistory] = useState(true);

  const handleSend = async () => {
    setLoading(true);
    setResponse(null);
    const start = Date.now();
    await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
    const key = `${method} ${url.replace('https://api.innoscript.dev/v1', '/api')}`;
    const data = MOCK_RESPONSES[key] ?? MOCK_RESPONSES.DEFAULT;
    const duration = `${Date.now() - start}ms`;
    const status = method === 'DELETE' ? 204 : method === 'POST' ? 201 : 200;
    setResponse({ status, data, duration });
    setHistory(prev => [{ id: Date.now(), method, url: url.replace('https://api.innoscript.dev/v1', ''), status, time: 'just now', duration }, ...prev.slice(0, 9)]);
    setLoading(false);
  };

  const statusColor = (s: number) => s < 300 ? '#00D464' : s < 400 ? '#FF6B35' : '#FF3CAC';

  const addHeader = () => setHeaders(prev => [...prev, { key: '', value: '', enabled: true }]);
  const updateHeader = (i: number, field: keyof Header, val: string | boolean) =>
    setHeaders(prev => prev.map((h, idx) => idx === i ? { ...h, [field]: val } : h));

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden', height: '100%' }}>

      {/* History sidebar */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 220, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: 'hidden', borderRight: '1px solid rgba(255,255,255,0.05)', background: 'rgba(4,8,15,0.6)', flexShrink: 0 }}
          >
            <div style={{ padding: '14px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>History</span>
              <button onClick={() => setHistory([])} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>Clear</button>
            </div>
            <div style={{ overflow: 'auto', height: 'calc(100% - 45px)', padding: '8px 6px' }}>
              {history.map(h => (
                <button key={h.id} onClick={() => { setMethod(h.method); setUrl('https://api.innoscript.dev/v1' + h.url); }}
                  style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '3px', padding: '8px 9px', borderRadius: '8px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'background 0.2s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'}
                  onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'none'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ color: METHOD_COLORS[h.method], fontSize: '9.5px', fontWeight: 800, letterSpacing: '0.04em' }}>{h.method}</span>
                    <span style={{ color: statusColor(h.status), fontSize: '9.5px', fontWeight: 600 }}>{h.status}</span>
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.url}</span>
                  <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>{h.duration} · {h.time}</span>
                </button>
              ))}
              {!history.length && <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11.5px', textAlign: 'center', padding: '20px 10px' }}>No history yet</div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* URL bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(4,8,15,0.7)' }}>
          <button onClick={() => setShowHistory(v => !v)} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: showHistory ? '#00D2FF' : 'rgba(255,255,255,0.3)', flexShrink: 0 }}>
            <i className="pi pi-list" style={{ fontSize: '12px' }} />
          </button>

          {/* Method selector */}
          <div style={{ position: 'relative' }}>
            <select
              value={method}
              onChange={e => setMethod(e.target.value as HttpMethod)}
              style={{
                background: `${METHOD_COLORS[method]}18`, border: `1px solid ${METHOD_COLORS[method]}40`,
                borderRadius: '8px', padding: '0 10px', height: '36px',
                color: METHOD_COLORS[method], fontSize: '12px', fontWeight: 800, cursor: 'pointer',
                outline: 'none', letterSpacing: '0.04em', appearance: 'none', paddingRight: '28px', width: '90px',
              }}
            >
              {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as HttpMethod[]).map(m => (
                <option key={m} value={m} style={{ background: '#08101C', color: METHOD_COLORS[m] }}>{m}</option>
              ))}
            </select>
            <i className="pi pi-chevron-down" style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', fontSize: '9px', color: METHOD_COLORS[method], pointerEvents: 'none' }} />
          </div>

          {/* URL input */}
          <input
            type="text"
            value={url}
            onChange={e => setUrl(e.target.value)}
            style={{
              flex: 1, height: '36px', background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
              color: '#fff', fontSize: '13px', padding: '0 12px', outline: 'none', fontFamily: 'monospace',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => (e.target as HTMLInputElement).style.borderColor = 'rgba(0,210,255,0.35)'}
            onBlur={e => (e.target as HTMLInputElement).style.borderColor = 'rgba(255,255,255,0.1)'}
            placeholder="https://api.example.com/endpoint"
          />

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={loading}
            style={{
              height: '36px', padding: '0 20px', borderRadius: '9px', cursor: loading ? 'not-allowed' : 'pointer',
              background: loading ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #FF6B35, #FF3CAC)',
              border: 'none', color: '#fff', fontSize: '12.5px', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: '7px', flexShrink: 0,
              boxShadow: loading ? 'none' : '0 4px 18px rgba(255,60,172,0.3)',
              transition: 'all 0.2s', opacity: loading ? 0.5 : 1,
            }}
          >
            {loading ? <><i className="pi pi-spin pi-spinner" style={{ fontSize: '12px' }} /> Sending…</> : <><i className="pi pi-send" style={{ fontSize: '11px' }} /> Send</>}
          </button>
        </div>

        {/* Two-panel body */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', overflow: 'hidden' }}>

          {/* Request panel */}
          <div style={{ borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '0 16px', background: 'rgba(4,8,15,0.5)' }}>
              {(['headers', 'params', 'body', 'auth'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: activeTab === tab ? 600 : 400, color: activeTab === tab ? '#00D2FF' : 'rgba(255,255,255,0.35)', borderBottom: `2px solid ${activeTab === tab ? '#00D2FF' : 'transparent'}`, transition: 'all 0.2s', textTransform: 'capitalize' }}>
                  {tab}
                  {tab === 'headers' && <span style={{ marginLeft: '5px', background: 'rgba(0,210,255,0.15)', borderRadius: '10px', padding: '1px 6px', fontSize: '9px', color: '#00D2FF' }}>{headers.filter(h => h.enabled && h.key).length}</span>}
                </button>
              ))}
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: '14px 16px' }}>
              {activeTab === 'headers' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '32px 1fr 1fr', gap: '6px', marginBottom: '8px', padding: '0 2px' }}>
                    <div />
                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Key</span>
                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Value</span>
                  </div>
                  {headers.map((h, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '32px 1fr 1fr', gap: '6px', marginBottom: '5px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div onClick={() => updateHeader(i, 'enabled', !h.enabled)} style={{ width: '14px', height: '14px', borderRadius: '4px', border: `1.5px solid ${h.enabled ? '#00D2FF' : 'rgba(255,255,255,0.15)'}`, background: h.enabled ? 'rgba(0,210,255,0.15)' : 'transparent', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {h.enabled && <i className="pi pi-check" style={{ fontSize: '8px', color: '#00D2FF' }} />}
                        </div>
                      </div>
                      <input value={h.key} onChange={e => updateHeader(i, 'key', e.target.value)} placeholder="Header name" style={{ height: '30px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '6px', color: h.enabled ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.25)', fontSize: '11.5px', padding: '0 9px', outline: 'none', fontFamily: 'monospace' }} />
                      <input value={h.value} onChange={e => updateHeader(i, 'value', e.target.value)} placeholder="Value" style={{ height: '30px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '6px', color: h.enabled ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.25)', fontSize: '11.5px', padding: '0 9px', outline: 'none', fontFamily: 'monospace' }} />
                    </div>
                  ))}
                  <button onClick={addHeader} style={{ marginTop: '6px', background: 'none', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '6px', color: 'rgba(255,255,255,0.3)', fontSize: '11.5px', padding: '6px 12px', cursor: 'pointer', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s' }}>
                    <i className="pi pi-plus" style={{ fontSize: '10px' }} /> Add Header
                  </button>
                </div>
              )}
              {activeTab === 'body' && (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['JSON', 'Form', 'Raw'].map(t => (
                      <button key={t} style={{ padding: '4px 12px', borderRadius: '6px', background: t === 'JSON' ? 'rgba(255,107,53,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${t === 'JSON' ? 'rgba(255,107,53,0.3)' : 'rgba(255,255,255,0.07)'}`, color: t === 'JSON' ? '#FF6B35' : 'rgba(255,255,255,0.35)', fontSize: '11px', cursor: 'pointer' }}>{t}</button>
                    ))}
                  </div>
                  <textarea value={body} onChange={e => setBody(e.target.value)} style={{ flex: 1, minHeight: '200px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', color: '#FF6B35', fontSize: '12px', padding: '12px', outline: 'none', fontFamily: 'monospace', resize: 'none', lineHeight: 1.6 }} />
                </div>
              )}
              {activeTab === 'params' && (
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12.5px', textAlign: 'center', padding: '30px' }}>
                  <i className="pi pi-sliders-h" style={{ fontSize: '24px', marginBottom: '8px', display: 'block' }} />
                  Query parameters will appear here
                </div>
              )}
              {activeTab === 'auth' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['Bearer Token', 'Basic Auth', 'API Key'].map((t, i) => (
                      <button key={t} style={{ padding: '5px 12px', borderRadius: '6px', background: i === 0 ? 'rgba(120,75,160,0.15)' : 'rgba(255,255,255,0.03)', border: `1px solid ${i === 0 ? 'rgba(120,75,160,0.35)' : 'rgba(255,255,255,0.07)'}`, color: i === 0 ? '#784BA0' : 'rgba(255,255,255,0.3)', fontSize: '11px', cursor: 'pointer' }}>{t}</button>
                    ))}
                  </div>
                  <div>
                    <label style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', display: 'block', marginBottom: '5px' }}>Bearer Token</label>
                    <input defaultValue="innoscript_tok_" placeholder="Enter your token" style={{ width: '100%', height: '34px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(120,75,160,0.25)', borderRadius: '8px', color: 'rgba(255,255,255,0.8)', fontSize: '12px', padding: '0 12px', outline: 'none', fontFamily: 'monospace', boxSizing: 'border-box' }} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Response panel */}
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '0 16px', background: 'rgba(4,8,15,0.5)' }}>
              {(['body', 'headers', 'info'] as const).map(tab => (
                <button key={tab} onClick={() => setResponseTab(tab)} style={{ padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: responseTab === tab ? 600 : 400, color: responseTab === tab ? '#00D2FF' : 'rgba(255,255,255,0.35)', borderBottom: `2px solid ${responseTab === tab ? '#00D2FF' : 'transparent'}`, transition: 'all 0.2s', textTransform: 'capitalize' }}>
                  {tab}
                </button>
              ))}
              {response && (
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ background: `${statusColor(response.status)}18`, border: `1px solid ${statusColor(response.status)}35`, borderRadius: '6px', padding: '3px 8px', color: statusColor(response.status), fontSize: '11px', fontWeight: 700 }}>{response.status}</span>
                  <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>{response.duration}</span>
                </div>
              )}
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: '14px 16px' }}>
              {loading && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                    <i className="pi pi-spin pi-spinner" style={{ fontSize: '24px', color: '#FF6B35' }} />
                  </motion.div>
                  <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>Sending request…</span>
                </div>
              )}
              {!loading && !response && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '10px', color: 'rgba(255,255,255,0.2)' }}>
                  <i className="pi pi-send" style={{ fontSize: '28px' }} />
                  <span style={{ fontSize: '13px' }}>Hit Send to see the response</span>
                </div>
              )}
              {!loading && response && (
                <AnimatePresence mode="wait">
                  <motion.div key={responseTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                    {responseTab === 'body' && (
                      <pre style={{ margin: 0, color: '#7FDBFF', fontSize: '12px', fontFamily: 'monospace', lineHeight: 1.65, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                        {JSON.stringify(response.data, null, 2).replace(/"([^"]+)":/g, (_, k) => `"<span style="color:#FF6B35">${k}</span>":`)
                          .split('\n').map((line, i) => (
                            <span key={i}>{line}{'\n'}</span>
                          ))}
                      </pre>
                    )}
                    {responseTab === 'headers' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {[['Content-Type', 'application/json'], ['X-Request-ID', 'req_' + Math.random().toString(36).slice(2)], ['X-RateLimit-Remaining', '998'], ['Cache-Control', 'no-cache']].map(([k, v]) => (
                          <div key={k} style={{ display: 'flex', gap: '12px', padding: '6px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)' }}>
                            <span style={{ color: '#FF6B35', fontSize: '11.5px', fontFamily: 'monospace', minWidth: '180px' }}>{k}</span>
                            <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '11.5px', fontFamily: 'monospace' }}>{v}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {responseTab === 'info' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {[['Method', method], ['URL', url], ['Status', `${response.status}`], ['Duration', response.duration], ['Size', '1.2 KB']].map(([k, v]) => (
                          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: '7px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>{k}</span>
                            <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '12px', fontFamily: 'monospace' }}>{v}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
