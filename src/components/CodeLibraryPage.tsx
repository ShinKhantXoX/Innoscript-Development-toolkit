import React from 'react';
import { motion } from 'motion/react';

export const CodeLibraryPage: React.FC = () => {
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
          background: 'rgba(255,107,53,0.12)', border: '1px solid rgba(255,107,53,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i className="pi pi-book" style={{ color: '#FF6B35', fontSize: '15px' }} />
        </div>
        <div>
          <div style={{ color: '#fff', fontWeight: 800, fontSize: '15px' }}>Code Library</div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>Reusable snippets, templates &amp; boilerplates</div>
        </div>

        {/* Coming soon badge */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '8px', background: 'rgba(255,107,53,0.06)', border: '1px solid rgba(255,107,53,0.18)' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FF6B35', boxShadow: '0 0 6px #FF6B35', display: 'inline-block' }} />
          <span style={{ color: 'rgba(255,107,53,0.8)', fontSize: '11px', fontWeight: 600 }}>Coming Soon</span>
        </div>
      </div>

      {/* Empty state */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '28px', position: 'relative', overflow: 'hidden' }}>

        {/* Ambient glow */}
        <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,107,53,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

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
              <path d="M50 5 L91 27.5 L91 72.5 L50 95 L9 72.5 L9 27.5 Z" stroke="url(#libHexGrad)" strokeWidth="1.5" fill="none" />
              <defs>
                <linearGradient id="libHexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF6B35" />
                  <stop offset="100%" stopColor="#FF3CAC" />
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
            background: 'rgba(255,107,53,0.1)',
            border: '1px solid rgba(255,107,53,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 40px rgba(255,107,53,0.15)',
          }}>
            <i className="pi pi-book" style={{ fontSize: '32px', color: '#FF6B35' }} />
          </div>
        </motion.div>

        {/* Text */}
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '22px', fontWeight: 800 }}>Code Library</h2>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.35)', fontSize: '14px', maxWidth: '400px', lineHeight: 1.6 }}>
            A curated collection of reusable snippets, starter templates, and production-ready boilerplates across all languages. This page is under construction.
          </p>
        </div>

        {/* Feature preview cards */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px',
          position: 'relative', zIndex: 1, maxWidth: '580px', width: '100%', padding: '0 20px', boxSizing: 'border-box',
        }}>
          {[
            { icon: 'pi pi-code',        label: 'Snippets',      desc: 'Reusable code fragments'    },
            { icon: 'pi pi-copy',        label: 'Templates',     desc: 'Project starter templates'  },
            { icon: 'pi pi-tag',         label: 'Categories',    desc: 'Browse by language or tag'  },
            { icon: 'pi pi-search',      label: 'Smart Search',  desc: 'Find code in seconds'       },
            { icon: 'pi pi-star',        label: 'Favourites',    desc: 'Save your go-to snippets'   },
            { icon: 'pi pi-share-alt',   label: 'Share & Fork',  desc: 'Collaborate with your team' },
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
                background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <i className={feat.icon} style={{ color: '#FF6B35', fontSize: '12px' }} />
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
