import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { generateComponent, getStoredApiKey } from '../services/openaiService';
import { ApiKeyModal } from './ApiKeyModal';

/* ══════════════════ TYPES ══════════════════ */
type Phase = 'idle' | 'analyzing' | 'designing' | 'coding' | 'done';
interface Colors { primary: string; secondary: string; accent: string; light: string }
interface HistoryRecord { id: string; type: string; theme: string; scheme: string; framework: string; prompt: string; code: string; previewHtml: string; tokens: number; ms: number; at: Date }

/* ══════════════════ DATA ══════════════════ */
const COMP_TYPES = [
  { id: 'card',         label: 'Card',        icon: 'pi pi-id-card' },
  { id: 'form',         label: 'Form',         icon: 'pi pi-list' },
  { id: 'table',        label: 'Table',        icon: 'pi pi-table' },
  { id: 'modal',        label: 'Modal',        icon: 'pi pi-clone' },
  { id: 'widget',       label: 'Widget',       icon: 'pi pi-chart-bar' },
  { id: 'hero',         label: 'Hero',         icon: 'pi pi-star' },
  { id: 'navbar',       label: 'Navbar',       icon: 'pi pi-bars' },
  { id: 'button-group', label: 'Buttons',      icon: 'pi pi-th-large' },
  { id: 'badge',        label: 'Badges',       icon: 'pi pi-tag' },
];

const THEMES = [
  { id: 'dark-glass', label: 'Dark Glass',   icon: '◆' },
  { id: 'light-clean', label: 'Light Clean', icon: '○' },
  { id: 'neon-glow',  label: 'Neon Glow',    icon: '⚡' },
  { id: 'minimal',    label: 'Minimal',      icon: '—' },
  { id: 'gradient',   label: 'Gradient',     icon: '◈' },
];

const FRAMEWORKS = [
  { id: 'react', label: 'React / TSX', badge: 'TS' },
  { id: 'html',  label: 'HTML + CSS',  badge: 'HTML' },
  { id: 'vue',   label: 'Vue SFC',     badge: 'VUE' },
];

const COLOR_SCHEMES: Record<string, Colors> = {
  innoscript: { primary: '#FF6B35', secondary: '#FF3CAC', accent: '#784BA0', light: '#00D2FF' },
  ocean:      { primary: '#00D2FF', secondary: '#3A7BD5', accent: '#0099CC', light: '#00D464' },
  forest:     { primary: '#00D464', secondary: '#10B981', accent: '#059669', light: '#34D399' },
  sunset:     { primary: '#F59E0B', secondary: '#EF4444', accent: '#DC2626', light: '#FBBF24' },
  royal:      { primary: '#8B5CF6', secondary: '#A78BFA', accent: '#6D28D9', light: '#C4B5FD' },
};

const SCHEME_LABELS: Record<string, string> = {
  innoscript: 'InnoScript', ocean: 'Ocean', forest: 'Forest', sunset: 'Sunset', royal: 'Royal',
};

const QUICK_PROMPTS = [
  'User profile card', 'Login form with validation', 'Analytics dashboard widget',
  'Product pricing table', 'Notification modal', 'Landing hero section',
  'Top navigation bar', 'Action button group', 'Status badge set',
];

/* ══════════════════ PREVIEW HTML GENERATOR ══════════════════ */
function buildPreviewHtml(type: string, theme: string, c: Colors): string {
  const dark  = theme === 'dark-glass' || theme === 'neon-glow';
  const neon  = theme === 'neon-glow';
  const grad  = theme === 'gradient';
  const light = theme === 'light-clean' || theme === 'minimal';

  const bg        = dark ? (neon ? '#070010' : '#04080F') : grad ? `linear-gradient(135deg, ${c.accent}22, ${c.primary}11)` : light ? (theme === 'minimal' ? '#fafafa' : '#f0f4f8') : '#f0f4f8';
  const surface   = dark ? (neon ? `rgba(120,0,255,0.08)` : 'rgba(255,255,255,0.07)') : grad ? 'rgba(255,255,255,0.85)' : '#ffffff';
  const border    = dark ? (neon ? `${c.primary}60` : 'rgba(255,255,255,0.1)') : grad ? 'rgba(255,255,255,0.5)' : '#e2e8f0';
  const text      = dark ? '#ffffff' : '#1a202c';
  const textMuted = dark ? 'rgba(255,255,255,0.45)' : '#718096';
  const shadow    = dark ? '0 20px 60px rgba(0,0,0,0.6)' : '0 8px 40px rgba(0,0,0,0.12)';
  const blur      = dark && !neon ? 'backdrop-filter:blur(24px);' : '';
  const glowStyle = neon ? `box-shadow: 0 0 30px ${c.primary}40, 0 0 60px ${c.secondary}20;` : '';

  const baseCSS = `
    * { margin:0; padding:0; box-sizing:border-box; }
    body { min-height:100vh; display:flex; align-items:center; justify-content:center;
      background:${dark || neon ? bg : 'none'}; background-color:${!dark && !neon ? (theme === 'minimal' ? '#fafafa' : '#f0f4f8') : 'transparent'};
      ${grad ? `background: linear-gradient(135deg, ${c.accent}30, ${c.primary}18, ${c.light}12);` : ''}
      font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; padding:24px;
    }
  `;

  if (type === 'card') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
.card { width:300px; background:${surface}; border:1px solid ${border}; border-radius:20px; padding:24px; ${blur} box-shadow:${shadow}; ${glowStyle} }
.avatar { width:48px;height:48px;border-radius:13px;background:linear-gradient(135deg,${c.primary},${c.secondary});display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;color:#fff;margin-bottom:16px;box-shadow:0 6px 20px ${c.secondary}40; }
.title { color:${text}; font-size:17px; font-weight:700; margin-bottom:5px; }
.desc { color:${textMuted}; font-size:13px; line-height:1.6; margin-bottom:18px; }
.tags { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:20px; }
.tag { padding:3px 10px; border-radius:20px; background:${c.primary}18; border:1px solid ${c.primary}35; color:${c.primary}; font-size:11px; font-weight:600; }
.actions { display:flex; gap:8px; }
.btn-p { flex:1;padding:10px;border-radius:10px;border:none;cursor:pointer;background:linear-gradient(135deg,${c.primary},${c.secondary});color:#fff;font-size:13px;font-weight:600;box-shadow:0 4px 14px ${c.secondary}35; }
.btn-s { padding:10px 14px;border-radius:10px;cursor:pointer;background:${dark?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.04)'};border:1px solid ${border};color:${textMuted};font-size:13px; }
</style></head><body>
<div class="card">
  <div class="avatar">IS</div>
  <div class="title">Generated Component</div>
  <div class="desc">A beautiful component built with InnoScript UI Generator. Fully customizable and production-ready.</div>
  <div class="tags"><span class="tag">React</span><span class="tag">TypeScript</span><span class="tag">Tailwind</span></div>
  <div class="actions"><button class="btn-p">Get Started</button><button class="btn-s">Learn More</button></div>
</div>
</body></html>`;

  if (type === 'form') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
.card { width:340px; background:${surface}; border:1px solid ${border}; border-radius:20px; padding:28px; ${blur} box-shadow:${shadow}; ${glowStyle} }
.logo { width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,${c.primary},${c.secondary});display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;color:#fff;margin:0 auto 16px;box-shadow:0 6px 18px ${c.secondary}40; }
.title { color:${text}; font-size:18px; font-weight:700; text-align:center; margin-bottom:4px; }
.sub { color:${textMuted}; font-size:13px; text-align:center; margin-bottom:24px; }
.label { color:${dark?'rgba(255,255,255,0.6)':'#4a5568'}; font-size:12px; font-weight:600; display:block; margin-bottom:6px; }
.input { width:100%; padding:10px 13px; border-radius:10px; border:1px solid ${border}; background:${dark?'rgba(255,255,255,0.04)':'#f7fafc'}; color:${text}; font-size:13.5px; outline:none; margin-bottom:14px; }
.btn { width:100%; padding:11px; border-radius:10px; border:none; cursor:pointer; background:linear-gradient(135deg,${c.primary},${c.secondary}); color:#fff; font-size:14px; font-weight:600; box-shadow:0 6px 18px ${c.secondary}35; margin-top:4px; }
.footer { text-align:center; margin-top:14px; color:${textMuted}; font-size:12px; }
.link { color:${c.primary}; font-weight:600; cursor:pointer; }
</style></head><body>
<div class="card">
  <div class="logo">IS</div>
  <div class="title">Welcome back</div>
  <div class="sub">Sign in to your account</div>
  <label class="label">Email address</label>
  <input class="input" type="email" placeholder="you@company.com" />
  <label class="label">Password</label>
  <input class="input" type="password" placeholder="••••••••" />
  <button class="btn">Sign In</button>
  <div class="footer">No account? <span class="link">Create one</span></div>
</div>
</body></html>`;

  if (type === 'table') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
body { align-items:flex-start; padding-top:30px; }
.wrap { width:560px; background:${surface}; border:1px solid ${border}; border-radius:16px; overflow:hidden; ${blur} box-shadow:${shadow}; ${glowStyle} }
.thead { display:flex; padding:10px 16px; background:${dark?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.03)'}; border-bottom:1px solid ${border}; }
.th { flex:1; color:${textMuted}; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.06em; }
.tr { display:flex; align-items:center; padding:11px 16px; border-bottom:1px solid ${dark?'rgba(255,255,255,0.05)':'#f7fafc'}; transition:background .15s; }
.tr:last-child { border-bottom:none; }
.tr:hover { background:${dark?'rgba(255,255,255,0.03)':'rgba(0,0,0,0.01)'}; }
.td { flex:1; color:${text}; font-size:13px; }
.dot { width:7px;height:7px;border-radius:50%;display:inline-block;margin-right:6px; }
.badge { padding:2px 9px; border-radius:20px; font-size:11px; font-weight:600; }
.active { background:${c.primary}18; color:${c.primary}; }
.pending { background:${c.light}18; color:${c.light}; }
.header { display:flex; justify-content:space-between; align-items:center; padding:14px 16px; border-bottom:1px solid ${border}; }
.h-title { color:${text}; font-size:14px; font-weight:700; }
.h-btn { padding:5px 12px; border-radius:8px; border:1px solid ${c.primary}35; background:${c.primary}12; color:${c.primary}; font-size:12px; cursor:pointer; font-weight:600; }
</style></head><body>
<div class="wrap">
  <div class="header"><span class="h-title">Users</span><button class="h-btn">+ Add user</button></div>
  <div class="thead"><div class="th">Name</div><div class="th">Email</div><div class="th">Status</div></div>
  <div class="tr"><div class="td">Alex Morgan</div><div class="td" style="color:${textMuted}">alex@company.io</div><div class="td"><span class="badge active">Active</span></div></div>
  <div class="tr"><div class="td">Sam Rivera</div><div class="td" style="color:${textMuted}">sam@company.io</div><div class="td"><span class="badge pending">Pending</span></div></div>
  <div class="tr"><div class="td">Jordan Lee</div><div class="td" style="color:${textMuted}">jordan@company.io</div><div class="td"><span class="badge active">Active</span></div></div>
  <div class="tr"><div class="td">Casey Kim</div><div class="td" style="color:${textMuted}">casey@company.io</div><div class="td"><span class="badge pending">Pending</span></div></div>
</div>
</body></html>`;

  if (type === 'widget') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
body { align-items:center; justify-content:center; gap:14px; flex-wrap:wrap; }
.widget { width:200px; background:${surface}; border:1px solid ${border}; border-radius:16px; padding:18px; ${blur} box-shadow:${shadow}; }
.w-label { color:${textMuted}; font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:.07em; margin-bottom:10px; }
.w-val { color:${text}; font-size:28px; font-weight:800; letter-spacing:-.03em; }
.w-trend { display:flex; align-items:center; gap:4px; margin-top:6px; font-size:12px; font-weight:600; }
.up { color:#00D464; } .down { color:#EF4444; }
.bar-wrap { display:flex; align-items:flex-end; gap:3px; height:32px; margin-top:12px; }
.bar { flex:1; border-radius:3px 3px 0 0; background:linear-gradient(180deg,${c.primary},${c.secondary}); opacity:.7; }
</style></head><body>
<div class="widget">
  <div class="w-label">Revenue</div>
  <div class="w-val">$48.2k</div>
  <div class="w-trend up">▲ 12.4% vs last month</div>
  <div class="bar-wrap">
    <div class="bar" style="height:40%"></div><div class="bar" style="height:60%"></div>
    <div class="bar" style="height:45%"></div><div class="bar" style="height:80%"></div>
    <div class="bar" style="height:65%"></div><div class="bar" style="height:90%"></div>
    <div class="bar" style="height:70%"></div><div class="bar" style="height:100%;opacity:1"></div>
  </div>
</div>
<div class="widget">
  <div class="w-label">Active Users</div>
  <div class="w-val">3,841</div>
  <div class="w-trend up">▲ 5.2% this week</div>
  <div class="bar-wrap">
    <div class="bar" style="height:55%;background:linear-gradient(180deg,${c.light},${c.accent})"></div>
    <div class="bar" style="height:70%;background:linear-gradient(180deg,${c.light},${c.accent})"></div>
    <div class="bar" style="height:50%;background:linear-gradient(180deg,${c.light},${c.accent})"></div>
    <div class="bar" style="height:85%;background:linear-gradient(180deg,${c.light},${c.accent})"></div>
    <div class="bar" style="height:65%;background:linear-gradient(180deg,${c.light},${c.accent})"></div>
    <div class="bar" style="height:75%;background:linear-gradient(180deg,${c.light},${c.accent})"></div>
    <div class="bar" style="height:60%;background:linear-gradient(180deg,${c.light},${c.accent})"></div>
    <div class="bar" style="height:100%;background:linear-gradient(180deg,${c.light},${c.accent});opacity:1"></div>
  </div>
</div>
<div class="widget">
  <div class="w-label">Uptime</div>
  <div class="w-val">99.9%</div>
  <div class="w-trend up">▲ Stable · 30 days</div>
  <div style="margin-top:12px;height:32px;background:linear-gradient(90deg,${c.primary}22,${c.secondary}33);border-radius:6px;overflow:hidden;position:relative;">
    <div style="position:absolute;inset:0;background:linear-gradient(90deg,${c.primary}60,${c.secondary}80);width:99.9%;border-radius:6px;"></div>
  </div>
</div>
</body></html>`;

  if (type === 'hero') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
body { padding:0; ${dark?'':'background:#fff;'} ${grad?`background:linear-gradient(135deg,${c.accent}22,${c.primary}14,${c.light}10);`:''} }
.hero { width:100%; min-height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:48px 24px; text-align:center; position:relative; overflow:hidden; }
.badge { display:inline-flex; align-items:center; gap:6px; padding:5px 14px; border-radius:20px; background:${c.primary}18; border:1px solid ${c.primary}35; color:${c.primary}; font-size:12px; font-weight:700; margin-bottom:20px; }
h1 { color:${text}; font-size:clamp(28px,5vw,48px); font-weight:900; line-height:1.1; letter-spacing:-.03em; margin-bottom:16px; max-width:580px; }
.grad-text { background:linear-gradient(135deg,${c.primary},${c.secondary}); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
p { color:${textMuted}; font-size:15px; line-height:1.7; max-width:440px; margin-bottom:32px; }
.btns { display:flex; gap:12px; flex-wrap:wrap; justify-content:center; }
.btn-p { padding:13px 28px; border-radius:12px; border:none; cursor:pointer; background:linear-gradient(135deg,${c.primary},${c.secondary}); color:#fff; font-size:14px; font-weight:700; box-shadow:0 8px 28px ${c.secondary}40; }
.btn-s { padding:13px 28px; border-radius:12px; cursor:pointer; background:${dark?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.05)'}; border:1px solid ${border}; color:${text}; font-size:14px; font-weight:600; }
.glow1 { position:absolute; top:-20%; left:-10%; width:50%; height:60%; background:radial-gradient(ellipse,${c.primary}18 0%,transparent 70%); filter:blur(60px); pointer-events:none; }
.glow2 { position:absolute; bottom:-20%; right:-10%; width:50%; height:60%; background:radial-gradient(ellipse,${c.secondary}15 0%,transparent 70%); filter:blur(60px); pointer-events:none; }
</style></head><body>
<section class="hero">
  <div class="glow1"></div><div class="glow2"></div>
  <div class="badge">✦ Powered by InnoScript AI</div>
  <h1>Build <span class="grad-text">Stunning UIs</span> in Minutes</h1>
  <p>Generate production-ready components with AI. Customize themes, export clean code, and ship faster than ever.</p>
  <div class="btns">
    <button class="btn-p">Start Building Free</button>
    <button class="btn-s">See Examples →</button>
  </div>
</section>
</body></html>`;

  if (type === 'modal') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
.overlay { width:100%; min-height:100vh; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,${dark?'0.7':'0.35'}); padding:24px; }
.modal { width:360px; background:${surface}; border:1px solid ${border}; border-radius:20px; overflow:hidden; ${blur} box-shadow:${shadow}; ${glowStyle} }
.m-header { display:flex; align-items:center; justify-content:space-between; padding:18px 20px; border-bottom:1px solid ${border}; }
.m-title { color:${text}; font-size:15px; font-weight:700; }
.m-close { width:26px;height:26px;border-radius:8px;border:none;cursor:pointer;background:${dark?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.05)'};color:${textMuted};font-size:14px;display:flex;align-items:center;justify-content:center; }
.m-body { padding:20px; color:${textMuted}; font-size:13.5px; line-height:1.7; }
.m-badge { display:inline-flex; align-items:center; gap:6px; padding:8px 14px; border-radius:10px; background:${c.primary}15; border:1px solid ${c.primary}30; margin-bottom:14px; }
.m-badge-text { color:${c.primary}; font-size:12px; font-weight:600; }
.m-footer { padding:14px 20px; border-top:1px solid ${border}; display:flex; gap:8px; justify-content:flex-end; }
.btn-p { padding:9px 18px; border-radius:9px; border:none; cursor:pointer; background:linear-gradient(135deg,${c.primary},${c.secondary}); color:#fff; font-size:13px; font-weight:600; }
.btn-s { padding:9px 18px; border-radius:9px; cursor:pointer; background:transparent; border:1px solid ${border}; color:${textMuted}; font-size:13px; }
</style></head><body>
<div class="overlay">
<div class="modal">
  <div class="m-header"><span class="m-title">Confirm Action</span><button class="m-close">✕</button></div>
  <div class="m-body">
    <div class="m-badge"><span style="font-size:14px">⚠️</span><span class="m-badge-text">This action cannot be undone</span></div>
    Are you sure you want to proceed? This will permanently modify your data and cannot be reversed.
  </div>
  <div class="m-footer">
    <button class="btn-s">Cancel</button>
    <button class="btn-p">Confirm</button>
  </div>
</div>
</div>
</body></html>`;

  if (type === 'navbar') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
body { align-items:flex-start; padding:0; }
.nav { width:100%; padding:0 24px; height:60px; display:flex; align-items:center; justify-content:space-between; background:${surface}; border-bottom:1px solid ${border}; ${blur} box-shadow:0 2px 20px rgba(0,0,0,${dark?'.4':'.06'}); }
.logo { display:flex; align-items:center; gap:9px; }
.logo-icon { width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,${c.primary},${c.secondary});display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff; }
.logo-text { color:${text}; font-size:14px; font-weight:800; }
.links { display:flex; align-items:center; gap:4px; }
.link { padding:6px 12px; border-radius:8px; color:${textMuted}; font-size:13px; cursor:pointer; transition:.15s; }
.link.active { background:${c.primary}15; color:${c.primary}; font-weight:600; }
.actions { display:flex; align-items:center; gap:8px; }
.btn-ghost { padding:6px 14px; border-radius:8px; border:none; cursor:pointer; background:transparent; color:${textMuted}; font-size:13px; }
.btn-p { padding:7px 16px; border-radius:9px; border:none; cursor:pointer; background:linear-gradient(135deg,${c.primary},${c.secondary}); color:#fff; font-size:13px; font-weight:600; box-shadow:0 3px 10px ${c.secondary}35; }
.content { padding:40px 24px; text-align:center; color:${textMuted}; font-size:14px; width:100%; }
</style></head><body>
<nav class="nav">
  <div class="logo"><div class="logo-icon">IS</div><span class="logo-text">InnoScript</span></div>
  <div class="links">
    <span class="link active">Home</span>
    <span class="link">Products</span>
    <span class="link">Docs</span>
    <span class="link">Pricing</span>
  </div>
  <div class="actions">
    <button class="btn-ghost">Sign in</button>
    <button class="btn-p">Get Started</button>
  </div>
</nav>
<div class="content">← Page content renders below the navbar</div>
</body></html>`;

  if (type === 'button-group') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
body { flex-direction:column; gap:20px; }
.row { display:flex; gap:10px; flex-wrap:wrap; align-items:center; justify-content:center; }
.label { color:${textMuted}; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.08em; }
.btn { padding:9px 20px; border-radius:10px; cursor:pointer; font-size:13.5px; font-weight:600; border:none; transition:.15s; }
.primary { background:linear-gradient(135deg,${c.primary},${c.secondary}); color:#fff; box-shadow:0 4px 14px ${c.secondary}35; }
.secondary { background:${dark?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.05)'}; border:1px solid ${border}; color:${text}; }
.outline { background:transparent; border:1.5px solid ${c.primary}; color:${c.primary}; }
.ghost { background:transparent; border:none; color:${textMuted}; }
.danger { background:linear-gradient(135deg,#EF4444,#DC2626); color:#fff; box-shadow:0 4px 14px rgba(239,68,68,0.35); }
.sm { padding:6px 14px; font-size:12px; }
.lg { padding:12px 26px; font-size:15px; }
.icon-btn { width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px; }
</style></head><body>
<span class="label">Variants</span>
<div class="row">
  <button class="btn primary">Primary</button>
  <button class="btn secondary">Secondary</button>
  <button class="btn outline">Outline</button>
  <button class="btn ghost">Ghost</button>
  <button class="btn danger">Danger</button>
</div>
<span class="label">Sizes</span>
<div class="row">
  <button class="btn primary sm">Small</button>
  <button class="btn primary">Default</button>
  <button class="btn primary lg">Large</button>
</div>
</body></html>`;

  if (type === 'badge') return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCSS}
body { flex-direction:column; gap:20px; }
.row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:center; }
.label { color:${textMuted}; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.08em; }
.badge { padding:3px 10px; border-radius:20px; font-size:12px; font-weight:700; }
.dot-badge { display:flex; align-items:center; gap:5px; padding:4px 10px; border-radius:20px; font-size:12px; font-weight:600; }
.dot { width:6px;height:6px;border-radius:50%; }
.p { background:${c.primary}18; border:1px solid ${c.primary}35; color:${c.primary}; }
.s { background:${c.secondary}18; border:1px solid ${c.secondary}35; color:${c.secondary}; }
.g { background:#00D46418; border:1px solid #00D46435; color:#00D464; }
.y { background:#F59E0B18; border:1px solid #F59E0B35; color:#F59E0B; }
.r { background:#EF444418; border:1px solid #EF444435; color:#EF4444; }
.n { background:${dark?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.05)'}; border:1px solid ${border}; color:${textMuted}; }
.pill { border-radius:4px; }
</style></head><body>
<span class="label">Status badges</span>
<div class="row">
  <span class="dot-badge p"><span class="dot" style="background:${c.primary}"></span>Active</span>
  <span class="dot-badge y"><span class="dot" style="background:#F59E0B"></span>Pending</span>
  <span class="dot-badge r"><span class="dot" style="background:#EF4444"></span>Failed</span>
  <span class="dot-badge n"><span class="dot" style="background:#9ca3af"></span>Archived</span>
</div>
<span class="label">Tags</span>
<div class="row">
  <span class="badge p">React</span><span class="badge s">TypeScript</span>
  <span class="badge g">Open Source</span><span class="badge y">Beta</span>
  <span class="badge r">Deprecated</span><span class="badge n">v2.0.0</span>
</div>
<span class="label">Pill labels</span>
<div class="row">
  <span class="badge pill p">NEW</span><span class="badge pill s">HOT</span>
  <span class="badge pill g">LIVE</span><span class="badge pill r">SOON</span>
</div>
</body></html>`;

  // Generic fallback
  return buildPreviewHtml('card', theme, c);
}

/* ══════════════════ CODE TEMPLATE GENERATOR ══════════════════ */
function getCodeTemplate(type: string, theme: string, framework: string, prompt: string, c: Colors): string {
  const name = (prompt.split(' ').filter(Boolean).slice(0, 3).map(w => w[0].toUpperCase() + w.slice(1)).join('')) || `${type[0].toUpperCase()}${type.slice(1)}`;
  const dark = theme === 'dark-glass' || theme === 'neon-glow';

  if (framework === 'react') {
    if (type === 'card') return `import React, { useState } from 'react';

interface ${name}Props {
  title: string;
  description: string;
  tags?: string[];
  avatarInitials?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
}

/**
 * ${name} — Glassmorphism card component.
 * Theme: ${theme} · Scheme: ${c.primary}
 * @generated InnoScript UI Generator
 */
export const ${name}: React.FC<${name}Props> = ({
  title,
  description,
  tags = [],
  avatarInitials = 'IS',
  onPrimary,
  onSecondary,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: '300px',
        background: '${dark ? "rgba(255,255,255,0.07)" : "#ffffff"}',
        border: '1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e2e8f0"}',
        borderRadius: '20px',
        padding: '24px',
        backdropFilter: '${dark ? "blur(24px)" : "none"}',
        boxShadow: isHovered
          ? '0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px ${c.primary}20'
          : '0 16px 48px rgba(0,0,0,0.3)',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        transform: isHovered ? 'translateY(-4px)' : 'none',
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: '48px', height: '48px', borderRadius: '13px',
          background: 'linear-gradient(135deg, ${c.primary}, ${c.secondary})',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px', fontWeight: 800, color: '#fff',
          boxShadow: '0 6px 20px ${c.secondary}40',
          marginBottom: '16px',
        }}
      >
        {avatarInitials}
      </div>

      {/* Content */}
      <h3 style={{ color: '${dark ? "#fff" : "#1a202c"}', fontSize: '17px', fontWeight: 700, marginBottom: '6px' }}>
        {title}
      </h3>
      <p style={{ color: '${dark ? "rgba(255,255,255,0.5)" : "#718096"}', fontSize: '13px', lineHeight: 1.6, marginBottom: '18px' }}>
        {description}
      </p>

      {/* Tags */}
      {tags.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {tags.map(tag => (
            <span
              key={tag}
              style={{
                padding: '3px 10px', borderRadius: '20px',
                background: '${c.primary}18', border: '1px solid ${c.primary}35',
                color: '${c.primary}', fontSize: '11px', fontWeight: 600,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={onPrimary}
          style={{
            flex: 1, padding: '10px', borderRadius: '10px', border: 'none',
            background: 'linear-gradient(135deg, ${c.primary}, ${c.secondary})',
            color: '#fff', fontSize: '13px', fontWeight: 600,
            cursor: 'pointer', boxShadow: '0 4px 14px ${c.secondary}35',
          }}
        >
          Get Started
        </button>
        <button
          onClick={onSecondary}
          style={{
            padding: '10px 14px', borderRadius: '10px', cursor: 'pointer',
            background: '${dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"}',
            border: '1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e2e8f0"}',
            color: '${dark ? "rgba(255,255,255,0.55)" : "#718096"}', fontSize: '13px',
          }}
        >
          Learn More
        </button>
      </div>
    </div>
  );
};

export default ${name};`;

    if (type === 'form') return `import React, { useState } from 'react';

interface FormValues { email: string; password: string }
interface FormErrors { email?: string; password?: string }

/**
 * ${name}Form — Authenticated sign-in form.
 * Theme: ${theme}
 * @generated InnoScript UI Generator
 */
export const ${name}Form: React.FC<{ onSubmit?: (v: FormValues) => Promise<void> }> = ({ onSubmit }) => {
  const [values, setValues] = useState<FormValues>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!values.email.includes('@')) e.email = 'Enter a valid email';
    if (values.password.length < 8)  e.password = 'At least 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try { await onSubmit?.(values); }
    finally { setLoading(false); }
  };

  const inputStyle = (hasError?: string) => ({
    width: '100%', padding: '10px 13px', borderRadius: '10px',
    border: \`1px solid \${hasError ? '#EF4444' : '${dark ? "rgba(255,255,255,0.12)" : "#e2e8f0"}'}\`,
    background: '${dark ? "rgba(255,255,255,0.04)" : "#f7fafc"}',
    color: '${dark ? "#fff" : "#1a202c"}',
    fontSize: '13.5px', outline: 'none',
  });

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        width: '340px', background: '${dark ? "rgba(255,255,255,0.07)" : "#ffffff"}',
        border: '1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e2e8f0"}',
        borderRadius: '20px', padding: '28px',
        backdropFilter: '${dark ? "blur(24px)" : "none"}',
      }}
    >
      <h2 style={{ color: '${dark ? "#fff" : "#1a202c"}', fontSize: '18px', fontWeight: 700, textAlign: 'center', marginBottom: '4px' }}>
        Welcome back
      </h2>
      <p style={{ color: '${dark ? "rgba(255,255,255,0.45)" : "#718096"}', fontSize: '13px', textAlign: 'center', marginBottom: '24px' }}>
        Sign in to your account
      </p>

      <label style={{ color: '${dark ? "rgba(255,255,255,0.6)" : "#4a5568"}', fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
        Email address
      </label>
      <input
        type="email"
        value={values.email}
        onChange={e => setValues(v => ({ ...v, email: e.target.value }))}
        placeholder="you@company.com"
        style={{ ...inputStyle(errors.email), marginBottom: errors.email ? '4px' : '14px' }}
      />
      {errors.email && <p style={{ color: '#EF4444', fontSize: '11.5px', marginBottom: '10px' }}>{errors.email}</p>}

      <label style={{ color: '${dark ? "rgba(255,255,255,0.6)" : "#4a5568"}', fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
        Password
      </label>
      <input
        type="password"
        value={values.password}
        onChange={e => setValues(v => ({ ...v, password: e.target.value }))}
        placeholder="••••••••"
        style={{ ...inputStyle(errors.password), marginBottom: errors.password ? '4px' : '20px' }}
      />
      {errors.password && <p style={{ color: '#EF4444', fontSize: '11.5px', marginBottom: '10px' }}>{errors.password}</p>}

      <button
        type="submit"
        disabled={loading}
        style={{
          width: '100%', padding: '11px', borderRadius: '10px', border: 'none',
          background: loading ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, ${c.primary}, ${c.secondary})',
          color: loading ? 'rgba(255,255,255,0.4)' : '#fff', fontSize: '14px', fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          boxShadow: loading ? 'none' : '0 6px 18px ${c.secondary}35',
        }}
      >
        {loading ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  );
};`;

    // Generic fallback — widget
    return `import React from 'react';

interface ${name}Props {
  label?: string;
  value?: string | number;
  trend?: { value: number; positive: boolean };
  data?: number[];
  color?: string;
}

/**
 * ${name} — Dashboard metric widget.
 * Theme: ${theme}
 * @generated InnoScript UI Generator
 */
export const ${name}: React.FC<${name}Props> = ({
  label = 'Metric',
  value = '—',
  trend,
  data = [40, 60, 45, 80, 65, 90, 70, 100],
  color = '${c.primary}',
}) => {
  const max = Math.max(...data);

  return (
    <div
      style={{
        width: '200px',
        background: '${dark ? "rgba(255,255,255,0.07)" : "#ffffff"}',
        border: '1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e2e8f0"}',
        borderRadius: '16px', padding: '18px',
        backdropFilter: '${dark ? "blur(24px)" : "none"}',
      }}
    >
      <p style={{ color: '${dark ? "rgba(255,255,255,0.4)" : "#718096"}', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: '10px' }}>
        {label}
      </p>
      <div style={{ color: '${dark ? "#fff" : "#1a202c"}', fontSize: '28px', fontWeight: 800, letterSpacing: '-.03em' }}>
        {value}
      </div>
      {trend && (
        <p style={{ color: trend.positive ? '#00D464' : '#EF4444', fontSize: '12px', fontWeight: 600, marginTop: '6px' }}>
          {trend.positive ? '▲' : '▼'} {Math.abs(trend.value)}%
        </p>
      )}
      {/* Mini bar chart */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '32px', marginTop: '12px' }}>
        {data.map((v, i) => (
          <div
            key={i}
            style={{
              flex: 1, borderRadius: '3px 3px 0 0',
              height: \`\${(v / max) * 100}%\`,
              background: \`linear-gradient(180deg, ${c.primary}, ${c.secondary})\`,
              opacity: i === data.length - 1 ? 1 : 0.6,
            }}
          />
        ))}
      </div>
    </div>
  );
};`;
  }

  // HTML fallback
  return `<!-- ${name} — ${type} component | Theme: ${theme} | @generated InnoScript UI Generator -->
<style>
  .is-component {
    --color-primary:   ${c.primary};
    --color-secondary: ${c.secondary};
    --color-accent:    ${c.accent};
    --color-light:     ${c.light};
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }
</style>

<div class="is-component">
  <!-- TODO: implement ${type} markup here -->
  <!-- Prompt: "${prompt}" -->
</div>`;
}

/* ══════════════════ MAIN COMPONENT ══════════════════ */
export const UIGeneratorPage: React.FC = () => {
  const [compType,    setCompType]    = useState('card');
  const [theme,       setTheme]       = useState('dark-glass');
  const [scheme,      setScheme]      = useState('innoscript');
  const [framework,   setFramework]   = useState('react');
  const [prompt,      setPrompt]      = useState('');
  const [opts,        setOpts]        = useState({ animations: true, typescript: true, responsive: true });
  const [phase,       setPhase]       = useState<Phase>('idle');
  const [genCode,     setGenCode]     = useState('');
  const [displayed,   setDisplayed]   = useState('');
  const [previewHtml, setPreviewHtml] = useState('');
  const [activeTab,   setActiveTab]   = useState<'preview' | 'code'>('preview');
  const [copied,      setCopied]      = useState(false);
  const [history,     setHistory]     = useState<HistoryRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [stats,         setStats]         = useState({ tokens: 0, ms: 0 });
  const [promptFocused, setPromptFocused] = useState(false);
  const [apiError,      setApiError]      = useState('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeySet,     setApiKeySet]     = useState(() => !!getStoredApiKey());
  const startRef    = useRef(0);
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const genCodeRef  = useRef('');
  const prevHtmlRef = useRef('');
  const abortRef    = useRef<AbortController | null>(null);

  useEffect(() => () => { abortRef.current?.abort(); }, []);

  const colors = COLOR_SCHEMES[scheme];

  // Typewriter
  useEffect(() => {
    if (phase !== 'coding' || !genCode) return;
    let idx = 0;
    timerRef.current = setInterval(() => {
      idx += 70;
      if (idx >= genCode.length) {
        setDisplayed(genCode);
        setPhase('done');
        setStats({ tokens: Math.floor(genCode.length / 4), ms: Date.now() - startRef.current });
        setHistory(h => [{
          id: Date.now().toString(), type: compType, theme, scheme, framework, prompt,
          code: genCode, previewHtml,
          tokens: Math.floor(genCode.length / 4), ms: Date.now() - startRef.current, at: new Date(),
        }, ...h.slice(0, 19)]);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        setDisplayed(genCode.slice(0, idx));
      }
    }, 22);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase, genCode]);

  const handleGenerate = useCallback(async () => {
    if (phase === 'analyzing' || phase === 'designing' || phase === 'coding') return;

    /* ── Require API key ── */
    if (!getStoredApiKey()) {
      setShowApiKeyModal(true);
      return;
    }

    /* ── Reset state ── */
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    genCodeRef.current  = '';
    prevHtmlRef.current = '';
    setDisplayed('');
    setGenCode('');
    setPreviewHtml('');
    setApiError('');
    startRef.current = Date.now();

    await generateComponent(
      { compType, theme, framework, prompt, colors, opts, scheme },
      {
        onPhase: (p) => setPhase(p),

        onPreview: (html) => {
          prevHtmlRef.current = html;
          setPreviewHtml(html);
          setActiveTab('preview');
        },

        onCodeChunk: (chunk) => {
          genCodeRef.current += chunk;
          setDisplayed(genCodeRef.current);
        },

        onDone: (tokenStats) => {
          const finalCode = genCodeRef.current;
          setGenCode(finalCode);
          setPhase('done');
          setStats(tokenStats);
          setHistory(h => [{
            id: Date.now().toString(),
            type: compType, theme, scheme, framework, prompt,
            code: finalCode, previewHtml: prevHtmlRef.current,
            tokens: tokenStats.tokens, ms: tokenStats.ms, at: new Date(),
          }, ...h.slice(0, 19)]);
        },

        onError: (msg) => {
          if (msg === 'no_key') {
            setShowApiKeyModal(true);
          } else if (msg === 'invalid_key') {
            setApiError('Invalid API key — click the key icon to update it.');
            setShowApiKeyModal(true);
          } else {
            setApiError(msg);
          }
          setPhase('idle');
        },
      },
      abortRef.current.signal
    );
  }, [phase, compType, theme, framework, prompt, colors, opts, scheme]);

  const handleCopy = () => {
    const code = genCode || displayed;
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      try { document.execCommand('copy'); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* silent */ }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(fallback);
    } else { fallback(); }
  };

  const handleDownload = () => {
    const code = genCode || displayed;
    const ext = framework === 'react' ? 'tsx' : framework === 'vue' ? 'vue' : 'html';
    const blob = new Blob([code], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `component.${ext}`; a.click();
  };

  const isRunning = phase === 'analyzing' || phase === 'designing' || phase === 'coding';
  const hasOutput = previewHtml.length > 0 || displayed.length > 0;

  const phaseInfo: Record<Phase, { label: string; color: string }> = {
    idle:      { label: 'Ready',                    color: 'rgba(255,255,255,0.3)' },
    analyzing: { label: 'Sending to GPT-4o…',       color: '#F59E0B' },
    designing: { label: 'AI designing preview…',    color: '#FF6B35' },
    coding:    { label: 'Streaming code…',          color: '#FF3CAC' },
    done:      { label: 'AI generation complete',   color: '#00D464' },
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Header ── */}
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #00D2FF, #784BA0)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 18px rgba(0,210,255,0.35)' }}>
            <i className="pi pi-palette" style={{ fontSize: '16px', color: '#fff' }} />
          </div>
          <div>
            <div style={{ color: '#fff', fontSize: '15px', fontWeight: 700, letterSpacing: '-0.02em' }}>UI Generator</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>AI-powered component designer</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '3px 10px', background: 'rgba(0,210,255,0.1)', border: '1px solid rgba(0,210,255,0.25)', borderRadius: '20px' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00D2FF', boxShadow: '0 0 6px #00D2FF' }} className="animate-pulse" />
            <span style={{ color: 'rgba(0,210,255,0.9)', fontSize: '10.5px', fontWeight: 600 }}>GPT-4o</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {history.length > 0 && <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11.5px' }}>{history.length} generated</span>}
          {/* API Key button */}
          <button
            onClick={() => setShowApiKeyModal(true)}
            title={apiKeySet ? 'OpenAI API key configured' : 'Configure OpenAI API key'}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 13px', background: apiKeySet ? 'rgba(0,212,100,0.1)' : 'rgba(239,68,68,0.1)', border: apiKeySet ? '1px solid rgba(0,212,100,0.3)' : '1px solid rgba(239,68,68,0.35)', borderRadius: '9px', cursor: 'pointer', color: apiKeySet ? '#00D464' : '#EF4444', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s' }}
          >
            <i className="pi pi-key" style={{ fontSize: '11px' }} />
            {apiKeySet ? 'API Key ✓' : 'Set API Key'}
          </button>
          <button
            onClick={() => setShowHistory(v => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px', background: showHistory ? 'rgba(0,210,255,0.15)' : 'rgba(255,255,255,0.04)', border: showHistory ? '1px solid rgba(0,210,255,0.35)' : '1px solid rgba(255,255,255,0.08)', borderRadius: '9px', cursor: 'pointer', color: showHistory ? '#00D2FF' : 'rgba(255,255,255,0.5)', fontSize: '12.5px', fontWeight: 600, transition: 'all 0.2s' }}
          >
            <i className="pi pi-history" style={{ fontSize: '12px' }} />
            History
            {history.length > 0 && <span style={{ background: 'linear-gradient(135deg,#00D2FF,#784BA0)', borderRadius: '10px', padding: '1px 6px', fontSize: '9px', fontWeight: 800, color: '#fff' }}>{history.length}</span>}
          </button>
        </div>
      </div>

      {/* ── Quick prompts ── */}
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 24px', borderBottom: '1px solid rgba(255,255,255,0.04)', overflowX: 'auto', scrollbarWidth: 'none' }}>
        <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', flexShrink: 0 }}>Quick</span>
        {QUICK_PROMPTS.map(qp => (
          <button key={qp} onClick={() => setPrompt(qp)}
            style={{ flexShrink: 0, padding: '3px 11px', background: prompt === qp ? 'rgba(0,210,255,0.12)' : 'rgba(255,255,255,0.04)', border: prompt === qp ? '1px solid rgba(0,210,255,0.3)' : '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', cursor: 'pointer', color: prompt === qp ? '#00D2FF' : 'rgba(255,255,255,0.45)', fontSize: '11.5px', fontWeight: 500, transition: 'all 0.15s', whiteSpace: 'nowrap' }}
          >{qp}</button>
        ))}
      </div>

      {/* ── Body ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ─── LEFT CONFIG ─── */}
        <div style={{ width: '340px', flexShrink: 0, overflowY: 'auto', scrollbarWidth: 'none', padding: '18px 18px 24px', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: 0 }}>

          {/* Component type */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', display: 'block', marginBottom: '8px' }}>Component Type</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px' }}>
              {COMP_TYPES.map(ct => (
                <button key={ct.id} onClick={() => setCompType(ct.id)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', padding: '10px 6px', borderRadius: '10px', border: compType === ct.id ? '1px solid rgba(0,210,255,0.4)' : '1px solid rgba(255,255,255,0.07)', background: compType === ct.id ? 'rgba(0,210,255,0.1)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.15s' }}
                >
                  <i className={ct.icon} style={{ fontSize: '15px', color: compType === ct.id ? '#00D2FF' : 'rgba(255,255,255,0.3)' }} />
                  <span style={{ color: compType === ct.id ? '#fff' : 'rgba(255,255,255,0.45)', fontSize: '10.5px', fontWeight: compType === ct.id ? 600 : 400 }}>{ct.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', display: 'block', marginBottom: '8px' }}>Theme Style</label>
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {THEMES.map(t => (
                <button key={t.id} onClick={() => setTheme(t.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 11px', borderRadius: '8px', border: theme === t.id ? '1px solid rgba(120,75,160,0.5)' : '1px solid rgba(255,255,255,0.07)', background: theme === t.id ? 'rgba(120,75,160,0.15)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.15s' }}
                >
                  <span style={{ fontSize: '11px' }}>{t.icon}</span>
                  <span style={{ color: theme === t.id ? '#c792ea' : 'rgba(255,255,255,0.45)', fontSize: '11.5px', fontWeight: theme === t.id ? 600 : 400 }}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Color scheme */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', display: 'block', marginBottom: '8px' }}>Color Scheme</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {Object.entries(COLOR_SCHEMES).map(([id, c]) => (
                <button key={id} onClick={() => setScheme(id)} title={SCHEME_LABELS[id]}
                  style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '5px 10px', borderRadius: '8px', border: scheme === id ? `1px solid ${c.primary}50` : '1px solid rgba(255,255,255,0.07)', background: scheme === id ? `${c.primary}12` : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.15s' }}
                >
                  <div style={{ display: 'flex', gap: '3px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: c.primary }} />
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: c.secondary }} />
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: c.accent }} />
                  </div>
                  <span style={{ color: scheme === id ? '#fff' : 'rgba(255,255,255,0.45)', fontSize: '11.5px', fontWeight: scheme === id ? 600 : 400 }}>{SCHEME_LABELS[id]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Framework */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', display: 'block', marginBottom: '8px' }}>Framework</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {FRAMEWORKS.map(f => (
                <button key={f.id} onClick={() => setFramework(f.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', border: framework === f.id ? '1px solid rgba(255,107,53,0.4)' : '1px solid rgba(255,255,255,0.07)', background: framework === f.id ? 'rgba(255,107,53,0.1)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.15s' }}
                >
                  <span style={{ padding: '1px 5px', borderRadius: '4px', background: framework === f.id ? '#FF6B35' : 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '8.5px', fontWeight: 900, fontFamily: 'monospace' }}>{f.badge}</span>
                  <span style={{ color: framework === f.id ? '#FF6B35' : 'rgba(255,255,255,0.45)', fontSize: '11.5px', fontWeight: framework === f.id ? 600 : 400 }}>{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
              <label style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em' }}>Describe your component</label>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>{prompt.length}/300</span>
            </div>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value.slice(0, 300))}
              onFocus={() => setPromptFocused(true)}
              onBlur={() => setPromptFocused(false)}
              onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); handleGenerate(); } }}
              placeholder={'✦  Describe your component idea…\n\ne.g. "A profile card with avatar, role badge, stats, and action buttons"'}
              rows={5}
              style={{
                width: '100%',
                background: promptFocused
                  ? 'linear-gradient(145deg, rgba(120,75,160,0.12), rgba(0,210,255,0.06))'
                  : 'linear-gradient(145deg, rgba(8,4,24,0.7), rgba(4,12,28,0.8))',
                border: 'none',
                borderRadius: '14px',
                color: '#fff',
                fontSize: '12.5px',
                padding: '14px 14px 38px',
                outline: 'none',
                resize: 'none',
                fontFamily: 'inherit',
                lineHeight: 1.7,
                letterSpacing: '0.01em',
                transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                minHeight: '110px',
                boxShadow: promptFocused
                  ? '0 0 0 1.5px rgba(120,75,160,0.7), 0 0 0 4px rgba(120,75,160,0.12), 0 0 28px rgba(120,75,160,0.18), 0 0 60px rgba(0,210,255,0.06), inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -1px 0 rgba(120,75,160,0.15)'
                  : '0 0 0 1px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.04), inset 0 -1px 0 rgba(0,0,0,0.3)',
              }}
            />
          </div>

          {/* API Error */}
          <AnimatePresence>
            {apiError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                style={{ marginBottom: '12px', padding: '10px 12px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}
              >
                <i className="pi pi-times-circle" style={{ fontSize: '12px', color: '#EF4444', flexShrink: 0, marginTop: '1px' }} />
                <span style={{ color: 'rgba(239,68,68,0.85)', fontSize: '11.5px', lineHeight: 1.5 }}>{apiError}</span>
                <button onClick={() => setApiError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(239,68,68,0.5)', fontSize: '12px', padding: 0, flexShrink: 0 }}>✕</button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Options */}
          <div style={{ marginBottom: '18px' }}>
            {[
              { key: 'animations', label: 'Include animations' },
              { key: 'typescript', label: 'TypeScript types' },
              { key: 'responsive', label: 'Responsive design' },
            ].map(o => (
              <button key={o.key} onClick={() => setOpts(v => ({ ...v, [o.key]: !v[o.key as keyof typeof v] }))}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 8px', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '7px', width: '100%', textAlign: 'left', transition: 'background .15s' }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.03)'}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'transparent'}
              >
                <div style={{ width: '17px', height: '17px', borderRadius: '5px', border: `1.5px solid ${opts[o.key as keyof typeof opts] ? '#00D2FF' : 'rgba(255,255,255,0.2)'}`, background: opts[o.key as keyof typeof opts] ? 'rgba(0,210,255,0.2)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all .15s' }}>
                  {opts[o.key as keyof typeof opts] && <i className="pi pi-check" style={{ fontSize: '8px', color: '#00D2FF' }} />}
                </div>
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12.5px' }}>{o.label}</span>
              </button>
            ))}
          </div>

          {/* Generate button */}
          <motion.button
            onClick={handleGenerate}
            disabled={isRunning}
            whileTap={!isRunning ? { scale: 0.97 } : {}}
            style={{ width: '100%', height: '48px', borderRadius: '12px', border: 'none', cursor: isRunning ? 'not-allowed' : 'pointer', background: isRunning ? 'rgba(255,255,255,0.07)' : 'linear-gradient(135deg,#00D2FF 0%,#784BA0 55%,#FF3CAC 100%)', color: isRunning ? 'rgba(255,255,255,0.3)' : '#fff', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: isRunning ? 'none' : '0 8px 28px rgba(0,210,255,0.25)', transition: 'all 0.2s' }}
            onMouseEnter={e => { if (!isRunning) { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 14px 36px rgba(0,210,255,0.38)'; }}}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = isRunning ? 'none' : '0 8px 28px rgba(0,210,255,0.25)'; }}
          >
            {isRunning ? (
              <>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.2)', borderTopColor: 'rgba(255,255,255,0.7)', borderRadius: '50%' }} />
                <span>{phaseInfo[phase].label}</span>
              </>
            ) : (
              <>
                <i className="pi pi-sparkles" style={{ fontSize: '14px' }} />
                <span>Generate with AI</span>
              </>
            )}
          </motion.button>
        </div>

        {/* ─── RIGHT OUTPUT ─── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* Tab bar */}
          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.015)' }}>
            <div style={{ display: 'flex', gap: '4px' }}>
              {[{ id: 'preview', label: 'Preview', icon: 'pi pi-eye' }, { id: 'code', label: 'Code', icon: 'pi pi-code' }].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as 'preview' | 'code')}
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: activeTab === tab.id ? 'rgba(255,255,255,0.08)' : 'transparent', color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.4)', fontSize: '12.5px', fontWeight: activeTab === tab.id ? 600 : 400, transition: 'all 0.15s' }}
                >
                  <i className={tab.icon} style={{ fontSize: '11px' }} />
                  {tab.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              {/* Status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {isRunning && <motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 0.8, repeat: Infinity }} style={{ width: '5px', height: '5px', borderRadius: '50%', background: phaseInfo[phase].color }} />}
                {phase === 'done' && <span style={{ fontSize: '10px' }}>✓</span>}
                <span style={{ fontSize: '11px', color: phaseInfo[phase].color, fontWeight: 600 }}>{phaseInfo[phase].label}</span>
              </div>
              {hasOutput && (
                <>
                  <button onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 12px', background: copied ? 'rgba(0,212,100,0.12)' : 'rgba(255,255,255,0.04)', border: copied ? '1px solid rgba(0,212,100,0.3)' : '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', cursor: 'pointer', color: copied ? '#00D464' : 'rgba(255,255,255,0.55)', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s' }}>
                    <i className={`pi ${copied ? 'pi-check' : 'pi-copy'}`} style={{ fontSize: '11px' }} />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button onClick={handleDownload} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.55)', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s' }}
                    onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.color='rgba(0,210,255,0.8)'; b.style.borderColor='rgba(0,210,255,0.3)'; }}
                    onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.color='rgba(255,255,255,0.55)'; b.style.borderColor='rgba(255,255,255,0.08)'; }}
                  >
                    <i className="pi pi-download" style={{ fontSize: '11px' }} />
                    Export
                  </button>
                  {phase === 'done' && (
                    <button onClick={handleGenerate} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 12px', background: 'rgba(0,210,255,0.08)', border: '1px solid rgba(0,210,255,0.25)', borderRadius: '8px', cursor: 'pointer', color: 'rgba(0,210,255,0.8)', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s' }}>
                      <i className="pi pi-refresh" style={{ fontSize: '11px' }} />
                      Regenerate
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Output area */}
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            <AnimatePresence mode="wait">

              {/* ── IDLE state ── */}
              {phase === 'idle' && !hasOutput && (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px' }}
                >
                  <div style={{ width: '72px', height: '72px', borderRadius: '20px', background: 'rgba(0,210,255,0.08)', border: '1px solid rgba(0,210,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="pi pi-palette" style={{ fontSize: '30px', color: 'rgba(0,210,255,0.35)' }} />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                      {apiKeySet ? 'Describe a component & hit Generate' : 'Connect GPT-4o to start building'}
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.22)', fontSize: '12px' }}>
                      {apiKeySet ? 'Real AI-generated preview & source code will appear here' : 'Add your OpenAI API key using the button in the header'}
                    </div>
                  </div>
                  {!apiKeySet && (
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setShowApiKeyModal(true)}
                      style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#784BA0,#FF3CAC)', color: '#fff', fontSize: '13px', fontWeight: 700, boxShadow: '0 6px 20px rgba(120,75,160,0.4)' }}
                    >
                      <i className="pi pi-key" style={{ fontSize: '13px' }} />
                      Set Up API Key
                    </motion.button>
                  )}
                  {/* Component type preview labels */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '380px' }}>
                    {COMP_TYPES.map(ct => (
                      <button key={ct.id} onClick={() => { setCompType(ct.id); handleGenerate(); }}
                        style={{ padding: '4px 12px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: '11.5px', transition: 'all .15s' }}
                        onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.color='rgba(0,210,255,0.8)'; b.style.borderColor='rgba(0,210,255,0.25)'; }}
                        onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.color='rgba(255,255,255,0.4)'; b.style.borderColor='rgba(255,255,255,0.07)'; }}
                      >{ct.label}</button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ── LOADING state ── */}
              {(phase === 'analyzing' || phase === 'designing') && (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '24px' }}
                >
                  <div style={{ position: 'relative', width: '80px', height: '80px' }}>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid transparent', borderTopColor: '#00D2FF', borderRightColor: '#784BA0' }} />
                    <motion.div animate={{ rotate: -360 }} transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: '10px', borderRadius: '50%', border: '1.5px solid transparent', borderTopColor: '#FF3CAC', borderLeftColor: '#FF6B35' }} />
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="pi pi-palette" style={{ fontSize: '22px', color: '#00D2FF' }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <motion.div animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.4, repeat: Infinity }} style={{ color: phaseInfo[phase].color, fontSize: '15px', fontWeight: 700, marginBottom: '10px' }}>
                      {phaseInfo[phase].label}
                    </motion.div>
                    <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                      {[0, 1, 2].map(i => <motion.span key={i} animate={{ y: [0, -7, 0], opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(255,255,255,0.4)', display: 'inline-block' }} />)}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ── OUTPUT: Preview or Code ── */}
              {(phase === 'coding' || phase === 'done') && hasOutput && (
                <motion.div key="output" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  {activeTab === 'preview' ? (
                    <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                      {previewHtml && (
                        <iframe
                          srcDoc={previewHtml}
                          sandbox="allow-scripts"
                          style={{ width: '100%', height: '100%', border: 'none' }}
                          title="Component Preview"
                        />
                      )}
                      {/* Code typing overlay in preview mode */}
                      {phase === 'coding' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', bottom: '16px', right: '16px', display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(4,8,15,0.9)', border: '1px solid rgba(255,60,172,0.3)', borderRadius: '20px', backdropFilter: 'blur(12px)' }}>
                          <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 0.7, repeat: Infinity }} style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#FF3CAC' }} />
                          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px', fontWeight: 600 }}>GPT-4o streaming…</span>
                        </motion.div>
                      )}
                    </div>
                  ) : (
                    <div style={{ flex: 1, overflow: 'auto', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent', background: 'rgba(0,0,0,0.2)', padding: '16px 0' }}>
                      <div style={{ fontFamily: "'JetBrains Mono','Fira Code','Cascadia Code','Courier New',monospace", fontSize: '12.5px', lineHeight: '1.75', padding: '0 20px', minWidth: 'max-content' }}>
                        {displayed.split('\n').map((line, i) => (
                          <div key={i} style={{ display: 'table-row' }}>
                            <span style={{ display: 'table-cell', color: 'rgba(255,255,255,0.15)', userSelect: 'none', paddingRight: '18px', textAlign: 'right', minWidth: '42px', fontSize: '11.5px', paddingTop: '1px', paddingBottom: '1px', verticalAlign: 'top' }}>{i + 1}</span>
                            <span style={{ display: 'table-cell', color: 'rgba(228,230,237,0.88)', whiteSpace: 'pre', paddingTop: '1px', paddingBottom: '1px' }}>{line || ' '}</span>
                          </div>
                        ))}
                        {phase === 'coding' && <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.6, repeat: Infinity }} style={{ display: 'inline-block', width: '2px', height: '14px', background: '#00D2FF', verticalAlign: 'text-bottom', marginLeft: '1px' }} />}
                      </div>
                    </div>
                  )}
                  {/* Stats bar */}
                  {phase === 'done' && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '20px', padding: '7px 18px', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.25)' }}>
                      {[
                        { icon: 'pi pi-code', label: `${displayed.split('\n').length} lines`, color: '#00D2FF' },
                        { icon: 'pi pi-database', label: `~${stats.tokens} tokens (GPT-4o)`, color: '#FF3CAC' },
                        { icon: 'pi pi-clock', label: `${(stats.ms / 1000).toFixed(2)}s`, color: '#FF6B35' },
                        { icon: 'pi pi-check-circle', label: 'Ready to use', color: '#00D464' },
                      ].map(s => (
                        <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <i className={s.icon} style={{ fontSize: '11px', color: s.color }} />
                          <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11.5px' }}>{s.label}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ─── HISTORY PANEL ─── */}
        <AnimatePresence>
          {showHistory && (
            <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 260, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ flexShrink: 0, overflow: 'hidden', borderLeft: '1px solid rgba(255,255,255,0.06)', background: 'rgba(4,8,15,0.7)', backdropFilter: 'blur(12px)', display: 'flex', flexDirection: 'column' }}
            >
              <div style={{ padding: '12px 14px 8px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', fontWeight: 700 }}>History</span>
                <button onClick={() => setShowHistory(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', padding: 0 }}><i className="pi pi-times" style={{ fontSize: '12px' }} /></button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '8px', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {history.length === 0 ? (
                  <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', textAlign: 'center', marginTop: '40px' }}>No history yet</div>
                ) : history.map(h => (
                  <button key={h.id}
                    onClick={() => { setGenCode(h.code); setDisplayed(h.code); setPreviewHtml(h.previewHtml); setPhase('done'); setCompType(h.type); setTheme(h.theme); setScheme(h.scheme); setFramework(h.framework); setStats({ tokens: h.tokens, ms: h.ms }); setShowHistory(false); }}
                    style={{ width: '100%', textAlign: 'left', padding: '9px 11px', borderRadius: '9px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer', transition: 'all .15s' }}
                    onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background='rgba(255,255,255,0.06)'; }}
                    onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background='rgba(255,255,255,0.03)'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <span style={{ padding: '1px 6px', borderRadius: '4px', background: 'rgba(0,210,255,0.15)', color: '#00D2FF', fontSize: '9.5px', fontWeight: 700 }}>{h.type}</span>
                      <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px' }}>{h.theme}</span>
                      <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>{h.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.prompt || `${h.type} · ${h.theme}`}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── API Key Modal ── */}
      <ApiKeyModal
        open={showApiKeyModal}
        onClose={() => setShowApiKeyModal(false)}
        onSaved={() => {
          setApiKeySet(true);
          setApiError('');
        }}
      />
    </div>
  );
};
