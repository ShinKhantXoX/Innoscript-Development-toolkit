import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

/* ─────────────────────────────────────────────
   MODEL DATA
───────────────────────────────────────────── */
interface AIModel {
  id: string;
  name: string;
  provider: string;
  providerColor: string;
  providerLogo: string;
  description: string;
  tags: string[];
  contextWindow: string;
  outputTokens: string;
  speed: 'Fast' | 'Medium' | 'Slow';
  intelligence: number; // 1–100
  costPer1k: string;
  capabilities: string[];
  badge?: string;
  badgeColor?: string;
  isNew?: boolean;
  featured?: boolean;
}

const MODELS: AIModel[] = [
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    providerColor: '#10A37F',
    providerLogo: 'pi pi-star-fill',
    description: 'Most capable multimodal model. Handles text, vision, and audio with top-tier reasoning.',
    tags: ['Multimodal', 'Vision', 'Code', 'Reasoning'],
    contextWindow: '128K',
    outputTokens: '4K',
    speed: 'Medium',
    intelligence: 97,
    costPer1k: '$0.005',
    capabilities: ['Text', 'Vision', 'Code', 'Audio', 'Function Calling'],
    badge: 'Recommended',
    badgeColor: '#10A37F',
    featured: true,
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o mini',
    provider: 'OpenAI',
    providerColor: '#10A37F',
    providerLogo: 'pi pi-star',
    description: 'Affordable and intelligent small model for fast, lightweight tasks.',
    tags: ['Fast', 'Affordable', 'Code'],
    contextWindow: '128K',
    outputTokens: '16K',
    speed: 'Fast',
    intelligence: 82,
    costPer1k: '$0.00015',
    capabilities: ['Text', 'Vision', 'Code', 'Function Calling'],
    isNew: false,
  },
  {
    id: 'gpt-o1',
    name: 'o1',
    provider: 'OpenAI',
    providerColor: '#10A37F',
    providerLogo: 'pi pi-star',
    description: 'Advanced reasoning model designed for complex, multi-step problem solving.',
    tags: ['Reasoning', 'Math', 'Science'],
    contextWindow: '200K',
    outputTokens: '100K',
    speed: 'Slow',
    intelligence: 99,
    costPer1k: '$0.015',
    capabilities: ['Text', 'Code', 'Advanced Reasoning'],
    badge: 'Advanced',
    badgeColor: '#784BA0',
  },
  {
    id: 'claude-35-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    providerColor: '#CC785C',
    providerLogo: 'pi pi-circle-fill',
    description: 'Anthropic\'s most intelligent model. Exceptional at coding, analysis, and creative work.',
    tags: ['Code', 'Analysis', 'Writing'],
    contextWindow: '200K',
    outputTokens: '8K',
    speed: 'Medium',
    intelligence: 96,
    costPer1k: '$0.003',
    capabilities: ['Text', 'Vision', 'Code', 'Analysis'],
    badge: 'Top Rated',
    badgeColor: '#CC785C',
    featured: true,
  },
  {
    id: 'claude-35-haiku',
    name: 'Claude 3.5 Haiku',
    provider: 'Anthropic',
    providerColor: '#CC785C',
    providerLogo: 'pi pi-circle',
    description: 'Fastest Claude model for near-instant responsiveness and compact tasks.',
    tags: ['Fast', 'Lightweight', 'Chat'],
    contextWindow: '200K',
    outputTokens: '8K',
    speed: 'Fast',
    intelligence: 78,
    costPer1k: '$0.0008',
    capabilities: ['Text', 'Vision', 'Code'],
    isNew: true,
  },
  {
    id: 'claude-3-opus',
    name: 'Claude 3 Opus',
    provider: 'Anthropic',
    providerColor: '#CC785C',
    providerLogo: 'pi pi-circle',
    description: 'Anthropic\'s most powerful model for highly complex tasks requiring deep understanding.',
    tags: ['Reasoning', 'Analysis', 'Research'],
    contextWindow: '200K',
    outputTokens: '4K',
    speed: 'Slow',
    intelligence: 95,
    costPer1k: '$0.015',
    capabilities: ['Text', 'Vision', 'Analysis', 'Research'],
  },
  {
    id: 'gemini-15-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'Google',
    providerColor: '#4285F4',
    providerLogo: 'pi pi-google',
    description: 'Google\'s most capable multimodal model with an ultra-long 2M token context.',
    tags: ['Multimodal', 'Long Context', 'Vision'],
    contextWindow: '2M',
    outputTokens: '8K',
    speed: 'Medium',
    intelligence: 94,
    costPer1k: '$0.00125',
    capabilities: ['Text', 'Vision', 'Video', 'Audio', 'Code'],
    badge: 'Long Context',
    badgeColor: '#4285F4',
    featured: true,
  },
  {
    id: 'gemini-15-flash',
    name: 'Gemini 1.5 Flash',
    provider: 'Google',
    providerColor: '#4285F4',
    providerLogo: 'pi pi-google',
    description: 'Fast and versatile performance across a wide range of tasks at low cost.',
    tags: ['Fast', 'Affordable', 'Multimodal'],
    contextWindow: '1M',
    outputTokens: '8K',
    speed: 'Fast',
    intelligence: 80,
    costPer1k: '$0.000075',
    capabilities: ['Text', 'Vision', 'Code'],
    isNew: false,
  },
  {
    id: 'gemini-20-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'Google',
    providerColor: '#4285F4',
    providerLogo: 'pi pi-google',
    description: 'Next-gen Gemini with improved performance, speed, and agentic capabilities.',
    tags: ['Fast', 'Agentic', 'Next-Gen'],
    contextWindow: '1M',
    outputTokens: '8K',
    speed: 'Fast',
    intelligence: 88,
    costPer1k: '$0.0001',
    capabilities: ['Text', 'Vision', 'Code', 'Function Calling'],
    isNew: true,
    badge: 'New',
    badgeColor: '#34A853',
  },
  {
    id: 'llama-3-70b',
    name: 'Llama 3.1 70B',
    provider: 'Meta',
    providerColor: '#0082FB',
    providerLogo: 'pi pi-thumbs-up',
    description: 'Meta\'s open-source powerhouse. Competitive performance with full local deployment.',
    tags: ['Open Source', 'Local', 'Code'],
    contextWindow: '128K',
    outputTokens: '4K',
    speed: 'Medium',
    intelligence: 88,
    costPer1k: 'Free',
    capabilities: ['Text', 'Code', 'Reasoning'],
    badge: 'Open Source',
    badgeColor: '#0082FB',
  },
  {
    id: 'llama-3-8b',
    name: 'Llama 3.1 8B',
    provider: 'Meta',
    providerColor: '#0082FB',
    providerLogo: 'pi pi-thumbs-up',
    description: 'Lightweight open-source model for fast inference and edge deployment.',
    tags: ['Open Source', 'Lightweight', 'Edge'],
    contextWindow: '128K',
    outputTokens: '4K',
    speed: 'Fast',
    intelligence: 72,
    costPer1k: 'Free',
    capabilities: ['Text', 'Code'],
  },
  {
    id: 'mistral-large',
    name: 'Mistral Large',
    provider: 'Mistral',
    providerColor: '#FF7000',
    providerLogo: 'pi pi-bolt',
    description: 'Mistral\'s top-tier model optimized for complex reasoning and multilingual tasks.',
    tags: ['Multilingual', 'Reasoning', 'Code'],
    contextWindow: '128K',
    outputTokens: '4K',
    speed: 'Medium',
    intelligence: 90,
    costPer1k: '$0.003',
    capabilities: ['Text', 'Code', 'Multilingual', 'Function Calling'],
    badge: 'EU Based',
    badgeColor: '#FF7000',
  },
  {
    id: 'mistral-7b',
    name: 'Mistral 7B',
    provider: 'Mistral',
    providerColor: '#FF7000',
    providerLogo: 'pi pi-bolt',
    description: 'Efficient open-weight model that punches above its size class.',
    tags: ['Open Source', 'Efficient', 'Fast'],
    contextWindow: '32K',
    outputTokens: '4K',
    speed: 'Fast',
    intelligence: 70,
    costPer1k: 'Free',
    capabilities: ['Text', 'Code'],
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    providerColor: '#4D6BFE',
    providerLogo: 'pi pi-search',
    description: 'Cutting-edge reasoning model with chain-of-thought transparency and strong math skills.',
    tags: ['Reasoning', 'Math', 'Open Source'],
    contextWindow: '128K',
    outputTokens: '8K',
    speed: 'Slow',
    intelligence: 95,
    costPer1k: '$0.00055',
    capabilities: ['Text', 'Code', 'Math', 'Reasoning'],
    isNew: true,
    badge: 'Hot',
    badgeColor: '#FF4444',
    featured: true,
  },
  {
    id: 'command-r-plus',
    name: 'Command R+',
    provider: 'Cohere',
    providerColor: '#39594D',
    providerLogo: 'pi pi-database',
    description: 'Enterprise-grade model optimized for RAG, search, and enterprise workflows.',
    tags: ['RAG', 'Enterprise', 'Search'],
    contextWindow: '128K',
    outputTokens: '4K',
    speed: 'Medium',
    intelligence: 85,
    costPer1k: '$0.003',
    capabilities: ['Text', 'Code', 'RAG', 'Function Calling'],
    badge: 'Enterprise',
    badgeColor: '#39594D',
  },
];

const PROVIDERS = ['All', 'OpenAI', 'Anthropic', 'Google', 'Meta', 'Mistral', 'DeepSeek', 'Cohere'];
const CAPABILITY_FILTERS = ['All', 'Text', 'Vision', 'Code', 'Reasoning', 'Open Source', 'Fast', 'Multimodal'];
const SPEED_COLOR = { Fast: '#00D464', Medium: '#FF6B35', Slow: '#784BA0' };

/* ─────────────────────────────────────────────
   INTELLIGENCE BAR
───────────────────────────────────────────── */
const IntelligenceBar: React.FC<{ value: number; color: string }> = ({ value, color }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <div style={{ flex: 1, height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{ height: '100%', borderRadius: '2px', background: `linear-gradient(90deg, ${color}, ${color}90)` }}
      />
    </div>
    <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', minWidth: '24px', textAlign: 'right' }}>{value}</span>
  </div>
);

/* ─────────────────────────────────────────────
   MODEL CARD
───────────────────────────────────────────── */
const ModelCard: React.FC<{
  model: AIModel;
  selected: boolean;
  onSelect: () => void;
}> = ({ model, selected, onSelect }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.22 }}
      onClick={onSelect}
      style={{
        borderRadius: '14px',
        padding: '16px',
        background: selected
          ? `linear-gradient(135deg, ${model.providerColor}14, ${model.providerColor}08)`
          : 'rgba(255,255,255,0.025)',
        border: `1px solid ${selected ? model.providerColor + '45' : 'rgba(255,255,255,0.07)'}`,
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color 0.2s, background 0.2s',
        boxShadow: selected ? `0 0 28px ${model.providerColor}18` : 'none',
      }}
      onMouseEnter={e => {
        if (!selected) {
          (e.currentTarget as HTMLDivElement).style.borderColor = `${model.providerColor}30`;
          (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.04)';
        }
      }}
      onMouseLeave={e => {
        if (!selected) {
          (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)';
          (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.025)';
        }
      }}
    >
      {/* Top gradient accent */}
      {selected && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, ${model.providerColor}, ${model.providerColor}40)` }} />
      )}

      {/* Selected checkmark */}
      {selected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          style={{
            position: 'absolute', top: '12px', right: '12px',
            width: '20px', height: '20px', borderRadius: '50%',
            background: model.providerColor,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 0 12px ${model.providerColor}60`,
          }}
        >
          <i className="pi pi-check" style={{ fontSize: '9px', color: '#fff' }} />
        </motion.div>
      )}

      {/* Header: provider icon + name */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px', paddingRight: selected ? '28px' : '0' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
          background: `${model.providerColor}18`,
          border: `1px solid ${model.providerColor}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i className={model.providerLogo} style={{ color: model.providerColor, fontSize: '14px' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ color: '#fff', fontSize: '13.5px', fontWeight: 700 }}>{model.name}</span>
            {model.badge && (
              <span style={{
                background: `${model.badgeColor}20`,
                border: `1px solid ${model.badgeColor}40`,
                color: model.badgeColor,
                borderRadius: '4px', padding: '1px 6px',
                fontSize: '9px', fontWeight: 800, letterSpacing: '0.04em',
              }}>{model.badge}</span>
            )}
            {model.isNew && (
              <span style={{
                background: 'linear-gradient(135deg, #FF3CAC, #784BA0)',
                borderRadius: '4px', padding: '1px 6px',
                fontSize: '9px', fontWeight: 800, color: '#fff',
              }}>NEW</span>
            )}
          </div>
          <div style={{ color: model.providerColor, fontSize: '10.5px', fontWeight: 600, marginTop: '1px' }}>{model.provider}</div>
        </div>
      </div>

      {/* Description */}
      <p style={{ margin: '0 0 10px', color: 'rgba(255,255,255,0.45)', fontSize: '11.5px', lineHeight: 1.55 }}>
        {model.description}
      </p>

      {/* Tags */}
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '12px' }}>
        {model.tags.map(tag => (
          <span key={tag} style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '4px', padding: '2px 7px',
            color: 'rgba(255,255,255,0.4)', fontSize: '10px',
          }}>{tag}</span>
        ))}
      </div>

      {/* Intelligence bar */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '9.5px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Intelligence</span>
        </div>
        <IntelligenceBar value={model.intelligence} color={model.providerColor} />
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '6px' }}>
        {[
          { label: 'Context', value: model.contextWindow },
          { label: 'Output', value: model.outputTokens },
          { label: 'Speed', value: model.speed, color: SPEED_COLOR[model.speed] },
          { label: 'Cost /1K', value: model.costPer1k },
        ].map(stat => (
          <div key={stat.label} style={{ padding: '6px 8px', borderRadius: '7px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
            <div style={{ color: stat.color ?? 'rgba(255,255,255,0.7)', fontSize: '11px', fontWeight: 700 }}>{stat.value}</div>
            <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '9px', marginTop: '1px' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Capabilities */}
      <div style={{ marginTop: '10px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
        {model.capabilities.map(cap => (
          <div key={cap} style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: model.providerColor, opacity: 0.7 }} />
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px' }}>{cap}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────────
   SELECTED MODEL PANEL
───────────────────────────────────────────── */
const SelectedPanel: React.FC<{ model: AIModel; onClear: () => void; onUse: (model: AIModel) => void }> = ({ model, onClear, onUse }) => {
  const storageKey = `innoscript_api_key_${model.provider.toLowerCase().replace(/\s+/g, '_')}`;

  const [apiKey, setApiKey]           = useState<string>(() => localStorage.getItem(storageKey) ?? '');
  const [showConnect, setShowConnect] = useState(false);
  const [keyInput, setKeyInput]       = useState('');
  const [saved, setSaved]             = useState(false);
  const [keyVisible, setKeyVisible]   = useState(false);

  // Reset connect form when model changes
  useEffect(() => {
    const stored = localStorage.getItem(storageKey) ?? '';
    setApiKey(stored);
    setShowConnect(false);
    setKeyInput('');
    setSaved(false);
  }, [storageKey]);

  const handleSaveKey = () => {
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    localStorage.setItem(storageKey, trimmed);
    setApiKey(trimmed);
    setKeyInput('');
    setShowConnect(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleRemoveKey = () => {
    localStorage.removeItem(storageKey);
    setApiKey('');
    setSaved(false);
  };

  const isConfigured = !!apiKey;
  const maskedKey = apiKey ? apiKey.slice(0, 6) + '••••••••••••' + apiKey.slice(-3) : '';

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{
        width: '280px', flexShrink: 0, borderLeft: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(4,8,15,0.8)', display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}
    >
      {/* Panel header */}
      <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Selected Model</span>
          <button onClick={onClear} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', padding: '2px', transition: 'color 0.2s' }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.6)'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.25)'}>
            <i className="pi pi-times" style={{ fontSize: '11px' }} />
          </button>
        </div>

        {/* Model identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${model.providerColor}18`, border: `1px solid ${model.providerColor}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 0 20px ${model.providerColor}25` }}>
            <i className={model.providerLogo} style={{ color: model.providerColor, fontSize: '18px' }} />
          </div>
          <div>
            <div style={{ color: '#fff', fontSize: '15px', fontWeight: 800 }}>{model.name}</div>
            <div style={{ color: model.providerColor, fontSize: '11.5px', fontWeight: 600 }}>{model.provider}</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ padding: '14px 16px', flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontSize: '12px', lineHeight: 1.6 }}>{model.description}</p>

        {/* Key metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
          {[
            { label: 'Context Window', value: model.contextWindow, icon: 'pi pi-align-left' },
            { label: 'Max Output', value: model.outputTokens, icon: 'pi pi-send' },
            { label: 'Speed', value: model.speed, icon: 'pi pi-bolt', color: SPEED_COLOR[model.speed] },
            { label: 'Cost / 1K tokens', value: model.costPer1k, icon: 'pi pi-tag' },
          ].map(m => (
            <div key={m.label} style={{ padding: '10px', borderRadius: '9px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
                <i className={m.icon} style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }} />
                <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '9.5px' }}>{m.label}</span>
              </div>
              <div style={{ color: m.color ?? '#fff', fontSize: '13px', fontWeight: 700 }}>{m.value}</div>
            </div>
          ))}
        </div>

        {/* Intelligence */}
        <div style={{ padding: '12px', borderRadius: '10px', background: `${model.providerColor}0a`, border: `1px solid ${model.providerColor}20` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 600 }}>Intelligence Score</span>
            <span style={{ color: model.providerColor, fontSize: '13px', fontWeight: 800 }}>{model.intelligence}/100</span>
          </div>
          <IntelligenceBar value={model.intelligence} color={model.providerColor} />
        </div>

        {/* Capabilities list */}
        <div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Capabilities</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {model.capabilities.map(cap => (
              <div key={cap} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '7px', background: 'rgba(255,255,255,0.025)' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: model.providerColor, flexShrink: 0 }} />
                <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '12px' }}>{cap}</span>
                <i className="pi pi-check" style={{ marginLeft: 'auto', color: model.providerColor, fontSize: '10px' }} />
              </div>
            ))}
          </div>
        </div>

        {/* ── API Key status strip ── */}
        <AnimatePresence mode="wait">
          {isConfigured ? (
            <motion.div key="key-configured"
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              style={{ padding: '10px 12px', borderRadius: '9px', background: 'rgba(0,212,100,0.06)', border: '1px solid rgba(0,212,100,0.2)', display: 'flex', flexDirection: 'column', gap: '6px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00D464', boxShadow: '0 0 6px #00D46490', display: 'inline-block' }} />
                  <span style={{ color: '#00D464', fontSize: '11px', fontWeight: 700 }}>API Key Configured</span>
                </div>
                <button onClick={handleRemoveKey} title="Remove key"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', padding: '2px', transition: 'color 0.2s', fontSize: '10px' }}
                  onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = '#FF4444'}
                  onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.2)'}
                >
                  <i className="pi pi-trash" style={{ fontSize: '10px' }} />
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontFamily: 'monospace', fontSize: '11px', color: 'rgba(255,255,255,0.35)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {keyVisible ? apiKey : maskedKey}
                </span>
                <button onClick={() => setKeyVisible(v => !v)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', padding: '2px', flexShrink: 0 }}
                >
                  <i className={keyVisible ? 'pi pi-eye-slash' : 'pi pi-eye'} style={{ fontSize: '10px' }} />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="key-missing"
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              style={{ padding: '10px 12px', borderRadius: '9px', background: 'rgba(255,165,0,0.05)', border: '1px solid rgba(255,165,0,0.18)', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <i className="pi pi-exclamation-triangle" style={{ color: '#FFA500', fontSize: '12px', flexShrink: 0 }} />
              <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11.5px', lineHeight: 1.4 }}>
                No {model.provider} API key found. Connect to continue.
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Use / Connect button ── */}
        <button
          onClick={() => {
            if (isConfigured) {
              onUse(model);
            } else {
              setShowConnect(v => !v);
            }
          }}
          style={{
            width: '100%', height: '40px', borderRadius: '10px', border: 'none',
            background: isConfigured
              ? `linear-gradient(135deg, ${model.providerColor}, ${model.providerColor}BB)`
              : 'rgba(255,255,255,0.06)',
            color: isConfigured ? '#fff' : 'rgba(255,255,255,0.6)',
            fontSize: '13px', fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
            boxShadow: isConfigured ? `0 6px 20px ${model.providerColor}30` : 'none',
            border: isConfigured ? 'none' : '1px solid rgba(255,255,255,0.1)',
            transition: 'all 0.25s',
          }}
          onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.opacity = '0.85'}
          onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.opacity = '1'}
        >
          {saved ? (
            <>
              <i className="pi pi-check" style={{ fontSize: '13px', color: '#00D464' }} />
              <span style={{ color: '#00D464' }}>Key Saved!</span>
            </>
          ) : isConfigured ? (
            <>
              <i className="pi pi-check-circle" style={{ fontSize: '13px' }} />
              Use {model.name}
            </>
          ) : (
            <>
              <i className={showConnect ? 'pi pi-chevron-up' : 'pi pi-link'} style={{ fontSize: '12px' }} />
              Connect {model.provider}
            </>
          )}
        </button>

        {/* ── Inline connect form ── */}
        <AnimatePresence>
          {showConnect && !isConfigured && (
            <motion.div
              key="connect-form"
              initial={{ opacity: 0, height: 0, marginTop: -8 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 0 }}
              exit={{ opacity: 0, height: 0, marginTop: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', gap: '9px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <i className={model.providerLogo} style={{ color: model.providerColor, fontSize: '11px' }} />
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', fontWeight: 600 }}>{model.provider} API Key</span>
                </div>

                {/* Input row */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="password"
                    value={keyInput}
                    onChange={e => setKeyInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSaveKey()}
                    placeholder={`sk-…  or  your-${model.provider.toLowerCase()}-key`}
                    autoFocus
                    style={{
                      flex: 1, height: '34px', borderRadius: '7px',
                      background: 'rgba(255,255,255,0.05)',
                      border: keyInput ? `1px solid ${model.providerColor}50` : '1px solid rgba(255,255,255,0.09)',
                      color: '#fff', fontSize: '11.5px', padding: '0 10px',
                      outline: 'none', fontFamily: 'monospace', transition: 'border-color 0.2s',
                    }}
                    onFocus={e => (e.target as HTMLInputElement).style.borderColor = `${model.providerColor}70`}
                    onBlur={e => (e.target as HTMLInputElement).style.borderColor = keyInput ? `${model.providerColor}50` : 'rgba(255,255,255,0.09)'}
                  />
                  <button
                    onClick={handleSaveKey}
                    disabled={!keyInput.trim()}
                    style={{
                      height: '34px', padding: '0 12px', borderRadius: '7px', border: 'none',
                      background: keyInput.trim() ? `linear-gradient(135deg, ${model.providerColor}, ${model.providerColor}AA)` : 'rgba(255,255,255,0.05)',
                      color: keyInput.trim() ? '#fff' : 'rgba(255,255,255,0.25)',
                      fontSize: '12px', fontWeight: 700, cursor: keyInput.trim() ? 'pointer' : 'not-allowed',
                      transition: 'all 0.2s', flexShrink: 0,
                      boxShadow: keyInput.trim() ? `0 4px 14px ${model.providerColor}35` : 'none',
                    }}
                  >
                    Save
                  </button>
                </div>

                <p style={{ margin: 0, color: 'rgba(255,255,255,0.25)', fontSize: '10.5px', lineHeight: 1.5 }}>
                  Stored locally in your browser. Never sent to any server.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
export const AIModelPage: React.FC<{ onUseModel?: (model: AIModel) => void }> = ({ onUseModel }) => {
  const [search, setSearch] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('All');
  const [selectedCapability, setSelectedCapability] = useState('All');
  const [selectedModel, setSelectedModel] = useState<AIModel | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'intelligence' | 'speed' | 'cost' | 'name'>('intelligence');
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);

  const filtered = useMemo(() => {
    let list = MODELS.filter(m => {
      const matchSearch = search === '' ||
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.provider.toLowerCase().includes(search.toLowerCase()) ||
        m.tags.some(t => t.toLowerCase().includes(search.toLowerCase())) ||
        m.description.toLowerCase().includes(search.toLowerCase());
      const matchProvider = selectedProvider === 'All' || m.provider === selectedProvider;
      const matchCap = selectedCapability === 'All' ||
        m.capabilities.some(c => c.toLowerCase().includes(selectedCapability.toLowerCase())) ||
        m.tags.some(t => t.toLowerCase().includes(selectedCapability.toLowerCase()));
      const matchFeatured = !showFeaturedOnly || m.featured;
      return matchSearch && matchProvider && matchCap && matchFeatured;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'intelligence') return b.intelligence - a.intelligence;
      if (sortBy === 'speed') {
        const order = { Fast: 0, Medium: 1, Slow: 2 };
        return order[a.speed] - order[b.speed];
      }
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });
    return list;
  }, [search, selectedProvider, selectedCapability, sortBy, showFeaturedOnly]);

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden', height: '100%' }}>

      {/* ── Main content ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* ── Header bar ── */}
        <div style={{
          padding: '16px 20px 12px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          background: 'rgba(4,8,15,0.6)',
          backdropFilter: 'blur(20px)',
          display: 'flex', flexDirection: 'column', gap: '12px',
          flexShrink: 0,
        }}>
          {/* Title row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(0,210,255,0.12)', border: '1px solid rgba(0,210,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="pi pi-microchip-ai" style={{ color: '#00D2FF', fontSize: '15px' }} />
              </div>
              <div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: '15px' }}>AI Model Hub</div>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>{MODELS.length} models available · {filtered.length} shown</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {/* Featured toggle */}
              <button onClick={() => setShowFeaturedOnly(v => !v)}
                style={{ height: '32px', padding: '0 12px', borderRadius: '8px', background: showFeaturedOnly ? 'rgba(255,60,172,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${showFeaturedOnly ? 'rgba(255,60,172,0.4)' : 'rgba(255,255,255,0.08)'}`, color: showFeaturedOnly ? '#FF3CAC' : 'rgba(255,255,255,0.4)', fontSize: '11.5px', fontWeight: showFeaturedOnly ? 700 : 400, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', transition: 'all 0.2s' }}>
                <i className="pi pi-star-fill" style={{ fontSize: '10px' }} /> Featured
              </button>

              {/* View toggle */}
              <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', overflow: 'hidden' }}>
                {(['grid', 'list'] as const).map(v => (
                  <button key={v} onClick={() => setViewMode(v)}
                    style={{ width: '32px', height: '32px', background: viewMode === v ? 'rgba(0,210,255,0.15)' : 'none', border: 'none', cursor: 'pointer', color: viewMode === v ? '#00D2FF' : 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                    <i className={`pi pi-${v === 'grid' ? 'th-large' : 'list'}`} style={{ fontSize: '12px' }} />
                  </button>
                ))}
              </div>

              {/* Sort */}
              <div style={{ position: 'relative' }}>
                <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}
                  style={{ height: '32px', padding: '0 26px 0 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: 'rgba(255,255,255,0.5)', fontSize: '11.5px', outline: 'none', cursor: 'pointer', appearance: 'none' }}>
                  <option value="intelligence" style={{ background: '#08101C' }}>Sort: Intelligence</option>
                  <option value="speed" style={{ background: '#08101C' }}>Sort: Speed</option>
                  <option value="name" style={{ background: '#08101C' }}>Sort: Name</option>
                </select>
                <i className="pi pi-chevron-down" style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', fontSize: '9px', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none' }} />
              </div>
            </div>
          </div>

          {/* ── Search box ── */}
          <div style={{ position: 'relative' }}>
            <i className="pi pi-search" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(0,210,255,0.5)', fontSize: '14px', pointerEvents: 'none', zIndex: 1 }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search models by name, provider, or capability…"
              style={{
                width: '100%', height: '42px',
                background: 'rgba(0,210,255,0.04)',
                border: '1px solid rgba(0,210,255,0.18)',
                borderRadius: '11px',
                color: '#fff', fontSize: '13px',
                paddingLeft: '42px', paddingRight: search ? '40px' : '14px',
                outline: 'none', boxSizing: 'border-box',
                boxShadow: '0 0 0 0 rgba(0,210,255,0)',
                transition: 'all 0.2s',
              }}
              onFocus={e => {
                (e.target as HTMLInputElement).style.borderColor = 'rgba(0,210,255,0.45)';
                (e.target as HTMLInputElement).style.boxShadow = '0 0 0 3px rgba(0,210,255,0.08)';
                (e.target as HTMLInputElement).style.background = 'rgba(0,210,255,0.07)';
              }}
              onBlur={e => {
                (e.target as HTMLInputElement).style.borderColor = 'rgba(0,210,255,0.18)';
                (e.target as HTMLInputElement).style.boxShadow = 'none';
                (e.target as HTMLInputElement).style.background = 'rgba(0,210,255,0.04)';
              }}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.08)', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                <i className="pi pi-times" style={{ fontSize: '9px' }} />
              </button>
            )}
          </div>

          {/* ── Filter pills ── */}
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Provider filter */}
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {PROVIDERS.map(p => (
                <button key={p} onClick={() => setSelectedProvider(p)}
                  style={{ height: '26px', padding: '0 10px', borderRadius: '6px', background: selectedProvider === p ? 'rgba(0,210,255,0.12)' : 'rgba(255,255,255,0.03)', border: `1px solid ${selectedProvider === p ? 'rgba(0,210,255,0.35)' : 'rgba(255,255,255,0.06)'}`, color: selectedProvider === p ? '#00D2FF' : 'rgba(255,255,255,0.35)', fontSize: '11px', fontWeight: selectedProvider === p ? 700 : 400, cursor: 'pointer', transition: 'all 0.15s' }}>
                  {p}
                </button>
              ))}
            </div>

            <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.07)', flexShrink: 0 }} />

            {/* Capability filter */}
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {CAPABILITY_FILTERS.map(c => (
                <button key={c} onClick={() => setSelectedCapability(c)}
                  style={{ height: '26px', padding: '0 10px', borderRadius: '6px', background: selectedCapability === c ? 'rgba(255,60,172,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${selectedCapability === c ? 'rgba(255,60,172,0.3)' : 'rgba(255,255,255,0.06)'}`, color: selectedCapability === c ? '#FF3CAC' : 'rgba(255,255,255,0.35)', fontSize: '11px', fontWeight: selectedCapability === c ? 700 : 400, cursor: 'pointer', transition: 'all 0.15s' }}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Model grid / list ── */}
        <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px' }}>
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', gap: '10px', color: 'rgba(255,255,255,0.2)' }}
              >
                <i className="pi pi-microchip-ai" style={{ fontSize: '32px' }} />
                <span style={{ fontSize: '13px' }}>No models match your search</span>
                <button onClick={() => { setSearch(''); setSelectedProvider('All'); setSelectedCapability('All'); setShowFeaturedOnly(false); }}
                  style={{ marginTop: '4px', background: 'rgba(0,210,255,0.1)', border: '1px solid rgba(0,210,255,0.2)', borderRadius: '8px', color: '#00D2FF', fontSize: '12px', padding: '6px 14px', cursor: 'pointer' }}>
                  Clear filters
                </button>
              </motion.div>
            ) : (
              <motion.div
                layout
                style={{
                  display: viewMode === 'grid'
                    ? 'grid'
                    : 'flex',
                  gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(280px, 1fr))' : undefined,
                  flexDirection: viewMode === 'list' ? 'column' : undefined,
                  gap: '12px',
                }}
              >
                {filtered.map(model => (
                  <ModelCard
                    key={model.id}
                    model={model}
                    selected={selectedModel?.id === model.id}
                    onSelect={() => setSelectedModel(prev => prev?.id === model.id ? null : model)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Selected model detail panel ── */}
      <AnimatePresence>
        {selectedModel && (
          <SelectedPanel
            key={selectedModel.id}
            model={selectedModel}
            onClear={() => setSelectedModel(null)}
            onUse={(m) => onUseModel?.(m)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};