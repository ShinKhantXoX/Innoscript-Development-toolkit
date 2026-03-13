import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getStoredApiKey, saveApiKey, clearApiKey, testApiKey } from '../services/openaiService';

interface ApiKeyModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ open, onClose, onSaved }) => {
  const [key, setKey]           = useState('');
  const [show, setShow]         = useState(false);
  const [status, setStatus]     = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [errMsg, setErrMsg]     = useState('');
  const [hasKey, setHasKey]     = useState(false);

  useEffect(() => {
    if (open) {
      const stored = getStoredApiKey();
      setHasKey(!!stored);
      setKey(stored ? '••••••••••••••••' + stored.slice(-4) : '');
      setStatus('idle');
      setErrMsg('');
      setShow(false);
    }
  }, [open]);

  const handleKeyChange = (val: string) => {
    setKey(val);
    setStatus('idle');
    setErrMsg('');
  };

  const handleTest = async () => {
    const rawKey = key.startsWith('sk-') ? key : '';
    if (!rawKey) {
      setStatus('error');
      setErrMsg('Enter your OpenAI API key (starts with sk-)');
      return;
    }
    setStatus('testing');
    const result = await testApiKey(rawKey);
    if (result.ok) {
      setStatus('ok');
    } else {
      setStatus('error');
      setErrMsg(result.error || 'Connection failed');
    }
  };

  const handleSave = async () => {
    const rawKey = key.startsWith('sk-') ? key : '';
    if (!rawKey) {
      setStatus('error');
      setErrMsg('Enter a valid API key starting with sk-');
      return;
    }
    setStatus('testing');
    const result = await testApiKey(rawKey);
    if (result.ok) {
      saveApiKey(rawKey);
      setStatus('ok');
      setTimeout(() => { onSaved(); onClose(); }, 700);
    } else {
      setStatus('error');
      setErrMsg(result.error || 'Connection failed — key not saved');
    }
  };

  const handleRemove = () => {
    clearApiKey();
    setKey('');
    setHasKey(false);
    setStatus('idle');
    setErrMsg('');
  };

  const handleDirectSave = () => {
    const rawKey = key.startsWith('sk-') ? key : '';
    if (!rawKey) {
      setStatus('error');
      setErrMsg('Enter a valid API key starting with sk-');
      return;
    }
    saveApiKey(rawKey);
    onSaved();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={e => { if (e.target === e.currentTarget) onClose(); }}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            style={{
              width: '100%', maxWidth: '480px',
              background: 'linear-gradient(145deg, rgba(8,4,24,0.98), rgba(4,12,28,0.98))',
              border: '1px solid rgba(120,75,160,0.35)',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04), 0 0 60px rgba(120,75,160,0.15)',
            }}
          >
            {/* Header */}
            <div style={{
              padding: '20px 22px 0',
              display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '11px', flexShrink: 0,
                  background: 'linear-gradient(135deg, #784BA0, #FF3CAC)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 6px 20px rgba(120,75,160,0.4)',
                }}>
                  <i className="pi pi-key" style={{ fontSize: '16px', color: '#fff' }} />
                </div>
                <div>
                  <div style={{ color: '#fff', fontSize: '15px', fontWeight: 700, letterSpacing: '-0.02em' }}>
                    OpenAI API Key
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11.5px', marginTop: '2px' }}>
                    Stored locally in your browser · never sent to our servers
                  </div>
                </div>
              </div>
              <button onClick={onClose} style={{
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px', width: '28px', height: '28px', cursor: 'pointer',
                color: 'rgba(255,255,255,0.4)', fontSize: '13px', display: 'flex',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>✕</button>
            </div>

            {/* Body */}
            <div style={{ padding: '18px 22px 22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

              {/* GPT-4o badge */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px',
                background: 'rgba(0,210,255,0.06)', border: '1px solid rgba(0,210,255,0.18)',
                borderRadius: '10px',
              }}>
                <div style={{
                  width: '7px', height: '7px', borderRadius: '50%', background: '#00D2FF',
                  boxShadow: '0 0 8px #00D2FF', flexShrink: 0,
                }} className="animate-pulse" />
                <span style={{ color: 'rgba(0,210,255,0.85)', fontSize: '12px', fontWeight: 600 }}>
                  Powered by GPT-4o — streaming generation with real-time preview
                </span>
              </div>

              {/* Input */}
              <div>
                <label style={{
                  display: 'block', color: 'rgba(255,255,255,0.45)', fontSize: '10.5px',
                  fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: '7px',
                }}>
                  Your API Key
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={show ? 'text' : 'password'}
                    value={key}
                    onChange={e => handleKeyChange(e.target.value)}
                    onFocus={() => {
                      if (hasKey && key.includes('•')) {
                        setKey('');
                        setHasKey(false);
                      }
                    }}
                    placeholder="sk-proj-…"
                    autoComplete="off"
                    spellCheck={false}
                    style={{
                      width: '100%', padding: '11px 42px 11px 14px',
                      background: 'rgba(255,255,255,0.04)',
                      border: `1px solid ${
                        status === 'ok' ? 'rgba(0,212,100,0.5)'
                        : status === 'error' ? 'rgba(239,68,68,0.5)'
                        : 'rgba(255,255,255,0.1)'
                      }`,
                      borderRadius: '10px', color: '#fff', fontSize: '13px',
                      fontFamily: 'monospace', outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box',
                    }}
                  />
                  <button
                    onClick={() => setShow(v => !v)}
                    style={{
                      position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'rgba(255,255,255,0.3)', padding: '4px',
                    }}
                  >
                    <i className={`pi ${show ? 'pi-eye-slash' : 'pi-eye'}`} style={{ fontSize: '13px' }} />
                  </button>
                </div>

                {/* Status message */}
                <AnimatePresence>
                  {(status === 'error' || status === 'ok') && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      style={{
                        marginTop: '7px', display: 'flex', alignItems: 'center', gap: '6px',
                        color: status === 'ok' ? '#00D464' : '#EF4444', fontSize: '12px',
                      }}
                    >
                      <i className={`pi ${status === 'ok' ? 'pi-check-circle' : 'pi-times-circle'}`} style={{ fontSize: '12px' }} />
                      {status === 'ok' ? 'Connection successful! Key is valid.' : errMsg}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Help link */}
              <div style={{
                padding: '10px 12px', background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)', borderRadius: '9px',
                display: 'flex', alignItems: 'center', gap: '10px',
              }}>
                <i className="pi pi-info-circle" style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11.5px', lineHeight: 1.5 }}>
                  Get your key at{' '}
                  <span
                    onClick={() => window.open('https://platform.openai.com/api-keys', '_blank')}
                    style={{ color: 'rgba(0,210,255,0.7)', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    platform.openai.com/api-keys
                  </span>
                  . GPT-4o access required. Usage billed to your OpenAI account.
                </span>
              </div>

              {/* Security notice */}
              <div style={{
                padding: '9px 12px', background: 'rgba(245,158,11,0.06)',
                border: '1px solid rgba(245,158,11,0.2)', borderRadius: '9px',
                display: 'flex', alignItems: 'flex-start', gap: '8px',
              }}>
                <i className="pi pi-shield" style={{ fontSize: '12px', color: '#F59E0B', flexShrink: 0, marginTop: '1px' }} />
                <span style={{ color: 'rgba(245,158,11,0.75)', fontSize: '11px', lineHeight: 1.5 }}>
                  Your key is stored only in this browser's localStorage and sent directly to OpenAI. InnoScript never sees or stores it. Do not use in shared or public environments.
                </span>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
                {hasKey && (
                  <button
                    onClick={handleRemove}
                    style={{
                      padding: '10px 14px', borderRadius: '10px', cursor: 'pointer',
                      background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
                      color: 'rgba(239,68,68,0.7)', fontSize: '12.5px', fontWeight: 600,
                      transition: 'all 0.2s',
                    }}
                  >
                    <i className="pi pi-trash" style={{ fontSize: '11px', marginRight: '5px' }} />
                    Remove
                  </button>
                )}
                <button
                  onClick={handleTest}
                  disabled={status === 'testing'}
                  style={{
                    padding: '10px 16px', borderRadius: '10px', cursor: status === 'testing' ? 'not-allowed' : 'pointer',
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.55)', fontSize: '12.5px', fontWeight: 600,
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px',
                  }}
                >
                  {status === 'testing' ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        style={{ width: '11px', height: '11px', border: '1.5px solid rgba(255,255,255,0.2)', borderTopColor: 'rgba(255,255,255,0.7)', borderRadius: '50%' }} />
                      Testing…
                    </>
                  ) : (
                    <><i className="pi pi-wifi" style={{ fontSize: '11px' }} />Test Connection</>
                  )}
                </button>
                <button
                  onClick={status === 'ok' ? handleDirectSave : handleSave}
                  disabled={status === 'testing'}
                  style={{
                    flex: 1, padding: '10px 16px', borderRadius: '10px',
                    cursor: status === 'testing' ? 'not-allowed' : 'pointer',
                    background: status === 'ok'
                      ? 'linear-gradient(135deg, #00D464, #10B981)'
                      : 'linear-gradient(135deg, #784BA0, #FF3CAC)',
                    border: 'none', color: '#fff', fontSize: '13px', fontWeight: 700,
                    boxShadow: status === 'ok'
                      ? '0 6px 20px rgba(0,212,100,0.35)'
                      : '0 6px 20px rgba(120,75,160,0.35)',
                    transition: 'all 0.3s', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', gap: '6px',
                  }}
                >
                  {status === 'ok' ? (
                    <><i className="pi pi-check" style={{ fontSize: '12px' }} />Saved!</>
                  ) : status === 'testing' ? (
                    <>Verifying…</>
                  ) : (
                    <><i className="pi pi-save" style={{ fontSize: '12px' }} />Save & Connect</>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
