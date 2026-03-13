import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

/* ─────────────────────────────────────────────
   TYPES
───────────────────────────────────────────── */
export interface PlaygroundModel {
  id: string;
  name: string;
  provider: string;
  providerColor: string;
  providerLogo: string;
  description: string;
  contextWindow: string;
  capabilities: string[];
  intelligence: number;
  costPer1k: string;
  speed: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  streaming?: boolean;
}

/* ─────────────────────────────────────────────
   SIMULATED AI RESPONSES
───────────────────────────────────────────── */
const PROMPT_STARTERS = [
  { label: 'Write a function', icon: 'pi pi-code', prompt: 'Write a TypeScript function that debounces async calls with a configurable delay.' },
  { label: 'Explain a concept', icon: 'pi pi-book', prompt: 'Explain how transformer attention mechanisms work in simple terms.' },
  { label: 'Review my code', icon: 'pi pi-search', prompt: 'Review this code for bugs and improvements:\n\nfunction fetchData(url) {\n  fetch(url).then(r => r.json()).then(data => console.log(data));\n}' },
  { label: 'Generate an API', icon: 'pi pi-bolt', prompt: 'Design a RESTful API schema for a task management application with teams and permissions.' },
];

const AI_RESPONSES: Record<string, string> = {
  default: `I'm ready to help! I'm **{model}** — feel free to ask me anything. I can help you with:

- **Code generation** — write, debug, and refactor code in any language
- **Architecture advice** — design patterns, system design, API schemas
- **Explanations** — break down complex concepts into simple terms
- **Analysis** — review your code, data, or requirements

What would you like to work on?`,
  code: `Here's a TypeScript implementation with proper error handling and type safety:

\`\`\`typescript
function debounceAsync<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  delay: number = 300
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let resolveRef: ((value: ReturnType<T>) => void) | null = null;

  return (...args: Parameters<T>): Promise<ReturnType<T>> => {
    return new Promise((resolve) => {
      if (timer) clearTimeout(timer);
      resolveRef = resolve;
      timer = setTimeout(async () => {
        const result = await fn(...args);
        resolveRef?.(result);
      }, delay);
    });
  };
}
\`\`\`

**Usage:**
\`\`\`typescript
const debouncedSearch = debounceAsync(async (query: string) => {
  const response = await fetch(\`/api/search?q=\${query}\`);
  return response.json();
}, 400);
\`\`\`

This implementation handles concurrent calls by cancelling the previous pending request. Each new call resets the timer and the latest resolve reference.`,
  explain: `## Transformer Attention Mechanisms

Think of attention like a **spotlight** that can focus on multiple things at once.

### The Core Idea
When processing a word, the model asks three questions about every other word:
- **Query (Q):** "What am I looking for?"
- **Key (K):** "What do I represent?"
- **Value (V):** "What information do I carry?"

### How It Works

\`\`\`
Attention(Q, K, V) = softmax(QK^T / √d_k) × V
\`\`\`

1. **Compute similarity** — Multiply Q × K for every pair of words
2. **Scale** — Divide by √dimension to prevent gradient vanishing
3. **Softmax** — Convert scores to probabilities (sum = 1)
4. **Weighted sum** — Multiply by V to get the context-aware output

### Why It Matters
Unlike RNNs that process words sequentially, attention lets every word directly "see" every other word — enabling **parallel processing** and capturing **long-range dependencies** effortlessly.

*Multi-head attention* runs this process multiple times in parallel with different learned projections, letting the model capture multiple types of relationships simultaneously.`,
  review: `## Code Review

I found **3 issues** in your code:

### 🔴 Critical — Unhandled Promise Rejection
\`\`\`typescript
// ❌ Before
function fetchData(url) {
  fetch(url).then(r => r.json()).then(data => console.log(data));
}

// ✅ After
async function fetchData<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(\`HTTP \${response.status}: \${response.statusText}\`);
    return await response.json() as T;
  } catch (error) {
    console.error('fetchData failed:', error);
    return null;
  }
}
\`\`\`

### 🟠 Warning — No Type Safety
The original has implicit \`any\` types. The fix adds proper generics.

### 🟡 Suggestion — Return the data
\`console.log\` is fine for debugging but callers probably want the data back.

**Summary:** The main risk is silent failures — if the network request fails, nothing happens and the error is swallowed.`,
  api: `## Task Management API Design

### Core Resources

\`\`\`yaml
/api/v1/
  workspaces/           # Top-level org container
    {id}/teams/         # Team scoping
    {id}/projects/      # Project grouping
    {id}/tasks/         # Task CRUD
    {id}/members/       # Workspace members
\`\`\`

### Key Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | \`/tasks?assignee=me&status=open\` | Filtered task list |
| POST | \`/tasks\` | Create task |
| PATCH | \`/tasks/{id}\` | Partial update |
| POST | \`/tasks/{id}/assign\` | Assign to user |
| GET | \`/teams/{id}/permissions\` | Permission matrix |

### Permission Model
\`\`\`json
{
  "roles": ["owner", "admin", "member", "viewer"],
  "permissions": {
    "tasks:create": ["owner", "admin", "member"],
    "tasks:delete": ["owner", "admin"],
    "members:invite": ["owner", "admin"]
  }
}
\`\`\`

Use **JWT + refresh tokens** for auth with role claims embedded in the token payload.`,
};

const pickResponse = (input: string, modelName: string): string => {
  const lower = input.toLowerCase();
  let response = AI_RESPONSES.default;
  if (lower.includes('function') || lower.includes('code') || lower.includes('typescript') || lower.includes('debounce')) response = AI_RESPONSES.code;
  else if (lower.includes('explain') || lower.includes('attention') || lower.includes('transformer')) response = AI_RESPONSES.explain;
  else if (lower.includes('review')) response = AI_RESPONSES.review;
  else if (lower.includes('api') || lower.includes('design') || lower.includes('schema')) response = AI_RESPONSES.api;
  return response.replace('{model}', modelName);
};

/* ─────────────────────────────────────────────
   MARKDOWN-LITE RENDERER
───────────────────────────────────────────── */
const renderMarkdown = (text: string): React.ReactNode[] => {
  const lines = text.split('\n');
  const result: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    // code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) { codeLines.push(lines[i]); i++; }
      result.push(
        <div key={i} style={{ borderRadius: '8px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', margin: '8px 0' }}>
          {lang && <div style={{ padding: '5px 12px', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.3)', fontSize: '10.5px', fontFamily: 'monospace' }}>{lang}</div>}
          <pre style={{ margin: 0, padding: '12px', color: '#A8D8FF', fontSize: '12px', fontFamily: 'monospace', overflowX: 'auto', lineHeight: 1.6 }}>{codeLines.join('\n')}</pre>
        </div>
      );
    }
    // h2
    else if (line.startsWith('## ')) {
      result.push(<div key={i} style={{ color: '#fff', fontSize: '14px', fontWeight: 800, margin: '12px 0 6px', paddingBottom: '4px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>{line.slice(3)}</div>);
    }
    // h3
    else if (line.startsWith('### ')) {
      result.push(<div key={i} style={{ color: 'rgba(255,255,255,0.85)', fontSize: '12.5px', fontWeight: 700, margin: '10px 0 4px' }}>{line.slice(4)}</div>);
    }
    // table row
    else if (line.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!lines[i].match(/^\|[-| ]+\|$/)) {
          rows.push(lines[i].split('|').filter(c => c.trim() !== '').map(c => c.trim()));
        }
        i++;
      }
      result.push(
        <div key={`table-${i}`} style={{ overflowX: 'auto', margin: '8px 0' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '12px' }}>
            {rows.map((row, ri) => (
              <tr key={ri} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {row.map((cell, ci) => (
                  ri === 0
                    ? <th key={ci} style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.6)', fontWeight: 700, textAlign: 'left' }}>{cell}</th>
                    : <td key={ci} style={{ padding: '6px 12px', color: 'rgba(255,255,255,0.55)', fontFamily: cell.startsWith('`') ? 'monospace' : 'inherit' }}>{cell.replace(/`/g, '')}</td>
                ))}
              </tr>
            ))}
          </table>
        </div>
      );
      continue;
    }
    // bullet
    else if (line.match(/^- /)) {
      result.push(
        <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', margin: '2px 0', paddingLeft: '4px' }}>
          <span style={{ color: 'rgba(255,255,255,0.25)', marginTop: '6px', flexShrink: 0, fontSize: '8px' }}>●</span>
          <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', lineHeight: 1.55 }} dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.+?)\*\*/g, '<strong style="color:#fff">$1</strong>').replace(/`(.+?)`/g, '<code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:3px;font-family:monospace;font-size:11.5px">$1</code>') }} />
        </div>
      );
    }
    // empty line
    else if (line.trim() === '') {
      result.push(<div key={i} style={{ height: '6px' }} />);
    }
    // normal paragraph
    else {
      result.push(
        <p key={i} style={{ margin: '2px 0', color: 'rgba(255,255,255,0.75)', fontSize: '13px', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.+?)\*\*/g, '<strong style="color:#fff">$1</strong>').replace(/`(.+?)`/g, '<code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:3px;font-family:monospace;font-size:11.5px">$1</code>') }} />
      );
    }
    i++;
  }
  return result;
};

/* ─────────────────────────────────────────────
   TYPING INDICATOR
───────────────────────────────────────────── */
const TypingDots: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '4px 0' }}>
    {[0, 1, 2].map(i => (
      <motion.div key={i}
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
        style={{ width: '6px', height: '6px', borderRadius: '50%', background: color }}
      />
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   MESSAGE BUBBLE
───────────────────────────────────────────── */
const MessageBubble: React.FC<{ msg: Message; providerColor: string; modelName: string; providerLogo: string }> = ({ msg, providerColor, modelName, providerLogo }) => {
  const isUser = msg.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexDirection: isUser ? 'row-reverse' : 'row' }}
    >
      {/* Avatar */}
      <div style={{
        width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0,
        background: isUser
          ? 'linear-gradient(135deg, #FF6B35, #FF3CAC)'
          : `${providerColor}22`,
        border: isUser ? 'none' : `1px solid ${providerColor}35`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: isUser ? '0 4px 12px rgba(255,60,172,0.25)' : `0 0 12px ${providerColor}20`,
      }}>
        {isUser
          ? <i className="pi pi-user" style={{ color: '#fff', fontSize: '12px' }} />
          : <i className={providerLogo} style={{ color: providerColor, fontSize: '12px' }} />}
      </div>

      {/* Bubble */}
      <div style={{ maxWidth: '72%', display: 'flex', flexDirection: 'column', gap: '3px', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
        <div style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.3)', marginBottom: '2px' }}>
          {isUser ? 'You' : modelName}
        </div>
        <div style={{
          padding: '10px 14px', borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
          background: isUser
            ? 'linear-gradient(135deg, rgba(255,107,53,0.2), rgba(255,60,172,0.15))'
            : 'rgba(255,255,255,0.04)',
          border: isUser
            ? '1px solid rgba(255,107,53,0.25)'
            : `1px solid ${providerColor}18`,
        }}>
          {msg.streaming
            ? <TypingDots color={providerColor} />
            : isUser
              ? <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)', fontSize: '13px', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{msg.content}</p>
              : <div>{renderMarkdown(msg.content)}</div>
          }
        </div>
        <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.15)' }}>
          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
interface ModelPlaygroundPageProps {
  model: PlaygroundModel | null;
  onBack: () => void;
}

export const ModelPlaygroundPage: React.FC<ModelPlaygroundPageProps> = ({ model, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful AI assistant for developers using the InnoScript portal.');
  const [showSettings, setShowSettings] = useState(false);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Welcome message on mount / model change
  useEffect(() => {
    if (!model) return;
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: AI_RESPONSES.default.replace('{model}', model.name),
      timestamp: new Date(),
    }]);
  }, [model?.id]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || isThinking || !model) return;
    setInput('');

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content, timestamp: new Date() };
    const thinkingMsg: Message = { id: 'thinking', role: 'assistant', content: '', timestamp: new Date(), streaming: true };

    setMessages(prev => [...prev, userMsg, thinkingMsg]);
    setIsThinking(true);

    await new Promise(r => setTimeout(r, 900 + Math.random() * 800));

    const aiContent = pickResponse(content, model.name);
    setMessages(prev => prev.map(m => m.id === 'thinking'
      ? { ...m, id: Date.now().toString() + '_ai', content: aiContent, streaming: false }
      : m
    ));
    setIsThinking(false);
  };

  const clearChat = () => {
    if (!model) return;
    setMessages([{
      id: 'welcome-' + Date.now(),
      role: 'assistant',
      content: AI_RESPONSES.default.replace('{model}', model.name),
      timestamp: new Date(),
    }]);
  };

  if (!model) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '14px', color: 'rgba(255,255,255,0.2)' }}>
        <i className="pi pi-microchip-ai" style={{ fontSize: '40px' }} />
        <div style={{ fontSize: '14px' }}>No model selected</div>
        <button onClick={onBack} style={{ background: 'rgba(0,210,255,0.1)', border: '1px solid rgba(0,210,255,0.25)', borderRadius: '9px', color: '#00D2FF', padding: '8px 18px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
          ← Go back to AI Model Hub
        </button>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>

      {/* ── Header ── */}
      <div style={{
        padding: '10px 18px', flexShrink: 0,
        background: 'rgba(4,8,15,0.7)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', alignItems: 'center', gap: '12px',
      }}>
        {/* Back button */}
        <button onClick={onBack} style={{
          height: '32px', padding: '0 12px', borderRadius: '8px',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          color: 'rgba(255,255,255,0.5)', fontSize: '12px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s', flexShrink: 0,
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#fff'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.18)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.5)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; }}
        >
          <i className="pi pi-arrow-left" style={{ fontSize: '11px' }} />
          AI Models
        </button>

        <div style={{ width: '1px', height: '22px', background: 'rgba(255,255,255,0.07)', flexShrink: 0 }} />

        {/* Model identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flex: 1, minWidth: 0 }}>
          <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: `${model.providerColor}18`, border: `1px solid ${model.providerColor}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <i className={model.providerLogo} style={{ color: model.providerColor, fontSize: '13px' }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#fff', fontSize: '13.5px', fontWeight: 700 }}>{model.name}</span>
              <span style={{ background: `${model.providerColor}18`, border: `1px solid ${model.providerColor}30`, color: model.providerColor, fontSize: '9.5px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px' }}>{model.provider}</span>
            </div>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px' }}>
              {model.contextWindow} context · {model.speed} · {model.costPer1k}/1K tokens
            </div>
          </div>
        </div>

        {/* Right actions */}
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          {/* Settings toggle */}
          <button onClick={() => setShowSettings(v => !v)} style={{
            height: '32px', padding: '0 12px', borderRadius: '8px',
            background: showSettings ? `${model.providerColor}15` : 'rgba(255,255,255,0.04)',
            border: `1px solid ${showSettings ? model.providerColor + '35' : 'rgba(255,255,255,0.08)'}`,
            color: showSettings ? model.providerColor : 'rgba(255,255,255,0.45)',
            fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s',
          }}>
            <i className="pi pi-sliders-h" style={{ fontSize: '11px' }} /> Settings
          </button>

          {/* Clear chat */}
          <button onClick={clearChat} style={{
            height: '32px', width: '32px', borderRadius: '8px',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            color: 'rgba(255,255,255,0.35)', fontSize: '12px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#FF4444'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,68,68,0.3)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.35)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; }}
            title="Clear chat"
          >
            <i className="pi pi-trash" style={{ fontSize: '12px' }} />
          </button>

          {/* Live status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0 10px', height: '32px', background: 'rgba(0,212,100,0.06)', border: '1px solid rgba(0,212,100,0.18)', borderRadius: '8px' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00D464', boxShadow: '0 0 6px #00D464', display: 'inline-block' }} />
            <span style={{ color: 'rgba(0,212,100,0.8)', fontSize: '11px', fontWeight: 600 }}>Live</span>
          </div>
        </div>
      </div>

      {/* ── Body: chat + settings ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Chat area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Messages */}
          <div style={{ flex: 1, overflow: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Prompt starters — only show when just welcome message */}
            {messages.length <= 1 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', marginBottom: '8px' }}
              >
                {PROMPT_STARTERS.map(ps => (
                  <button key={ps.label} onClick={() => sendMessage(ps.prompt)} style={{
                    padding: '12px 14px', borderRadius: '11px', textAlign: 'left',
                    background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)',
                    cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'flex-start', gap: '9px',
                  }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = `${model.providerColor}10`; (e.currentTarget as HTMLButtonElement).style.borderColor = `${model.providerColor}30`; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.025)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.06)'; }}
                  >
                    <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: `${model.providerColor}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <i className={ps.icon} style={{ color: model.providerColor, fontSize: '11px' }} />
                    </div>
                    <div>
                      <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 600 }}>{ps.label}</div>
                      <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '160px' }}>
                        {ps.prompt.slice(0, 50)}…
                      </div>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}

            {messages.map(msg => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                providerColor={model.providerColor}
                modelName={model.name}
                providerLogo={model.providerLogo}
              />
            ))}
            <div ref={bottomRef} />
          </div>

          {/* ── Input box ── */}
          <div style={{
            padding: '12px 20px 16px', flexShrink: 0,
            background: 'rgba(4,8,15,0.5)',
            borderTop: '1px solid rgba(255,255,255,0.05)',
          }}>
            <div style={{
              display: 'flex', gap: '10px', alignItems: 'flex-end',
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid rgba(${model.providerColor === '#10A37F' ? '16,163,127' : '255,255,255'},0.12)`,
              borderRadius: '13px', padding: '10px 12px',
              transition: 'border-color 0.2s',
            }}
              onFocusCapture={e => (e.currentTarget as HTMLDivElement).style.borderColor = `${model.providerColor}45`}
              onBlurCapture={e => (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.12)'}
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
                }}
                placeholder={`Message ${model.name}… (Enter to send, Shift+Enter for new line)`}
                rows={1}
                style={{
                  flex: 1, background: 'none', border: 'none', outline: 'none',
                  color: '#fff', fontSize: '13.5px', resize: 'none', lineHeight: 1.55,
                  fontFamily: 'inherit', minHeight: '22px', maxHeight: '120px', overflow: 'auto',
                }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isThinking}
                style={{
                  width: '34px', height: '34px', borderRadius: '9px', border: 'none', flexShrink: 0,
                  background: input.trim() && !isThinking
                    ? `linear-gradient(135deg, ${model.providerColor}, ${model.providerColor}BB)`
                    : 'rgba(255,255,255,0.06)',
                  color: input.trim() && !isThinking ? '#fff' : 'rgba(255,255,255,0.2)',
                  cursor: input.trim() && !isThinking ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s',
                  boxShadow: input.trim() && !isThinking ? `0 4px 14px ${model.providerColor}40` : 'none',
                }}
              >
                {isThinking
                  ? <i className="pi pi-spin pi-spinner" style={{ fontSize: '13px' }} />
                  : <i className="pi pi-send" style={{ fontSize: '12px' }} />}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', paddingLeft: '2px' }}>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10.5px' }}>
                {isThinking ? `${model.name} is thinking…` : 'Enter ↵ to send · Shift+Enter for new line'}
              </span>
              <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '10.5px' }}>
                {input.length > 0 ? `${input.length} chars` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* ── Settings panel ── */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ borderLeft: '1px solid rgba(255,255,255,0.06)', background: 'rgba(4,8,15,0.8)', overflow: 'hidden', flexShrink: 0 }}
            >
              <div style={{ width: 260, display: 'flex', flexDirection: 'column', gap: '0', height: '100%', overflow: 'auto' }}>
                <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Model Settings</span>
                </div>
                <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  {/* System prompt */}
                  <div>
                    <label style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>System Prompt</label>
                    <textarea value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)} rows={4}
                      style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: 'rgba(255,255,255,0.7)', fontSize: '11.5px', padding: '8px 10px', outline: 'none', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }} />
                  </div>

                  {/* Temperature */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <label style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px', fontWeight: 600 }}>Temperature</label>
                      <span style={{ color: model.providerColor, fontSize: '11px', fontWeight: 700 }}>{temperature.toFixed(1)}</span>
                    </div>
                    <input type="range" min={0} max={2} step={0.1} value={temperature} onChange={e => setTemperature(parseFloat(e.target.value))}
                      style={{ width: '100%', accentColor: model.providerColor, cursor: 'pointer' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                      <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '9.5px' }}>Precise</span>
                      <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '9.5px' }}>Creative</span>
                    </div>
                  </div>

                  {/* Max tokens */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <label style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px', fontWeight: 600 }}>Max Tokens</label>
                      <span style={{ color: model.providerColor, fontSize: '11px', fontWeight: 700 }}>{maxTokens.toLocaleString()}</span>
                    </div>
                    <input type="range" min={256} max={8192} step={256} value={maxTokens} onChange={e => setMaxTokens(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: model.providerColor, cursor: 'pointer' }} />
                  </div>

                  {/* Model info */}
                  <div style={{ padding: '12px', borderRadius: '10px', background: `${model.providerColor}0a`, border: `1px solid ${model.providerColor}20` }}>
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px', marginBottom: '8px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Active Model</div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: `${model.providerColor}18`, border: `1px solid ${model.providerColor}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <i className={model.providerLogo} style={{ color: model.providerColor, fontSize: '11px' }} />
                      </div>
                      <div>
                        <div style={{ color: '#fff', fontSize: '12px', fontWeight: 700 }}>{model.name}</div>
                        <div style={{ color: model.providerColor, fontSize: '10px' }}>{model.provider}</div>
                      </div>
                    </div>
                    <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {[
                        { k: 'Context', v: model.contextWindow },
                        { k: 'Speed', v: model.speed },
                        { k: 'Cost', v: `${model.costPer1k}/1K` },
                      ].map(r => (
                        <div key={r.k} style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>{r.k}</span>
                          <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '11px', fontWeight: 600 }}>{r.v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Change model button */}
                  <button onClick={onBack} style={{
                    width: '100%', height: '34px', borderRadius: '8px',
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                    color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = `${model.providerColor}35`; (e.currentTarget as HTMLButtonElement).style.color = model.providerColor; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.5)'; }}
                  >
                    <i className="pi pi-refresh" style={{ fontSize: '11px' }} />
                    Change Model
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
