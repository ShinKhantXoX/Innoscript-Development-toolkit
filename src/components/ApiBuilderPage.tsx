import React from 'react';
import { motion } from 'motion/react';

export const ApiBuilderPage: React.FC = () => {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>

      {/* Header */}
      <div style={{
        padding: '16px 20px 14px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(4,8,15,0.6)',
        backdropFilter: 'blur(20px)',
        display: 'flex', alignItems: 'center', gap: '12px',
        flexShrink: 0,
      }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'rgba(0,210,255,0.12)', border: '1px solid rgba(0,210,255,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i className="pi pi-send" style={{ color: '#00D2FF', fontSize: '15px' }} />
        </div>
        <div>
          <div style={{ color: '#fff', fontWeight: 800, fontSize: '15px' }}>API Builder</div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>Compose, test &amp; inspect HTTP requests visually</div>
        </div>

        {/* Create project button */}
        <button
          style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '7px', padding: '7px 14px', borderRadius: '9px', background: 'linear-gradient(135deg, #00D2FF22, #784BA022)', border: '1px solid rgba(0,210,255,0.3)', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 12px rgba(0,210,255,0.1)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg, #00D2FF33, #784BA033)'; e.currentTarget.style.boxShadow = '0 4px 18px rgba(0,210,255,0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, #00D2FF22, #784BA022)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,210,255,0.1)'; }}
        >
          <i className="pi pi-plus" style={{ fontSize: '11px', color: '#00D2FF' }} />
          <span style={{ color: '#00D2FF', fontSize: '12px', fontWeight: 700 }}>Create Project</span>
        </button>
      </div>

      {/* Empty state */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '28px', position: 'relative', overflow: 'hidden' }}>

        {/* Ambient glow */}
        <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,210,255,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Floating hex decorations */}
        {[
          { size: 90,  top: '10%', left: '8%',   delay: 0   },
          { size: 60,  top: '70%', left: '6%',   delay: 1.2 },
          { size: 75,  top: '15%', right: '7%',  delay: 2.5 },
          { size: 50,  top: '65%', right: '10%', delay: 3.8 },
        ].map((h, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -14, 0], rotate: [0, 6, 0], opacity: [0.06, 0.12, 0.06] }}
            transition={{ duration: 6 + i * 1.5, repeat: Infinity, ease: 'easeInOut', delay: h.delay }}
            style={{ position: 'absolute', top: h.top, left: (h as any).left, right: (h as any).right, width: h.size, height: h.size, pointerEvents: 'none' }}
          >
            <svg viewBox="0 0 100 100" fill="none" width="100%" height="100%">
              <path d="M50 5 L91 27.5 L91 72.5 L50 95 L9 72.5 L9 27.5 Z" stroke="url(#apiHexGrad)" strokeWidth="1.5" fill="none" />
              <defs>
                <linearGradient id="apiHexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00D2FF" />
                  <stop offset="100%" stopColor="#784BA0" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
        ))}

        {/* Center icon */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'relative', zIndex: 1 }}
        >
          <div style={{
            width: '80px', height: '80px', borderRadius: '22px',
            background: 'rgba(0,210,255,0.1)',
            border: '1px solid rgba(0,210,255,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 40px rgba(0,210,255,0.15)',
          }}>
            <i className="pi pi-send" style={{ fontSize: '32px', color: '#00D2FF' }} />
          </div>
        </motion.div>

        {/* Text */}
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '22px', fontWeight: 800 }}>API Builder</h2>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.35)', fontSize: '14px', maxWidth: '400px', lineHeight: 1.6 }}>
            Compose and fire HTTP requests, inspect responses, manage auth headers, and trace request history — all in one visual workspace. This page is under construction.
          </p>
        </div>

        {/* Feature preview cards */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px',
          position: 'relative', zIndex: 1, maxWidth: '580px', width: '100%', padding: '0 20px', boxSizing: 'border-box',
        }}>
          {[
            { icon: 'pi pi-send',             label: 'Request Builder',  desc: 'Craft GET, POST, PUT & more'    },
            { icon: 'pi pi-list',             label: 'History',          desc: 'Replay past requests instantly' },
            { icon: 'pi pi-lock',             label: 'Auth Manager',     desc: 'Bearer, Basic & API keys'       },
            { icon: 'pi pi-sliders-h',        label: 'Params & Headers', desc: 'Fine-tune every request detail' },
            { icon: 'pi pi-arrow-right-arrow-left', label: 'Live Response',    desc: 'Inspect body, headers & timing' },
            { icon: 'pi pi-sitemap',          label: 'Environments',     desc: 'Switch base URLs seamlessly'    },
          ].map((feat, i) => (
            <motion.div
              key={feat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
              style={{
                padding: '14px 12px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.025)',
                border: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', flexDirection: 'column', gap: '7px',
                opacity: 0.7,
              }}
            >
              <div style={{
                width: '30px', height: '30px', borderRadius: '8px',
                background: 'rgba(0,210,255,0.08)', border: '1px solid rgba(0,210,255,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <i className={feat.icon} style={{ color: '#00D2FF', fontSize: '12px' }} />
              </div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700 }}>{feat.label}</div>
              <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', lineHeight: 1.4 }}>{feat.desc}</div>
            </motion.div>
          ))}
        </div>


      </div>
    </div>
  );
};