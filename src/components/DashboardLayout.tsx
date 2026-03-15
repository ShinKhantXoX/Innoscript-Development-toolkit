import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { InnoScriptLogo } from './InnoScriptLogo';
import type { User } from '../services/authService';
import { CodeGeneratorPage } from './CodeGeneratorPage';
import { UIGeneratorPage } from './UIGeneratorPage';
import { OverviewPage } from './OverviewPage';
import { ApiBuilderPage } from './ApiBuilderPage';
import { DeployEnginePage } from './DeployEnginePage';
import { SecureVaultPage } from './SecureVaultPage';
import { AnalyticsPage } from './AnalyticsPage';
import { ReportsPage } from './ReportsPage';
import { ConfigHubPage } from './ConfigHubPage';
import { TeamPage } from './TeamPage';
import { DocsPage } from './DocsPage';
import { PenTestPage } from './PenTestPage';
import { AIModelPage } from './AIModelPage';
import { ModelPlaygroundPage } from './ModelPlaygroundPage';
import type { PlaygroundModel } from './ModelPlaygroundPage';
import { DataHubPage } from './DataHubPage';
import { CodePage } from './CodePage';
import { CodeLibraryPage } from './CodeLibraryPage';
import { TrainingPage } from './TrainingPage';
import { FinancePage } from './FinancePage';

/* ─────────── NAV DATA ─────────── */
interface NavItem {
  id: string;
  label: string;
  icon: string;
  color: string;
  section: string;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  // WORKSPACE
  { id: 'overview',    label: 'Overview',        icon: 'pi pi-home',           color: '#00D2FF', section: 'WORKSPACE' },
  // DEV TOOLS
  { id: 'code-gen',    label: 'Code Generator',  icon: 'pi pi-code',           color: '#FF6B35', section: 'DEV TOOLS' },
  { id: 'ui-gen',      label: 'UI Generator',    icon: 'pi pi-palette',        color: '#00D2FF', section: 'DEV TOOLS', badge: 'AI' },
  { id: 'api-builder', label: 'API Builder',     icon: 'pi pi-bolt',           color: '#FF3CAC', section: 'DEV TOOLS', badge: 'NEW' },
  { id: 'deploy',      label: 'Deploy Engine',   icon: 'pi pi-server',         color: '#00D2FF', section: 'DEV TOOLS' },
  { id: 'ai-model',    label: 'AI Model',        icon: 'pi pi-microchip-ai',   color: '#A855F7', section: 'DEV TOOLS', badge: 'AI' },
  // CODE
  { id: 'code',        label: 'Code',            icon: 'pi pi-file-edit',      color: '#FF6B35', section: 'CODE' },
  { id: 'code-library',label: 'Code Library',    icon: 'pi pi-book',           color: '#FF3CAC', section: 'CODE' },
  // SECURITY
  { id: 'vault',       label: 'Secure Vault',    icon: 'pi pi-shield',         color: '#3A7BD5', section: 'SECURITY' },
  { id: 'pentest',     label: 'Pen Test Tools',  icon: 'pi pi-bug',            color: '#FF2D2D', section: 'SECURITY', badge: 'NEW' },
  // DATA
  { id: 'datahub',     label: 'DataHub',         icon: 'pi pi-database',       color: '#00E5A0', section: 'DATA', badge: 'NEW' },
  // FINANCE
  { id: 'finance',     label: 'Finance',          icon: 'pi pi-wallet',          color: '#00E5A0', section: 'FINANCE' },
  // TRAINING
  { id: 'training',    label: 'Training',        icon: 'pi pi-graduation-cap', color: '#F7DF1E', section: 'TRAINING', badge: 'JS' },
  // INSIGHTS
  { id: 'analytics',   label: 'Analytics',       icon: 'pi pi-chart-line',     color: '#784BA0', section: 'INSIGHTS' },
  { id: 'reports',     label: 'Reports',         icon: 'pi pi-chart-bar',      color: '#FF3CAC', section: 'INSIGHTS' },
  // CONFIGURATION
  { id: 'config',      label: 'Config Hub',      icon: 'pi pi-cog',            color: '#FF6B35', section: 'CONFIGURATION' },
  { id: 'team',        label: 'Team',            icon: 'pi pi-users',          color: '#00D2FF', section: 'CONFIGURATION' },
  { id: 'docs',        label: 'Documentation',   icon: 'pi pi-book',           color: '#784BA0', section: 'CONFIGURATION' },
];

const SECTIONS = ['WORKSPACE', 'DEV TOOLS', 'CODE', 'SECURITY', 'DATA', 'FINANCE', 'TRAINING', 'INSIGHTS', 'CONFIGURATION'];

const SERVICE_STATUS = [
  { label: 'API',     status: 'online' },
  { label: 'Build',   status: 'online' },
  { label: 'Deploy',  status: 'online' },
  { label: 'CDN',     status: 'online' },
];

/* ─────────── PROPS ─────────── */
interface DashboardLayoutProps {
  user: User;
  onLogout: () => void;
}

/* ─────────── COMPONENT ─────────── */
export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ user, onLogout }) => {
  const [collapsed, setCollapsed]         = useState(false);
  const [activeNav, setActiveNav]         = useState('overview');
  const [tooltipId, setTooltipId]         = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchValue, setSearchValue]     = useState('');
  const [clock, setClock]                 = useState(new Date());
  const [playgroundModel, setPlaygroundModel] = useState<PlaygroundModel | null>(null);
  const [netStatus, setNetStatus] = useState<{ online: boolean; speed: string | null; checking: boolean }>({ online: navigator.onLine, speed: null, checking: false });
  const [weather, setWeather] = useState<{ city: string | null; country: string | null; temp: number | null; condition: string | null; emoji: string; loading: boolean; error: boolean }>({ city: null, country: null, temp: null, condition: null, emoji: '🌡️', loading: false, error: false });
  const [weatherRetry, setWeatherRetry] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const measureSpeed = async () => {
      setNetStatus(s => ({ ...s, checking: true }));
      if (!navigator.onLine) {
        setNetStatus({ online: false, speed: null, checking: false });
        return;
      }
      try {
        const bytes = 500_000;
        const url = `https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Camponotus_flavomarginatus_ant.jpg/640px-Camponotus_flavomarginatus_ant.jpg?_=${Date.now()}`;
        const start = performance.now();
        const res = await fetch(url, { cache: 'no-store' });
        const blob = await res.blob();
        const elapsed = (performance.now() - start) / 1000;
        const bitsLoaded = (blob.size || bytes) * 8;
        const mbps = bitsLoaded / elapsed / 1_000_000;
        const speedStr = mbps >= 1 ? `${mbps.toFixed(1)} Mbps` : `${(mbps * 1000).toFixed(0)} Kbps`;
        setNetStatus({ online: true, speed: speedStr, checking: false });
      } catch {
        setNetStatus({ online: navigator.onLine, speed: null, checking: false });
      }
    };
    measureSpeed();
    const interval = setInterval(measureSpeed, 30_000);
    const onOnline  = () => measureSpeed();
    const onOffline = () => setNetStatus({ online: false, speed: null, checking: false });
    window.addEventListener('online',  onOnline);
    window.addEventListener('offline', onOffline);
    return () => { clearInterval(interval); window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  useEffect(() => {
    const WMO: Record<number, { label: string; emoji: string }> = {
      0:  { label: 'Clear Sky',      emoji: '☀️' },  1: { label: 'Mainly Clear',  emoji: '🌤️' },
      2:  { label: 'Partly Cloudy',  emoji: '⛅' },   3: { label: 'Overcast',      emoji: '☁️' },
      45: { label: 'Foggy',          emoji: '🌫️' },  48: { label: 'Icy Fog',      emoji: '🌫️' },
      51: { label: 'Light Drizzle',  emoji: '🌦️' },  53: { label: 'Drizzle',      emoji: '🌦️' },
      55: { label: 'Heavy Drizzle',  emoji: '🌧️' },  61: { label: 'Light Rain',   emoji: '🌧️' },
      63: { label: 'Rain',           emoji: '🌧️' },  65: { label: 'Heavy Rain',   emoji: '🌧️' },
      71: { label: 'Light Snow',     emoji: '🌨️' },  73: { label: 'Snow',         emoji: '❄️' },
      75: { label: 'Heavy Snow',     emoji: '❄️' },   80: { label: 'Rain Showers', emoji: '🌦️' },
      81: { label: 'Showers',        emoji: '🌧️' },  82: { label: 'Heavy Showers',emoji: '⛈️' },
      95: { label: 'Thunderstorm',   emoji: '⛈️' },  96: { label: 'Thunderstorm', emoji: '⛈️' },
      99: { label: 'Thunderstorm',   emoji: '⛈️' },
    };
    const fetchWeatherByCoords = async (lat: number, lon: number) => {
      try {
        const [wxRes, geoRes] = await Promise.all([
          fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`),
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`),
        ]);
        const wxData  = await wxRes.json();
        const geoData = await geoRes.json();
        const code: number = wxData?.current_weather?.weathercode ?? 0;
        const wmo  = WMO[code] ?? { label: 'Unknown', emoji: '🌡️' };
        const city = geoData?.address?.city || geoData?.address?.town || geoData?.address?.village || geoData?.address?.county || 'Unknown';
        const country = (geoData?.address?.country_code ?? '').toUpperCase();
        setWeather({ city, country, temp: Math.round(wxData?.current_weather?.temperature ?? 0), condition: wmo.label, emoji: wmo.emoji, loading: false, error: false });
      } catch {
        setWeather(w => ({ ...w, loading: false, error: true }));
      }
    };
    const fetchWeatherByIP = async () => {
      try {
        const ipRes  = await fetch('https://ipapi.co/json/');
        const ipData = await ipRes.json();
        if (ipData?.latitude && ipData?.longitude) {
          const wxRes  = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${ipData.latitude}&longitude=${ipData.longitude}&current_weather=true&temperature_unit=celsius`);
          const wxData = await wxRes.json();
          const code: number = wxData?.current_weather?.weathercode ?? 0;
          const wmo  = WMO[code] ?? { label: 'Unknown', emoji: '🌡️' };
          const city    = ipData?.city || ipData?.region || 'Unknown';
          const country = (ipData?.country_code ?? '').toUpperCase();
          setWeather({ city, country, temp: Math.round(wxData?.current_weather?.temperature ?? 0), condition: wmo.label, emoji: wmo.emoji, loading: false, error: false });
        } else {
          setWeather(w => ({ ...w, loading: false, error: true }));
        }
      } catch {
        setWeather(w => ({ ...w, loading: false, error: true }));
      }
    };
    setWeather(w => ({ ...w, loading: true, error: false }));
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
        ()  => fetchWeatherByIP(),
        { timeout: 8000 }
      );
    } else {
      fetchWeatherByIP();
    }
  }, [weatherRetry]);

  const activeItem   = NAV_ITEMS.find(i => i.id === activeNav);
  const activeSection = SECTIONS.find(s => NAV_ITEMS.filter(i => i.section === s).some(i => i.id === activeNav));
  const sectionItems  = (s: string) => NAV_ITEMS.filter(i => i.section === s);
  const initials      = user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const timeStr       = clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div
      className="flex h-screen w-full overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #04080F 0%, #08101C 50%, #060C18 100%)' }}
    >
      {/* ── Ambient background ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [1, 0.7, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', top: '-15%', left: '-5%', width: '55%', height: '60%', background: 'radial-gradient(ellipse, rgba(120,75,160,0.12) 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
          style={{ position: 'absolute', bottom: '-10%', right: '0%', width: '50%', height: '55%', background: 'radial-gradient(ellipse, rgba(0,100,255,0.1) 0%, transparent 70%)', filter: 'blur(70px)' }}
        />
        <motion.div
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          style={{ position: 'absolute', top: '35%', left: '25%', width: '50%', height: '40%', background: 'radial-gradient(ellipse, rgba(255,60,172,0.05) 0%, transparent 70%)', filter: 'blur(80px)' }}
        />
        <div
          style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'radial-gradient(rgba(0,210,255,0.055) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            maskImage: 'radial-gradient(ellipse 100% 100% at 50% 50%, #000 30%, transparent 100%)',
          }}
        />
      </div>

      {/* ══════════════════════════════════════════
           SIDEBAR
      ══════════════════════════════════════════ */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 264 }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 flex flex-col h-full flex-shrink-0 overflow-hidden"
        style={{
          background: 'rgba(4,8,15,0.92)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
        }}
      >
        {/* Sidebar right-edge gradient line */}
        <div
          className="absolute right-0 top-0 bottom-0 w-px pointer-events-none"
          style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(255,107,53,0.35) 25%, rgba(120,75,160,0.35) 60%, rgba(0,210,255,0.25) 90%, transparent 100%)' }}
        />

        {/* ── Logo / Header ── */}
        <div
          className="flex items-center flex-shrink-0 overflow-hidden"
          style={{
            height: '64px',
            padding: collapsed ? '0 0' : '0 14px 0 16px',
            justifyContent: collapsed ? 'center' : 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            gap: '10px',
          }}
        >
          <AnimatePresence mode="wait">
            {collapsed ? (
              <motion.button
                key="icon-mode"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.2 }}
                onClick={() => setCollapsed(false)}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <InnoScriptLogo size="sm" variant="icon" />
              </motion.button>
            ) : (
              <motion.div
                key="full-mode"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-between w-full"
              >
                <InnoScriptLogo size="sm" />
                <button
                  onClick={() => setCollapsed(true)}
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: '8px',
                    width: '28px', height: '28px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', flexShrink: 0, color: 'rgba(255,255,255,0.3)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.7)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.15)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.3)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.07)'; }}
                >
                  <i className="pi pi-chevron-left" style={{ fontSize: '10px' }} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Navigation ── */}
        <div
          className="flex-1 overflow-y-auto py-3"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' as React.CSSProperties['msOverflowStyle'] }}
        >
          {SECTIONS.map((section, si) => {
            const items = sectionItems(section);
            if (!items.length) return null;
            return (
              <div key={section} style={{ marginBottom: '4px' }}>
                {/* Section label */}
                <AnimatePresence>
                  {!collapsed ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      style={{ padding: '8px 20px 3px', color: 'rgba(255,255,255,0.2)', fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase' }}
                    >
                      {section}
                    </motion.div>
                  ) : (
                    si > 0 && (
                      <div style={{ margin: '6px 14px', height: '1px', background: 'rgba(255,255,255,0.04)' }} />
                    )
                  )}
                </AnimatePresence>

                {/* Nav items */}
                {items.map(item => (
                  <div
                    key={item.id}
                    style={{ position: 'relative', padding: '2px 8px' }}
                    onMouseEnter={() => collapsed && setTooltipId(item.id)}
                    onMouseLeave={() => setTooltipId(null)}
                  >
                    <button
                      onClick={() => setActiveNav(item.id)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '11px',
                        padding: collapsed ? '10px 0' : '9px 11px',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        borderRadius: '10px',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'background 0.2s',
                        background: activeNav === item.id
                          ? `linear-gradient(135deg, ${item.color}1a, ${item.color}0c)`
                          : 'transparent',
                        boxShadow: activeNav === item.id ? `inset 0 0 0 1px ${item.color}28` : 'none',
                      }}
                      onMouseEnter={e => {
                        if (activeNav !== item.id)
                          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.03)';
                      }}
                      onMouseLeave={e => {
                        if (activeNav !== item.id)
                          (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                      }}
                    >
                      {/* Active left indicator */}
                      {activeNav === item.id && (
                        <motion.div
                          layoutId="activePill"
                          style={{
                            position: 'absolute', left: 0, top: '18%', bottom: '18%', width: '3px',
                            borderRadius: '0 3px 3px 0',
                            background: `linear-gradient(180deg, ${item.color}, ${item.color}90)`,
                            boxShadow: `0 0 12px ${item.color}80`,
                          }}
                        />
                      )}

                      {/* Icon box */}
                      <div
                        style={{
                          width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: activeNav === item.id ? `${item.color}22` : 'rgba(255,255,255,0.04)',
                          transition: 'all 0.2s',
                          boxShadow: activeNav === item.id ? `0 0 18px ${item.color}30` : 'none',
                        }}
                      >
                        <i className={item.icon} style={{ fontSize: '13.5px', color: activeNav === item.id ? item.color : 'rgba(255,255,255,0.4)', transition: 'color 0.2s' }} />
                      </div>

                      {/* Label + badge */}
                      {!collapsed && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center justify-between flex-1 min-w-0"
                        >
                          <span style={{
                            color: activeNav === item.id ? '#fff' : 'rgba(255,255,255,0.52)',
                            fontSize: '13px',
                            fontWeight: activeNav === item.id ? 600 : 400,
                            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                            transition: 'color 0.2s',
                          }}>
                            {item.label}
                          </span>
                          {item.badge && (
                            null
                          )}
                        </motion.div>
                      )}
                    </button>

                    {/* Tooltip for collapsed mode */}
                    <AnimatePresence>
                      {collapsed && tooltipId === item.id && (
                        <motion.div
                          initial={{ opacity: 0, x: -6, scale: 0.95 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{ opacity: 0, x: -4, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          style={{
                            position: 'absolute', left: 'calc(100% + 10px)', top: '50%', transform: 'translateY(-50%)',
                            zIndex: 200,
                            background: 'rgba(8,16,28,0.98)',
                            border: `1px solid ${item.color}35`,
                            borderRadius: '9px',
                            padding: '6px 12px',
                            whiteSpace: 'nowrap',
                            pointerEvents: 'none',
                            boxShadow: `0 8px 32px rgba(0,0,0,0.7), 0 0 0 1px ${item.color}15`,
                            display: 'flex', alignItems: 'center', gap: '8px',
                          }}
                        >
                          <span style={{ color: '#fff', fontSize: '12px', fontWeight: 600 }}>{item.label}</span>
                          {item.badge && (
                            <span style={{ background: 'linear-gradient(135deg, #FF3CAC, #784BA0)', borderRadius: '3px', padding: '1px 5px', fontSize: '8.5px', fontWeight: 800, color: '#fff' }}>
                              {item.badge}
                            </span>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* ── User profile / Logout ── */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '10px 8px 12px' }}>
          {collapsed ? (
            <div
              style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}
              onMouseEnter={() => setTooltipId('__user__')}
              onMouseLeave={() => setTooltipId(null)}
            >
              <div
                style={{
                  width: '38px', height: '38px', borderRadius: '10px',
                  background: 'linear-gradient(135deg, #FF6B35, #FF3CAC, #784BA0)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}
              >
                <span style={{ color: '#fff', fontSize: '12px', fontWeight: 800 }}>{initials}</span>
              </div>
              <AnimatePresence>
                {tooltipId === '__user__' && (
                  <motion.div
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    style={{
                      position: 'absolute', left: 'calc(100% + 10px)', bottom: 0, zIndex: 200,
                      background: 'rgba(8,16,28,0.98)', border: '1px solid rgba(255,107,53,0.25)',
                      borderRadius: '10px', padding: '10px 14px', whiteSpace: 'nowrap',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.7)', minWidth: '170px',
                    }}
                  >
                    <div style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>{user.fullName}</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', textTransform: 'capitalize', marginBottom: '10px' }}>{user.role}</div>
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '8px' }}>
                      <button
                        onClick={onLogout}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FF3CAC', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '7px', padding: 0 }}
                      >
                        <i className="pi pi-sign-out" style={{ fontSize: '11px' }} />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 12px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.025)',
                border: '1px solid rgba(255,255,255,0.055)',
              }}
            >
              <div
                style={{
                  width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                  background: 'linear-gradient(135deg, #FF6B35, #FF3CAC, #784BA0)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 16px rgba(255,60,172,0.25)',
                }}
              >
                <span style={{ color: '#fff', fontSize: '13px', fontWeight: 800 }}>{initials}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: '#fff', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.fullName}
                </div>
                <div style={{ fontSize: '10.5px', textTransform: 'capitalize' }}>
                  <span style={{
                    background: user.role === 'admin'
                      ? 'linear-gradient(135deg, #FF6B35, #FF3CAC)'
                      : 'linear-gradient(135deg, #784BA0, #00D2FF)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                    fontWeight: 700,
                  }}>
                    {user.role}
                  </span>
                </div>
              </div>
              <button
                onClick={onLogout}
                title="Sign Out"
                style={{
                  background: 'rgba(255,60,172,0.07)',
                  border: '1px solid rgba(255,60,172,0.18)',
                  borderRadius: '8px',
                  width: '30px', height: '30px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', flexShrink: 0, color: 'rgba(255,60,172,0.6)',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,60,172,0.18)'; b.style.color = '#FF3CAC'; }}
                onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = 'rgba(255,60,172,0.07)'; b.style.color = 'rgba(255,60,172,0.6)'; }}
              >
                <i className="pi pi-sign-out" style={{ fontSize: '12px' }} />
              </button>
            </div>
          )}
        </div>
      </motion.aside>

      {/* ══════════════════════════════════════════
           MAIN AREA
      ══════════════════════════════════════════ */}
      <div className="relative z-10 flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* ═══════ HEADER TOOLBAR ═══════ */}
        <header
          style={{
            height: '64px', flexShrink: 0,
            display: 'flex', alignItems: 'center',
            padding: '0 20px', gap: '12px',
            background: 'rgba(4,8,15,0.88)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
            borderBottom: '1px solid rgba(255,255,255,0.055)',
            position: 'relative', zIndex: 10,
          }}
        >
          {/* Header top gradient accent line */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent 0%, rgba(255,107,53,0.5) 20%, rgba(255,60,172,0.4) 45%, rgba(120,75,160,0.4) 70%, rgba(0,210,255,0.35) 88%, transparent 100%)' }} />

          {/* Hamburger — only shows when collapsed */}
          <AnimatePresence>
            {collapsed && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setCollapsed(false)}
                style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '9px', width: '34px', height: '34px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', flexShrink: 0, color: 'rgba(255,255,255,0.5)',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(0,210,255,0.3)'; b.style.color = 'rgba(0,210,255,0.8)'; }}
                onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(255,255,255,0.08)'; b.style.color = 'rgba(255,255,255,0.5)'; }}
              >
                <i className="pi pi-bars" style={{ fontSize: '14px' }} />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Breadcrumb + Page title */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', flexShrink: 0, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '10.5px' }}>Portal</span>
              <i className="pi pi-angle-right" style={{ color: 'rgba(255,255,255,0.14)', fontSize: '9px' }} />
              <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '10.5px' }}>{activeSection}</span>
              <i className="pi pi-angle-right" style={{ color: 'rgba(255,255,255,0.14)', fontSize: '9px' }} />
              <span style={{ color: activeItem?.color ?? '#fff', fontSize: '10.5px', fontWeight: 600 }}>{activeItem?.label}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              {activeItem && (
                <motion.div
                  key={`icon-${activeItem.id}`}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{ width: '20px', height: '20px', borderRadius: '6px', background: `${activeItem.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                >
                  <i className={activeItem.icon} style={{ color: activeItem.color, fontSize: '11px' }} />
                </motion.div>
              )}
              <motion.span
                key={`title-${activeItem?.id}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ color: '#fff', fontSize: '15px', fontWeight: 700, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}
              >
                {activeItem?.label}
              </motion.span>
            </div>
          </div>

          {/* Thin vertical divider */}
          <div style={{ width: '1px', height: '28px', background: 'rgba(255,255,255,0.06)', flexShrink: 0 }} />

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Search bar */}
          <div style={{ position: 'relative', width: '200px', flexShrink: 0 }}>
            
            
            {searchValue && (
              <button
                onClick={() => setSearchValue('')}
                style={{ position: 'absolute', right: '9px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', padding: 0 }}
              >
                <i className="pi pi-times" style={{ fontSize: '11px' }} />
              </button>
            )}
          </div>

          {/* Status badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 11px', flexShrink: 0,
            background: netStatus.online ? 'rgba(0,210,100,0.06)' : 'rgba(255,60,60,0.07)',
            border: `1px solid ${netStatus.online ? 'rgba(0,210,100,0.18)' : 'rgba(255,60,60,0.22)'}`,
            borderRadius: '20px', transition: 'all 0.4s',
          }}>
            {/* Animated dot */}
            {netStatus.checking ? (
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                style={{ width: '8px', height: '8px', borderRadius: '50%', border: '1.5px solid rgba(0,210,255,0.6)', borderTopColor: '#00D2FF', flexShrink: 0, display: 'inline-block' }}
              />
            ) : (
              <span
                className={netStatus.online ? 'animate-pulse' : ''}
                style={{
                  width: '6px', height: '6px', borderRadius: '50%', flexShrink: 0, display: 'inline-block',
                  background: netStatus.online ? '#00D464' : '#FF3C3C',
                  boxShadow: netStatus.online ? '0 0 8px #00D464' : '0 0 8px #FF3C3C',
                }}
              />
            )}
            {/* Status label */}
            <span style={{
              color: netStatus.online ? 'rgba(0,212,100,0.85)' : 'rgba(255,100,100,0.9)',
              fontSize: '11px', fontWeight: 600, whiteSpace: 'nowrap',
            }}>
              {netStatus.checking ? 'Checking…' : netStatus.online ? 'Online' : 'Offline'}
            </span>
            {/* Speed — only when online & measured */}
            {netStatus.online && netStatus.speed && !netStatus.checking && (
              <>
                <span style={{ width: '1px', height: '12px', background: 'rgba(0,210,100,0.25)', flexShrink: 0 }} />
                <i className="pi pi-wifi" style={{ fontSize: '9px', color: 'rgba(0,212,100,0.6)' }} />
                <span style={{ color: 'rgba(0,212,100,0.7)', fontSize: '10.5px', fontWeight: 700, whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                  {netStatus.speed}
                </span>
              </>
            )}
          </div>

          {/* Divider */}
          <div style={{ width: '1px', height: '26px', background: 'rgba(255,255,255,0.06)', flexShrink: 0 }} />

          {/* Notification bell */}
          <button
            style={{ position: 'relative', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.45)', flexShrink: 0, transition: 'all 0.2s' }}
            onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(255,107,53,0.3)'; b.style.color = '#FF6B35'; }}
            onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(255,255,255,0.07)'; b.style.color = 'rgba(255,255,255,0.45)'; }}
          >
            <i className="pi pi-bell" style={{ fontSize: '14px' }} />
            <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '15px', height: '15px', borderRadius: '50%', background: 'linear-gradient(135deg, #FF6B35, #FF3CAC)', fontSize: '8.5px', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid #04080F' }}>
              3
            </span>
          </button>

          {/* Help */}
          <button
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', flexShrink: 0, transition: 'all 0.2s' }}
            onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(0,210,255,0.3)'; b.style.color = 'rgba(0,210,255,0.8)'; }}
            onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = 'rgba(255,255,255,0.07)'; b.style.color = 'rgba(255,255,255,0.4)'; }}
          >
            <i className="pi pi-question-circle" style={{ fontSize: '14px' }} />
          </button>

          {/* Divider */}
          <div style={{ width: '1px', height: '26px', background: 'rgba(255,255,255,0.06)', flexShrink: 0 }} />

          {/* User chip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', cursor: 'default', flexShrink: 0 }}>
            <div style={{
              width: '34px', height: '34px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #FF6B35, #FF3CAC, #784BA0)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(255,60,172,0.3)', flexShrink: 0,
            }}>
              <span style={{ color: '#fff', fontSize: '12px', fontWeight: 800 }}>{initials}</span>
            </div>
            <div className="hidden sm:flex flex-col" style={{ gap: '1px' }}>
              <span style={{ color: '#fff', fontSize: '13px', fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{user.fullName}</span>
              <span style={{ fontSize: '10px', lineHeight: 1.2 }}>
                <span style={{
                  background: user.role === 'admin'
                    ? 'linear-gradient(135deg, #FF6B35, #FF3CAC)'
                    : 'linear-gradient(135deg, #784BA0, #00D2FF)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  fontWeight: 700, textTransform: 'capitalize',
                }}>
                  {user.role}
                </span>
              </span>
            </div>
            <i className="pi pi-chevron-down" style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }} />
          </div>
        </header>

        {/* ═══════ CONTENT AREA (empty canvas) ═══════ */}
        <main style={{ flex: 1, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
          <AnimatePresence mode="wait">
            {activeNav === 'overview' ? (
              <motion.div key="overview" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <OverviewPage onNavigate={setActiveNav} userName={user.fullName.split(' ')[0]} />
              </motion.div>
            ) : activeNav === 'code-gen' ? (
              <motion.div
                key="code-gen"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}
              >
                <CodeGeneratorPage />
              </motion.div>
            ) : activeNav === 'ui-gen' ? (
              <motion.div
                key="ui-gen"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}
              >
                <UIGeneratorPage />
              </motion.div>
            ) : activeNav === 'api-builder' ? (
              <motion.div key="api-builder" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <ApiBuilderPage />
              </motion.div>
            ) : activeNav === 'deploy' ? (
              <motion.div key="deploy" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <DeployEnginePage />
              </motion.div>
            ) : activeNav === 'vault' ? (
              <motion.div key="vault" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <SecureVaultPage />
              </motion.div>
            ) : activeNav === 'pentest' ? (
              <motion.div key="pentest" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <PenTestPage />
              </motion.div>
            ) : activeNav === 'code' ? (
              <motion.div key="code" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <CodePage />
              </motion.div>
            ) : activeNav === 'code-library' ? (
              <motion.div key="code-library" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <CodeLibraryPage />
              </motion.div>
            ) : activeNav === 'ai-model' ? (
              <motion.div key="ai-model" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <AIModelPage onUseModel={(m) => { setPlaygroundModel(m); setActiveNav('model-playground'); }} />
              </motion.div>
            ) : activeNav === 'model-playground' ? (
              <motion.div key="model-playground" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <ModelPlaygroundPage model={playgroundModel} onBack={() => setActiveNav('ai-model')} />
              </motion.div>
            ) : activeNav === 'analytics' ? (
              <motion.div key="analytics" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <AnalyticsPage />
              </motion.div>
            ) : activeNav === 'datahub' ? (
              <motion.div key="datahub" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <DataHubPage />
              </motion.div>
            ) : activeNav === 'training' ? (
              <motion.div key="training" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <TrainingPage />
              </motion.div>
            ) : activeNav === 'reports' ? (
              <motion.div key="reports" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <ReportsPage />
              </motion.div>
            ) : activeNav === 'finance' ? (
              <motion.div key="finance" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <FinancePage />
              </motion.div>
            ) : activeNav === 'config' ? (
              <motion.div key="config" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <ConfigHubPage />
              </motion.div>
            ) : activeNav === 'team' ? (
              <motion.div key="team" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <TeamPage />
              </motion.div>
            ) : activeNav === 'docs' ? (
              <motion.div key="docs" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <DocsPage />
              </motion.div>
            ) : (
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ flex: 1, overflow: 'auto', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
              >
                {/* Hexagonal floating decorations */}
                {[
                  { top: '8%',  left: '5%',  size: 90,  opacity: 0.06, delay: 0 },
                  { top: '15%', right: '8%', size: 120, opacity: 0.05, delay: 1.5 },
                  { top: '60%', left: '3%',  size: 70,  opacity: 0.07, delay: 3 },
                  { top: '70%', right: '5%', size: 100, opacity: 0.05, delay: 2 },
                  { top: '40%', left: '85%', size: 55,  opacity: 0.06, delay: 4 },
                ].map((hex, i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -20, 0], rotate: [0, 8, 0], opacity: [hex.opacity, hex.opacity * 1.6, hex.opacity] }}
                    transition={{ duration: 7 + i * 1.5, repeat: Infinity, ease: 'easeInOut', delay: hex.delay }}
                    style={{
                      position: 'absolute',
                      top: hex.top,
                      left: (hex as any).left,
                      right: (hex as any).right,
                      width: hex.size, height: hex.size,
                      pointerEvents: 'none',
                    }}
                  >
                    <svg viewBox="0 0 100 100" fill="none" width="100%" height="100%">
                      <path
                        d="M50 5 L91 27.5 L91 72.5 L50 95 L9 72.5 L9 27.5 Z"
                        stroke="url(#hexGrad)"
                        strokeWidth="1.5"
                        fill="none"
                      />
                      <defs>
                        <linearGradient id="hexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FF6B35" />
                          <stop offset="50%" stopColor="#FF3CAC" />
                          <stop offset="100%" stopColor="#784BA0" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </motion.div>
                ))}

                {/* Center welcome state */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', textAlign: 'center', zIndex: 1 }}
                >
                  {/* Logo with glow rings */}
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {/* Pulsing rings */}
                    {[1.6, 2.1, 2.7].map((scale, i) => (
                      <motion.div
                        key={i}
                        animate={{ scale: [1, scale, 1], opacity: [0.18, 0, 0.18] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeOut', delay: i * 0.9 }}
                        style={{
                          position: 'absolute',
                          width: '72px', height: '72px', borderRadius: '50%',
                          background: 'radial-gradient(ellipse, rgba(255,60,172,0.2) 0%, transparent 70%)',
                          pointerEvents: 'none',
                        }}
                      />
                    ))}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                      style={{ position: 'absolute', width: '100px', height: '100px' }}
                    >
                      <svg viewBox="0 0 100 100" fill="none" width="100" height="100">
                        <circle cx="50" cy="50" r="46" stroke="url(#spinGrad)" strokeWidth="0.8" strokeDasharray="6 4" />
                        <defs>
                          <linearGradient id="spinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#FF6B35" stopOpacity="0.4" />
                            <stop offset="50%" stopColor="#FF3CAC" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#784BA0" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </motion.div>
                    <InnoScriptLogo size="xl" variant="icon" />
                  </div>

                  {/* Welcome text */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <h1 style={{ margin: 0, fontSize: '2.2rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                      <span style={{ color: 'rgba(255,255,255,0.85)' }}>Welcome back, </span>
                      <span style={{
                        background: 'linear-gradient(135deg, #FF6B35 0%, #FF3CAC 45%, #784BA0 100%)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                      }}>
                        {user.fullName.split(' ')[0]}
                      </span>
                    </h1>
                    <p style={{ margin: 0, color: 'rgba(255,255,255,0.35)', fontSize: '14px', lineHeight: 1.6, maxWidth: '360px' }}>
                      Your InnoScript workspace is ready. Select a tool from the sidebar to get started.
                    </p>
                  </div>

                  {/* Quick access pill row */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '420px' }}>
                    {NAV_ITEMS.slice(1, 5).map(item => (
                      <button
                        key={item.id}
                        onClick={() => setActiveNav(item.id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          padding: '6px 14px',
                          background: `${item.color}12`,
                          border: `1px solid ${item.color}28`,
                          borderRadius: '20px', cursor: 'pointer',
                          color: item.color, fontSize: '12px', fontWeight: 600,
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = `${item.color}22`; b.style.borderColor = `${item.color}50`; b.style.transform = 'translateY(-2px)'; }}
                        onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = `${item.color}12`; b.style.borderColor = `${item.color}28`; b.style.transform = 'translateY(0)'; }}
                      >
                        <i className={item.icon} style={{ fontSize: '11px' }} />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* ═══════ FOOTER ═══════ */}
        <footer
          style={{
            height: '44px', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 24px', gap: '12px',
            background: 'rgba(4,8,15,0.92)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            position: 'relative',
          }}
        >
          {/* Footer bottom gradient line */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent 0%, rgba(255,107,53,0.3) 25%, rgba(0,210,255,0.3) 75%, transparent 100%)' }} />

          {/* Left — version + build */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <InnoScriptLogo size="sm" variant="icon" />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                background: 'linear-gradient(135deg, #FF6B35, #FF3CAC)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                fontSize: '11px', fontWeight: 700,
              }}>
                v2.0.0
              </span>
              <span style={{ color: 'rgba(255,255,255,0.1)', fontSize: '11px' }}>·</span>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10.5px', fontFamily: 'monospace' }}>build #8f3a2c</span>
            </div>
          </div>

          {/* Center — weather + location */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {weather.loading ? (
              /* Loading shimmer */
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                  style={{ width: '10px', height: '10px', borderRadius: '50%', border: '1.5px solid rgba(0,210,255,0.3)', borderTopColor: 'rgba(0,210,255,0.8)', display: 'inline-block', flexShrink: 0 }}
                />
                <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10.5px' }}>Locating…</span>
              </div>
            ) : weather.error || !weather.city ? (
              /* Error / no permission */
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <i className="pi pi-map-marker" style={{ fontSize: '9px', color: 'rgba(255,107,53,0.45)' }} />
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10.5px' }}>Location unavailable</span>
                <button
                  onClick={() => setWeatherRetry(n => n + 1)}
                  title="Retry"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', borderRadius: '50%', background: 'rgba(0,210,255,0.08)', border: '1px solid rgba(0,210,255,0.2)', cursor: 'pointer', padding: 0, flexShrink: 0, transition: 'background 0.2s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,210,255,0.18)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,210,255,0.08)')}
                >
                  <i className="pi pi-refresh" style={{ fontSize: '8px', color: 'rgba(0,210,255,0.7)' }} />
                </button>
              </div>
            ) : (
              <>
                {/* Weather emoji + temp */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '2px 9px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px' }}>
                  <span style={{ fontSize: '12px', lineHeight: 1 }}>{weather.emoji}</span>
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px', fontWeight: 700, fontFamily: 'monospace' }}>
                    {weather.temp}°C
                  </span>
                  <span style={{ color: 'rgba(255,255,255,0.0)', fontSize: '10px' }}>|</span>
                  <span style={{ color: 'rgba(255,255,255,0.32)', fontSize: '10px', whiteSpace: 'nowrap' }}>
                    {weather.condition}
                  </span>
                </div>

                {/* Divider dot */}
                <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', flexShrink: 0, display: 'inline-block' }} />

                {/* Location */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <i className="pi pi-map-marker" style={{ fontSize: '9px', color: 'rgba(255,107,53,0.55)' }} />
                  <span style={{ color: 'rgba(255,255,255,0.32)', fontSize: '10.5px', whiteSpace: 'nowrap' }}>
                    {weather.city}
                    {weather.country && (
                      <span style={{ color: 'rgba(255,255,255,0.18)', marginLeft: '3px' }}>{weather.country}</span>
                    )}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Right — clock + copyright */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '2px 10px', background: 'rgba(0,210,255,0.05)', border: '1px solid rgba(0,210,255,0.12)', borderRadius: '12px' }}>
              <i className="pi pi-clock" style={{ color: 'rgba(0,210,255,0.6)', fontSize: '10px', flexShrink: 0 }} />
              <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '10.5px', fontWeight: 600 }}>
                {clock.toLocaleDateString([], { weekday: 'short' })}
              </span>
              <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '10px' }}>·</span>
              <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '10.5px', fontWeight: 700, fontFamily: 'monospace' }}>
                {clock.toLocaleDateString([], { day: '2-digit' })}
              </span>
              <span style={{ color: 'rgba(0,210,255,0.75)', fontSize: '10.5px', fontWeight: 600 }}>
                {clock.toLocaleDateString([], { month: 'short' })}
              </span>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontFamily: 'monospace' }}>
                {clock.toLocaleDateString([], { year: 'numeric' })}
              </span>
              <span style={{ width: '1px', height: '12px', background: 'rgba(0,210,255,0.18)', flexShrink: 0 }} />
              <span style={{ color: 'rgba(0,210,255,0.9)', fontSize: '10.5px', fontWeight: 700, fontFamily: 'monospace', letterSpacing: '0.04em' }}>
                {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
            <span style={{ color: 'rgba(255,255,255,0.08)', fontSize: '11px' }}>·</span>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '10.5px' }}>© 2026 InnoScript Technologies</span>
          </div>
        </footer>
      </div>
    </div>
  );
};