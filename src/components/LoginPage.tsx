import React, { useState, useEffect, useRef } from 'react';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Toast } from 'primereact/toast';
import { ProgressBar } from 'primereact/progressbar';
import { motion, AnimatePresence } from 'motion/react';
import { InnoScriptLogo } from './InnoScriptLogo';
import { authService } from '../services/authService';

const CODE_LINES = [
  'const portal = new InnoScript();',
  'import { toolkit } from "@inno/core";',
  'function deploy(config: Config) {',
  'await portal.authenticate(user);',
  'const sdk = InnoScript.init({ env });',
  'toolkit.build({ target: "prod" });',
  'export default class DevEngine {',
  'portal.run().catch(console.error);',
  'const { token } = useAuth();',
  'InnoScript.configure({ version: 2 });',
  'npm run innoscript --env=production',
  'git push origin main --deploy',
];

const FEATURES = [
  { icon: 'pi pi-code', label: 'Code Generator', color: '#FF6B35' },
  { icon: 'pi pi-bolt', label: 'API Builder', color: '#FF3CAC' },
  { icon: 'pi pi-server', label: 'Deploy Engine', color: '#00D2FF' },
  { icon: 'pi pi-shield', label: 'Secure Vault', color: '#3A7BD5' },
  { icon: 'pi pi-chart-line', label: 'Analytics', color: '#784BA0' },
  { icon: 'pi pi-cog', label: 'Config Hub', color: '#FF6B35' },
];

interface CodeParticle {
  id: number;
  text: string;
  x: number;
  y: number;
  duration: number;
  delay: number;
  opacity: number;
  fontSize: number;
}

const inputBaseStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px',
  color: '#fff',
  height: '50px',
  fontSize: '14px',
  width: '100%',
  paddingLeft: '46px',
  transition: 'border-color 0.2s, box-shadow 0.2s',
};

export const LoginPage: React.FC<{ onLoginSuccess?: () => void }> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [usernameFocused, setUsernameFocused] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [particles] = useState<CodeParticle[]>(() =>
    CODE_LINES.map((text, i) => ({
      id: i,
      text,
      x: Math.random() * 85 + 2,
      y: Math.random() * 85 + 2,
      duration: 14 + Math.random() * 12,
      delay: Math.random() * 8,
      opacity: 0.06 + Math.random() * 0.1,
      fontSize: 10 + Math.random() * 3,
    }))
  );

  const toast = useRef<Toast>(null);

  useEffect(() => {
    const saved = localStorage.getItem('innoscript_remember');
    if (saved) {
      const { user } = JSON.parse(saved);
      setUsername(user);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Missing Credentials',
        detail: 'Please enter both username and password.',
        life: 3000,
      });
      return;
    }

    setLoading(true);
    setProgress(0);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) { clearInterval(progressInterval); return 88; }
        return prev + Math.random() * 18 + 5;
      });
    }, 130);

    await new Promise((res) => setTimeout(res, 1600));
    clearInterval(progressInterval);
    setProgress(100);

    const result = authService.login(username.trim(), password);

    await new Promise((res) => setTimeout(res, 350));
    setLoading(false);
    setProgress(0);

    if (result.success) {
      if (rememberMe) {
        localStorage.setItem('innoscript_remember', JSON.stringify({ user: username.trim() }));
      } else {
        localStorage.removeItem('innoscript_remember');
      }
      setLoginSuccess(true);
      toast.current?.show({
        severity: 'success',
        summary: '✓ Access Granted',
        detail: `Welcome back, ${result.user?.fullName}!`,
        life: 4000,
      });
      // Navigate to dashboard after success animation
      setTimeout(() => onLoginSuccess?.(), 2000);
    } else {
      toast.current?.show({
        severity: 'error',
        summary: 'Authentication Failed',
        detail: result.error || 'Invalid credentials. Please try again.',
        life: 4500,
      });
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);

    // Simulate Google OAuth popup delay
    await new Promise((res) => setTimeout(res, 500));

    toast.current?.show({
      severity: 'info',
      summary: 'Redirecting…',
      detail: 'Connecting to Google OAuth…',
      life: 1800,
    });

    await new Promise((res) => setTimeout(res, 1400));

    const result = authService.loginWithGoogle();

    if (result.success) {
      setLoginSuccess(true);
      toast.current?.show({
        severity: 'success',
        summary: '✓ Google Sign-In',
        detail: `Welcome, ${result.user?.fullName}!`,
        life: 3500,
      });
      setTimeout(() => onLoginSuccess?.(), 2000);
    }

    setGoogleLoading(false);
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #04080F 0%, #0A0E1A 50%, #060C18 100%)' }}
    >
      <Toast ref={toast} position="top-right" />

      {/* ── Animated dot grid ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(0,210,255,0.12) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, #000 30%, transparent 100%)',
        }}
      />

      {/* ── Glow orbs ── */}
      <motion.div
        className="absolute pointer-events-none rounded-full"
        animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          top: '-15%', left: '-8%', width: '55%', height: '60%',
          background: 'radial-gradient(ellipse, rgba(120,75,160,0.3) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />
      <motion.div
        className="absolute pointer-events-none rounded-full"
        animate={{ scale: [1, 1.15, 1], opacity: [0.12, 0.2, 0.12] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        style={{
          bottom: '-10%', right: '-5%', width: '50%', height: '55%',
          background: 'radial-gradient(ellipse, rgba(0,100,255,0.25) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />
      <motion.div
        className="absolute pointer-events-none"
        animate={{ scale: [1, 1.3, 1], opacity: [0.05, 0.12, 0.05] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
        style={{
          top: '35%', left: '25%', width: '50%', height: '40%',
          background: 'radial-gradient(ellipse, rgba(255,60,172,0.15) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      {/* ── Floating code particles ── */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute pointer-events-none select-none"
          style={{
            left: `${p.x}%`, top: `${p.y}%`,
            opacity: p.opacity,
            color: p.id % 3 === 0 ? '#FF6B35' : p.id % 3 === 1 ? '#00D2FF' : '#FF3CAC',
            fontSize: `${p.fontSize}px`,
            fontFamily: "'JetBrains Mono', 'Courier New', monospace",
            whiteSpace: 'nowrap',
          }}
          animate={{ y: [0, -40, 0], opacity: [p.opacity, p.opacity * 2.2, p.opacity] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          {p.text}
        </motion.div>
      ))}

      {/* ── Main layout ── */}
      <div className="relative z-10 flex min-h-screen">

        {/* ══════════ LEFT BRAND PANEL ══════════ */}
        <div className="hidden lg:flex flex-col justify-between w-[54%] px-12 xl:px-16 py-12">

          {/* Top logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <InnoScriptLogo size="lg" />
          </motion.div>

          {/* Hero */}
          <div className="flex flex-col gap-10">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2 }}
            >
              {/* Pill tag */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5"
                style={{ background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)' }}>
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#FF6B35' }} />
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  v2.0 · Platform Online
                </span>
              </div>

              <h1 style={{ fontSize: '3.4rem', lineHeight: 1.1, fontWeight: 900, letterSpacing: '-0.03em', color: '#fff', margin: 0 }}>
                Build Faster.
                <br />
                Ship Smarter.
                <br />
                <span style={{
                  background: 'linear-gradient(135deg, #FF6B35 0%, #FF3CAC 50%, #784BA0 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}>
                  Innovate Daily.
                </span>
              </h1>

              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '1rem', maxWidth: '430px', lineHeight: 1.75, marginTop: '20px' }}>
                The all-in-one developer portal for InnoScript's toolkit suite — 
                from code generation and API scaffolding to automated deployment pipelines 
                and real-time monitoring.
              </p>
            </motion.div>

            {/* Feature grid */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="grid grid-cols-3 gap-3"
              style={{ maxWidth: '470px' }}
            >
              {FEATURES.map((f, i) => (
                <motion.div
                  key={f.label}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.55 + i * 0.07 }}
                  whileHover={{ scale: 1.06, y: -3 }}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-default"
                  style={{
                    background: `linear-gradient(135deg, ${f.color}10, ${f.color}06)`,
                    border: `1px solid ${f.color}28`,
                  }}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${f.color}20` }}
                  >
                    <i className={f.icon} style={{ color: f.color, fontSize: '13px' }} />
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.72)', fontSize: '12px', fontWeight: 600, lineHeight: 1.2 }}>
                    {f.label}
                  </span>
                </motion.div>
              ))}
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.95 }}
              className="flex items-center gap-8"
            >
              {[
                { value: '50+', label: 'Dev Tools', color: '#FF6B35' },
                { value: '99.9%', label: 'Uptime SLA', color: '#FF3CAC' },
                { value: 'AES-256', label: 'Encryption', color: '#00D2FF' },
              ].map((stat, i) => (
                <div key={stat.label} className="flex flex-col">
                  <span style={{
                    background: `linear-gradient(135deg, ${stat.color}, ${FEATURES[(i + 1) % FEATURES.length].color})`,
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                    fontSize: '1.6rem', fontWeight: 900, lineHeight: 1,
                  }}>
                    {stat.value}
                  </span>
                  <span style={{ color: 'rgba(255,255,255,0.38)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '4px' }}>
                    {stat.label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Bottom trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="flex items-center gap-3 flex-wrap"
          >
            {['SOC 2 Type II', 'ISO 27001', 'GDPR Ready', 'Enterprise Grade'].map((badge) => (
              <span
                key={badge}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{
                  border: '1px solid rgba(0,210,255,0.2)',
                  color: 'rgba(0,210,255,0.6)',
                  background: 'rgba(0,210,255,0.05)',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                <i className="pi pi-verified" style={{ fontSize: '10px' }} />
                {badge}
              </span>
            ))}
          </motion.div>
        </div>

        {/* ══════════ RIGHT LOGIN PANEL ══════════ */}
        <div className="flex flex-1 items-center justify-center p-5 sm:p-8 lg:p-10">
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[420px]"
          >
            {/* Glass card */}
            <div
              className="rounded-3xl overflow-hidden"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(32px)',
                WebkitBackdropFilter: 'blur(32px)',
                boxShadow: '0 40px 100px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.07) inset',
              }}
            >
              {/* Card top accent bar */}
              <div
                className="h-[3px] w-full"
                style={{ background: 'linear-gradient(90deg, #FF6B35 0%, #FF3CAC 40%, #784BA0 70%, #00D2FF 100%)' }}
              />

              <div className="p-8 sm:p-9">
                {/* Mobile logo */}
                <div className="flex lg:hidden justify-center mb-7">
                  <InnoScriptLogo size="md" />
                </div>

                {/* Form header */}
                <div className="mb-7">
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="h-[2px] w-6 rounded-full"
                      style={{ background: 'linear-gradient(90deg, #FF6B35, #FF3CAC)' }}
                    />
                    <span style={{ color: 'rgba(255,255,255,0.38)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.14em' }}>
                      Developer Access
                    </span>
                  </div>
                  <h2 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 800, lineHeight: 1.15, margin: 0, letterSpacing: '-0.02em' }}>
                    Sign In
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.875rem', marginTop: '8px', lineHeight: 1.6 }}>
                    Access your InnoScript developer workspace
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  {loginSuccess ? (
                    /* ─── Success State ─── */
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center py-8 gap-5"
                    >
                      <motion.div
                        animate={{ scale: [0, 1.2, 0.9, 1.05, 1], rotate: [0, -10, 10, -5, 0] }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="w-20 h-20 rounded-full flex items-center justify-center"
                        style={{
                          background: 'linear-gradient(135deg, #FF6B35, #FF3CAC)',
                          boxShadow: '0 0 40px rgba(255,60,172,0.5)',
                        }}
                      >
                        <i className="pi pi-check" style={{ fontSize: '32px', color: '#fff' }} />
                      </motion.div>

                      <div className="text-center">
                        <p style={{ color: '#fff', fontWeight: 800, fontSize: '1.15rem', marginBottom: '6px' }}>
                          Access Granted!
                        </p>
                        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>
                          Loading your workspace...
                        </p>
                      </div>

                      <ProgressBar
                        mode="indeterminate"
                        className="w-full"
                        style={{ height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px' }}
                        pt={{
                          value: {
                            style: {
                              background: 'linear-gradient(90deg, #FF6B35, #FF3CAC, #784BA0)',
                              borderRadius: '2px',
                            },
                          },
                        }}
                      />
                    </motion.div>
                  ) : (
                    /* ─── Login Form ─── */
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleLogin}
                      className="flex flex-col gap-5"
                    >
                      {/* Credentials hint */}
                      <div
                        className="flex flex-col gap-2.5 px-4 py-3 rounded-xl"
                        style={{
                          background: 'rgba(0,210,255,0.07)',
                          border: '1px solid rgba(0,210,255,0.18)',
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <i className="pi pi-info-circle" style={{ color: 'rgba(0,210,255,0.7)', fontSize: '13px', flexShrink: 0 }} />
                          <p style={{ color: 'rgba(0,210,255,0.75)', fontSize: '11.5px', lineHeight: 1.6, margin: 0 }}>
                            Demo accounts — click to auto-fill:
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {/* Admin auto-fill */}
                          <button
                            type="button"
                            onClick={() => { setUsername('admin'); setPassword('Admin@1234'); }}
                            className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg transition-all"
                            style={{
                              background: 'rgba(255,107,53,0.1)',
                              border: '1px solid rgba(255,107,53,0.25)',
                              cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => {
                              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,107,53,0.2)';
                              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,107,53,0.5)';
                            }}
                            onMouseLeave={(e) => {
                              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,107,53,0.1)';
                              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,107,53,0.25)';
                            }}
                          >
                            <div
                              className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                              style={{ background: 'linear-gradient(135deg, #FF6B35, #FF3CAC)' }}
                            >
                              <i className="pi pi-shield" style={{ fontSize: '9px', color: '#fff' }} />
                            </div>
                            <div className="text-left">
                              <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '11px', fontWeight: 700, lineHeight: 1.2 }}>admin</div>
                              <div style={{ color: 'rgba(255,107,53,0.7)', fontSize: '10px', lineHeight: 1.2 }}>Admin@1234</div>
                            </div>
                          </button>

                          {/* Developer auto-fill */}
                          <button
                            type="button"
                            onClick={() => { setUsername('developer'); setPassword('Dev@1234'); }}
                            className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg transition-all"
                            style={{
                              background: 'rgba(120,75,160,0.12)',
                              border: '1px solid rgba(120,75,160,0.28)',
                              cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => {
                              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(120,75,160,0.22)';
                              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(120,75,160,0.5)';
                            }}
                            onMouseLeave={(e) => {
                              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(120,75,160,0.12)';
                              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(120,75,160,0.28)';
                            }}
                          >
                            <div
                              className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                              style={{ background: 'linear-gradient(135deg, #784BA0, #00D2FF)' }}
                            >
                              <i className="pi pi-code" style={{ fontSize: '9px', color: '#fff' }} />
                            </div>
                            <div className="text-left">
                              <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '11px', fontWeight: 700, lineHeight: 1.2 }}>developer</div>
                              <div style={{ color: 'rgba(120,75,160,0.85)', fontSize: '10px', lineHeight: 1.2 }}>Dev@1234</div>
                            </div>
                          </button>
                        </div>
                      </div>

                      {/* Username field */}
                      <div className="flex flex-col gap-1.5">
                        <label style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px', fontWeight: 600 }}>
                          Username or Email
                        </label>
                        <div style={{ position: 'relative' }}>
                          <i
                            className="pi pi-user"
                            style={{
                              position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)',
                              color: usernameFocused ? '#FF6B35' : 'rgba(255,107,53,0.5)',
                              fontSize: '15px', zIndex: 2, pointerEvents: 'none',
                              transition: 'color 0.2s',
                            }}
                          />
                          <InputText
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="admin or admin@innoscript.dev"
                            autoComplete="username"
                            style={{
                              ...inputBaseStyle,
                              borderColor: usernameFocused ? 'rgba(255,107,53,0.55)' : 'rgba(255,255,255,0.12)',
                              boxShadow: usernameFocused ? '0 0 0 3px rgba(255,107,53,0.1)' : 'none',
                            }}
                            onFocus={() => setUsernameFocused(true)}
                            onBlur={() => setUsernameFocused(false)}
                          />
                        </div>
                      </div>

                      {/* Password field */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px', fontWeight: 600 }}>
                            Password
                          </label>
                          <button
                            type="button"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FF3CAC', fontSize: '12px', fontWeight: 600, padding: 0 }}
                            onClick={() => toast.current?.show({ severity: 'info', summary: 'Password Reset', detail: 'Password reset functionality coming soon.', life: 3000 })}
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div style={{ position: 'relative' }}>
                          <i
                            className="pi pi-lock"
                            style={{
                              position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)',
                              color: 'rgba(255,107,53,0.5)', fontSize: '15px', zIndex: 10, pointerEvents: 'none',
                            }}
                          />
                          <Password
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            toggleMask
                            feedback={false}
                            autoComplete="current-password"
                            pt={{
                              root: { style: { width: '100%', display: 'block' } },
                              input: {
                                style: { ...inputBaseStyle },
                              },
                              iconField: { style: { width: '100%', display: 'block' } },
                              showIcon: { style: { color: 'rgba(255,255,255,0.4)', right: '14px' } },
                              hideIcon: { style: { color: 'rgba(255,255,255,0.4)', right: '14px' } },
                            }}
                          />
                        </div>
                      </div>

                      {/* Remember me */}
                      <div className="flex items-center gap-2.5">
                        <Checkbox
                          inputId="remember"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(!!e.checked)}
                          pt={{
                            box: {
                              style: {
                                borderColor: 'rgba(255,107,53,0.5)',
                                background: rememberMe ? 'linear-gradient(135deg, #FF6B35, #FF3CAC)' : 'transparent',
                                borderRadius: '5px',
                                width: '18px', height: '18px',
                              },
                            },
                          }}
                        />
                        <label htmlFor="remember" style={{ color: 'rgba(255,255,255,0.55)', fontSize: '13px', cursor: 'pointer' }}>
                          Keep me signed in for 24 hours
                        </label>
                      </div>

                      {/* Loading progress */}
                      {loading && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px' }}>
                              Verifying credentials...
                            </span>
                            <span style={{ color: '#FF6B35', fontSize: '11px', fontWeight: 600 }}>
                              {Math.min(100, Math.round(progress))}%
                            </span>
                          </div>
                          <ProgressBar
                            value={Math.min(100, progress)}
                            showValue={false}
                            style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px' }}
                            pt={{
                              value: {
                                style: {
                                  background: 'linear-gradient(90deg, #FF6B35, #FF3CAC, #784BA0)',
                                  borderRadius: '4px',
                                  transition: 'width 0.15s ease',
                                },
                              },
                            }}
                          />
                        </motion.div>
                      )}

                      {/* Sign in button */}
                      <Button
                        type="submit"
                        loading={loading}
                        disabled={loading}
                        className="w-full"
                        style={{
                          background: 'linear-gradient(135deg, #FF6B35 0%, #FF3CAC 50%, #784BA0 100%)',
                          border: 'none',
                          borderRadius: '12px',
                          height: '52px',
                          fontSize: '15px',
                          fontWeight: 700,
                          letterSpacing: '0.02em',
                          color: '#fff',
                          cursor: loading ? 'not-allowed' : 'pointer',
                          boxShadow: '0 8px 30px rgba(255,60,172,0.3)',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          if (!loading) {
                            const el = e.currentTarget as HTMLButtonElement;
                            el.style.transform = 'translateY(-2px)';
                            el.style.boxShadow = '0 14px 40px rgba(255,60,172,0.5)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          const el = e.currentTarget as HTMLButtonElement;
                          el.style.transform = 'translateY(0)';
                          el.style.boxShadow = '0 8px 30px rgba(255,60,172,0.3)';
                        }}
                      >
                        {!loading && (
                          <span className="flex items-center justify-center gap-2">
                            <i className="pi pi-sign-in" style={{ fontSize: '15px' }} />
                            Sign In to Portal
                          </span>
                        )}
                      </Button>

                      {/* Divider */}
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
                        <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px' }}>OR CONTINUE WITH</span>
                        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
                      </div>

                      {/* SSO button */}
                      <Button
                        type="button"
                        className="w-full"
                        onClick={() => toast.current?.show({ severity: 'info', summary: 'SSO', detail: 'Enterprise SSO integration coming in the next release.', life: 3500 })}
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          height: '48px',
                          fontSize: '14px',
                          color: 'rgba(255,255,255,0.6)',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          const el = e.currentTarget as HTMLButtonElement;
                          el.style.borderColor = 'rgba(0,210,255,0.3)';
                          el.style.color = 'rgba(0,210,255,0.85)';
                        }}
                        onMouseLeave={(e) => {
                          const el = e.currentTarget as HTMLButtonElement;
                          el.style.borderColor = 'rgba(255,255,255,0.1)';
                          el.style.color = 'rgba(255,255,255,0.6)';
                        }}
                      >
                        <span className="flex items-center justify-center gap-2">
                          <i className="pi pi-building" style={{ fontSize: '15px' }} />
                          Enterprise SSO
                        </span>
                      </Button>

                      {/* Google button */}
                      <motion.button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={googleLoading || loading}
                        whileHover={!googleLoading && !loading ? { scale: 1.015, y: -1 } : {}}
                        whileTap={!googleLoading && !loading ? { scale: 0.98 } : {}}
                        style={{
                          width: '100%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                          height: '48px', borderRadius: '12px',
                          background: googleLoading ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.95)',
                          border: '1px solid rgba(255,255,255,0.15)',
                          cursor: googleLoading || loading ? 'not-allowed' : 'pointer',
                          transition: 'all 0.2s',
                          boxShadow: googleLoading ? 'none' : '0 4px 20px rgba(0,0,0,0.35)',
                          opacity: loading ? 0.5 : 1,
                        }}
                      >
                        {googleLoading ? (
                          <>
                            <svg width="18" height="18" viewBox="0 0 18 18" style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }}>
                              <circle cx="9" cy="9" r="7" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
                              <path d="M9 2 A7 7 0 0 1 16 9" fill="none" stroke="#4285F4" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', fontWeight: 600 }}>
                              Connecting to Google…
                            </span>
                          </>
                        ) : (
                          <>
                            {/* Official Google "G" SVG */}
                            <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
                              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                              <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
                              <path d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" fill="#FBBC05"/>
                              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
                            </svg>
                            <span style={{ color: '#3c4043', fontSize: '14px', fontWeight: 600 }}>
                              Sign in with Google
                            </span>
                          </>
                        )}
                      </motion.button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="text-center mt-5 flex flex-col gap-1"
            >
              <p style={{ color: 'rgba(255,255,255,0.22)', fontSize: '12px' }}>
                © 2026 InnoScript Technologies · All rights reserved
              </p>
              <p style={{ color: 'rgba(0,210,255,0.3)', fontSize: '11px' }}>
                Secured �� Encrypted · Enterprise-Grade Portal
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};