import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type TabId = 'general' | 'api' | 'security' | 'notifications' | 'appearance';

const TABS: { id: TabId; label: string; icon: string; color: string }[] = [
  { id: 'general', label: 'General', icon: 'pi pi-cog', color: '#FF6B35' },
  { id: 'api', label: 'API Settings', icon: 'pi pi-bolt', color: '#00D2FF' },
  { id: 'security', label: 'Security', icon: 'pi pi-shield', color: '#FF3CAC' },
  { id: 'notifications', label: 'Notifications', icon: 'pi pi-bell', color: '#784BA0' },
  { id: 'appearance', label: 'Appearance', icon: 'pi pi-palette', color: '#FF6B35' },
];

const Toggle: React.FC<{ enabled: boolean; onChange: (v: boolean) => void; color?: string }> = ({ enabled, onChange, color = '#00D2FF' }) => (
  <div onClick={() => onChange(!enabled)} style={{ width: '40px', height: '22px', borderRadius: '11px', background: enabled ? color : 'rgba(255,255,255,0.1)', cursor: 'pointer', position: 'relative', transition: 'background 0.25s', flexShrink: 0, border: `1px solid ${enabled ? color + '60' : 'rgba(255,255,255,0.12)'}` }}>
    <motion.div animate={{ left: enabled ? '19px' : '2px' }} transition={{ duration: 0.2, ease: 'easeInOut' }} style={{ position: 'absolute', top: '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.4)' }} />
  </div>
);

const SettingRow: React.FC<{ label: string; desc?: string; children: React.ReactNode }> = ({ label, desc, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', gap: '16px' }}>
    <div style={{ flex: 1 }}>
      <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '13px', fontWeight: 600 }}>{label}</div>
      {desc && <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11.5px', marginTop: '2px' }}>{desc}</div>}
    </div>
    {children}
  </div>
);

const InputField: React.FC<{ value: string; onChange: (v: string) => void; placeholder?: string; type?: string }> = ({ value, onChange, placeholder, type = 'text' }) => (
  <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
    style={{ height: '34px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12.5px', padding: '0 12px', outline: 'none', minWidth: '220px', transition: 'border-color 0.2s' }}
    onFocus={e => (e.target as HTMLInputElement).style.borderColor = 'rgba(0,210,255,0.35)'}
    onBlur={e => (e.target as HTMLInputElement).style.borderColor = 'rgba(255,255,255,0.1)'}
  />
);

export const ConfigHubPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('general');
  const [saved, setSaved] = useState(false);

  // General
  const [portalName, setPortalName] = useState('InnoScript DevKit Portal');
  const [orgName, setOrgName] = useState('InnoScript Technologies');
  const [timezone, setTimezone] = useState('UTC-5 (Eastern)');
  const [language, setLanguage] = useState('en-US');
  const [sessionTimeout, setSessionTimeout] = useState('24');

  // API
  const [rateLimit, setRateLimit] = useState('1000');
  const [apiVersion, setApiVersion] = useState('v1');
  const [corsOrigins, setCorsOrigins] = useState('https://innoscript.dev, http://localhost:3000');
  const [apiLogging, setApiLogging] = useState(true);
  const [apiCache, setApiCache] = useState(true);
  const [apiRetry, setApiRetry] = useState(false);

  // Security
  const [mfa, setMfa] = useState(true);
  const [ipWhitelist, setIpWhitelist] = useState(false);
  const [auditLog, setAuditLog] = useState(true);
  const [autoLock, setAutoLock] = useState(true);
  const [passwordPolicy, setPasswordPolicy] = useState('strong');
  const [sessionSecurity, setSessionSecurity] = useState(true);

  // Notifications
  const [emailNotif, setEmailNotif] = useState(true);
  const [deployAlerts, setDeployAlerts] = useState(true);
  const [buildAlerts, setBuildAlerts] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [slackNotif, setSlackNotif] = useState(false);

  // Appearance
  const [theme, setTheme] = useState('dark');
  const [accentColor, setAccentColor] = useState('#FF6B35');
  const [compactMode, setCompactMode] = useState(false);
  const [animations, setAnimations] = useState(true);
  const [sidebarDefault, setSidebarDefault] = useState('expanded');

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const activeTabData = TABS.find(t => t.id === activeTab)!;

  return (
    <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

      {/* Top save bar */}
      <div style={{ padding: '12px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(4,8,15,0.6)' }}>
        <div>
          <h2 style={{ margin: 0, color: '#fff', fontWeight: 800, fontSize: '1.1rem' }}>Config Hub</h2>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>Manage portal configuration and preferences</p>
        </div>
        <AnimatePresence mode="wait">
          {saved ? (
            <motion.div key="saved" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
              style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 18px', borderRadius: '9px', background: 'rgba(0,212,100,0.15)', border: '1px solid rgba(0,212,100,0.3)', color: '#00D464', fontSize: '13px', fontWeight: 600 }}
            >
              <i className="pi pi-check" style={{ fontSize: '12px' }} /> Saved!
            </motion.div>
          ) : (
            <motion.button key="save" onClick={handleSave} whileTap={{ scale: 0.97 }}
              style={{ height: '36px', padding: '0 20px', borderRadius: '9px', background: 'linear-gradient(135deg, #FF6B35, #FF3CAC)', border: 'none', color: '#fff', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', boxShadow: '0 4px 16px rgba(255,60,172,0.3)' }}
            >
              <i className="pi pi-save" style={{ fontSize: '12px' }} /> Save Changes
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Sidebar tabs */}
        <div style={{ width: '200px', flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.05)', padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: '2px', overflowY: 'auto' }}>
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', background: activeTab === tab.id ? `${tab.color}15` : 'transparent', border: `1px solid ${activeTab === tab.id ? tab.color + '30' : 'transparent'}`, cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'all 0.2s' }}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: activeTab === tab.id ? `${tab.color}25` : 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <i className={tab.icon} style={{ color: activeTab === tab.id ? tab.color : 'rgba(255,255,255,0.3)', fontSize: '11.5px' }} />
              </div>
              <span style={{ color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.45)', fontSize: '12.5px', fontWeight: activeTab === tab.id ? 600 : 400 }}>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Settings content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '24px 28px' }}>
          <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${activeTabData.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className={activeTabData.icon} style={{ color: activeTabData.color, fontSize: '14px' }} />
              </div>
              <div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>{activeTabData.label}</div>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11.5px' }}>Configure {activeTabData.label.toLowerCase()} settings</div>
              </div>
            </div>

            {activeTab === 'general' && (
              <div>
                <SettingRow label="Portal Name" desc="Displayed in the browser title and header">
                  <InputField value={portalName} onChange={setPortalName} />
                </SettingRow>
                <SettingRow label="Organization Name" desc="Your company or team name">
                  <InputField value={orgName} onChange={setOrgName} />
                </SettingRow>
                <SettingRow label="Timezone" desc="Used for timestamps and scheduling">
                  <select value={timezone} onChange={e => setTimezone(e.target.value)} style={{ height: '34px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12.5px', padding: '0 12px', outline: 'none', cursor: 'pointer', minWidth: '180px', appearance: 'none' }}>
                    {['UTC-8 (Pacific)', 'UTC-7 (Mountain)', 'UTC-6 (Central)', 'UTC-5 (Eastern)', 'UTC+0 (UTC)', 'UTC+1 (CET)', 'UTC+5:30 (IST)'].map(tz => <option key={tz} value={tz} style={{ background: '#08101C' }}>{tz}</option>)}
                  </select>
                </SettingRow>
                <SettingRow label="Language" desc="Interface display language">
                  <select value={language} onChange={e => setLanguage(e.target.value)} style={{ height: '34px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12.5px', padding: '0 12px', outline: 'none', cursor: 'pointer', minWidth: '160px', appearance: 'none' }}>
                    {['en-US', 'en-GB', 'de-DE', 'fr-FR', 'ja-JP'].map(l => <option key={l} value={l} style={{ background: '#08101C' }}>{l}</option>)}
                  </select>
                </SettingRow>
                <SettingRow label="Session Timeout" desc="Auto-logout after N hours of inactivity">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <InputField value={sessionTimeout} onChange={setSessionTimeout} type="number" />
                    <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12.5px' }}>hours</span>
                  </div>
                </SettingRow>
              </div>
            )}

            {activeTab === 'api' && (
              <div>
                <SettingRow label="Rate Limit" desc="Max API requests per minute per user">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <InputField value={rateLimit} onChange={setRateLimit} type="number" />
                    <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12.5px' }}>req/min</span>
                  </div>
                </SettingRow>
                <SettingRow label="API Version" desc="Default API version for generated endpoints">
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['v1', 'v2', 'v3'].map(v => (
                      <button key={v} onClick={() => setApiVersion(v)} style={{ height: '32px', padding: '0 16px', borderRadius: '7px', background: apiVersion === v ? 'rgba(0,210,255,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${apiVersion === v ? 'rgba(0,210,255,0.35)' : 'rgba(255,255,255,0.08)'}`, color: apiVersion === v ? '#00D2FF' : 'rgba(255,255,255,0.35)', fontSize: '12px', fontWeight: apiVersion === v ? 700 : 400, cursor: 'pointer' }}>{v}</button>
                    ))}
                  </div>
                </SettingRow>
                <SettingRow label="CORS Origins" desc="Allowed origins for cross-origin requests">
                  <input value={corsOrigins} onChange={e => setCorsOrigins(e.target.value)} style={{ height: '34px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px', padding: '0 12px', outline: 'none', minWidth: '300px', fontFamily: 'monospace' }} />
                </SettingRow>
                <SettingRow label="API Request Logging" desc="Log all incoming API requests">
                  <Toggle enabled={apiLogging} onChange={setApiLogging} color="#00D2FF" />
                </SettingRow>
                <SettingRow label="Response Caching" desc="Cache API responses to improve performance">
                  <Toggle enabled={apiCache} onChange={setApiCache} color="#00D2FF" />
                </SettingRow>
                <SettingRow label="Auto Retry on Failure" desc="Automatically retry failed requests (3x)">
                  <Toggle enabled={apiRetry} onChange={setApiRetry} color="#00D2FF" />
                </SettingRow>
              </div>
            )}

            {activeTab === 'security' && (
              <div>
                <SettingRow label="Multi-Factor Authentication" desc="Require MFA for all team members">
                  <Toggle enabled={mfa} onChange={setMfa} color="#FF3CAC" />
                </SettingRow>
                <SettingRow label="IP Whitelist" desc="Restrict access to approved IP addresses only">
                  <Toggle enabled={ipWhitelist} onChange={setIpWhitelist} color="#FF3CAC" />
                </SettingRow>
                <SettingRow label="Audit Logging" desc="Track all user actions and changes">
                  <Toggle enabled={auditLog} onChange={setAuditLog} color="#FF3CAC" />
                </SettingRow>
                <SettingRow label="Auto-Lock Vault" desc="Lock Secure Vault after 30 minutes of inactivity">
                  <Toggle enabled={autoLock} onChange={setAutoLock} color="#FF3CAC" />
                </SettingRow>
                <SettingRow label="Session Security" desc="Invalidate sessions on suspicious activity">
                  <Toggle enabled={sessionSecurity} onChange={setSessionSecurity} color="#FF3CAC" />
                </SettingRow>
                <SettingRow label="Password Policy" desc="Minimum password strength requirement">
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['basic', 'medium', 'strong'].map(p => (
                      <button key={p} onClick={() => setPasswordPolicy(p)} style={{ height: '32px', padding: '0 14px', borderRadius: '7px', background: passwordPolicy === p ? 'rgba(255,60,172,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${passwordPolicy === p ? 'rgba(255,60,172,0.35)' : 'rgba(255,255,255,0.08)'}`, color: passwordPolicy === p ? '#FF3CAC' : 'rgba(255,255,255,0.35)', fontSize: '11.5px', fontWeight: passwordPolicy === p ? 700 : 400, cursor: 'pointer', textTransform: 'capitalize' }}>{p}</button>
                    ))}
                  </div>
                </SettingRow>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div>
                <SettingRow label="Email Notifications" desc="Send notifications to your registered email">
                  <Toggle enabled={emailNotif} onChange={setEmailNotif} color="#784BA0" />
                </SettingRow>
                <SettingRow label="Deployment Alerts" desc="Notify on deployment success or failure">
                  <Toggle enabled={deployAlerts} onChange={setDeployAlerts} color="#784BA0" />
                </SettingRow>
                <SettingRow label="Build Alerts" desc="Notify when CI/CD builds complete or fail">
                  <Toggle enabled={buildAlerts} onChange={setBuildAlerts} color="#784BA0" />
                </SettingRow>
                <SettingRow label="Security Alerts" desc="Immediate alerts for security incidents">
                  <Toggle enabled={securityAlerts} onChange={setSecurityAlerts} color="#784BA0" />
                </SettingRow>
                <SettingRow label="Weekly Digest" desc="Weekly summary of portal activity">
                  <Toggle enabled={weeklyDigest} onChange={setWeeklyDigest} color="#784BA0" />
                </SettingRow>
                <SettingRow label="Slack Integration" desc="Send notifications to your Slack workspace">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Toggle enabled={slackNotif} onChange={setSlackNotif} color="#784BA0" />
                    {slackNotif && <input placeholder="Webhook URL" style={{ height: '32px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '7px', color: '#fff', fontSize: '11.5px', padding: '0 10px', outline: 'none', width: '220px' }} />}
                  </div>
                </SettingRow>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div>
                <SettingRow label="Theme" desc="Portal color scheme">
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {['dark', 'darker', 'midnight'].map(t => (
                      <button key={t} onClick={() => setTheme(t)} style={{ height: '34px', padding: '0 16px', borderRadius: '8px', background: theme === t ? 'rgba(255,107,53,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${theme === t ? 'rgba(255,107,53,0.35)' : 'rgba(255,255,255,0.08)'}`, color: theme === t ? '#FF6B35' : 'rgba(255,255,255,0.35)', fontSize: '12px', fontWeight: theme === t ? 700 : 400, cursor: 'pointer', textTransform: 'capitalize' }}>{t}</button>
                    ))}
                  </div>
                </SettingRow>
                <SettingRow label="Accent Color" desc="Primary highlight color for the portal">
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {['#FF6B35', '#FF3CAC', '#784BA0', '#00D2FF', '#00D464'].map(c => (
                      <div key={c} onClick={() => setAccentColor(c)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: c, cursor: 'pointer', border: `2.5px solid ${accentColor === c ? '#fff' : 'transparent'}`, boxShadow: accentColor === c ? `0 0 10px ${c}` : 'none', transition: 'all 0.2s' }} />
                    ))}
                  </div>
                </SettingRow>
                <SettingRow label="Sidebar Default State" desc="Initial sidebar state when portal loads">
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['expanded', 'collapsed'].map(s => (
                      <button key={s} onClick={() => setSidebarDefault(s)} style={{ height: '32px', padding: '0 14px', borderRadius: '7px', background: sidebarDefault === s ? 'rgba(255,107,53,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${sidebarDefault === s ? 'rgba(255,107,53,0.35)' : 'rgba(255,255,255,0.08)'}`, color: sidebarDefault === s ? '#FF6B35' : 'rgba(255,255,255,0.35)', fontSize: '12px', fontWeight: sidebarDefault === s ? 700 : 400, cursor: 'pointer', textTransform: 'capitalize' }}>{s}</button>
                    ))}
                  </div>
                </SettingRow>
                <SettingRow label="Compact Mode" desc="Reduce padding and spacing for a denser layout">
                  <Toggle enabled={compactMode} onChange={setCompactMode} color="#FF6B35" />
                </SettingRow>
                <SettingRow label="Animations" desc="Enable motion animations throughout the portal">
                  <Toggle enabled={animations} onChange={setAnimations} color="#FF6B35" />
                </SettingRow>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};
