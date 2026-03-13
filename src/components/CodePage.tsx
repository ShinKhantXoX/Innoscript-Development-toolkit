import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

/* ─────────── TYPES ─────────── */
type Language = 'javascript' | 'typescript' | 'python' | 'html' | 'css' | 'json' | 'bash';

interface Tab {
  id: string;
  name: string;
  language: Language;
  content: string;
  modified?: boolean;
}

interface OutputLine {
  type: 'log' | 'error' | 'warn' | 'info' | 'system';
  text: string;
  time: string;
}

/* ─────────── STARTER CODE ─────────── */
const STARTER_CODE: Record<Language, string> = {
  javascript: `// Welcome to InnoScript Code Editor
// JavaScript — v18.0

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Generate first 10 Fibonacci numbers
const sequence = Array.from({ length: 10 }, (_, i) => fibonacci(i));
console.log('Fibonacci sequence:', sequence);

// Async example
async function fetchData(url) {
  try {
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Fetch failed:', error.message);
  }
}

// Arrow function + destructuring
const processUser = ({ name, age, role = 'user' }) => {
  return \`User: \${name}, Age: \${age}, Role: \${role}\`;
};

const user = { name: 'Alex', age: 28 };
console.log(processUser(user));`,

  typescript: `// TypeScript — Strict Mode
interface Developer {
  id: number;
  name: string;
  skills: string[];
  level: 'junior' | 'mid' | 'senior';
}

type ApiResponse<T> = {
  data: T;
  status: number;
  message: string;
};

class TeamManager {
  private developers: Developer[] = [];

  addDeveloper(dev: Developer): void {
    this.developers.push(dev);
    console.log(\`Added \${dev.name} to the team.\`);
  }

  getSeniors(): Developer[] {
    return this.developers.filter(d => d.level === 'senior');
  }

  getSkillMatrix(): Record<string, string[]> {
    return this.developers.reduce((acc, dev) => {
      acc[dev.name] = dev.skills;
      return acc;
    }, {} as Record<string, string[]>);
  }
}

const manager = new TeamManager();
manager.addDeveloper({ id: 1, name: 'Alice', skills: ['React', 'Node'], level: 'senior' });
manager.addDeveloper({ id: 2, name: 'Bob',   skills: ['Python', 'ML'],  level: 'mid' });
console.log('Seniors:', manager.getSeniors());`,

  python: `# Python 3.11 — InnoScript Editor
from typing import Optional, Generator
from dataclasses import dataclass, field
import json

@dataclass
class Config:
    name: str
    version: str = "1.0.0"
    tags: list[str] = field(default_factory=list)
    metadata: dict = field(default_factory=dict)

    def to_json(self) -> str:
        return json.dumps({
            "name": self.name,
            "version": self.version,
            "tags": self.tags,
            "metadata": self.metadata,
        }, indent=2)


def fibonacci_gen(n: int) -> Generator[int, None, None]:
    """Yields first n Fibonacci numbers."""
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b


def find_primes(limit: int) -> list[int]:
    """Sieve of Eratosthenes."""
    sieve = [True] * (limit + 1)
    sieve[0] = sieve[1] = False
    for i in range(2, int(limit**0.5) + 1):
        if sieve[i]:
            for j in range(i * i, limit + 1, i):
                sieve[j] = False
    return [i for i, v in enumerate(sieve) if v]


cfg = Config(name="innoscript", tags=["dev", "tools"])
print(cfg.to_json())

fibs = list(fibonacci_gen(10))
print(f"Fibonacci: {fibs}")

primes = find_primes(50)
print(f"Primes up to 50: {primes}")`,

  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>InnoScript UI</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      background: #04080F;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
    }
    .card {
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px;
      padding: 32px;
      max-width: 400px;
      width: 100%;
    }
    h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 8px; }
    p  { color: rgba(255,255,255,0.5); font-size: 14px; line-height: 1.6; }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 20px;
      padding: 10px 22px;
      background: linear-gradient(135deg, #FF6B35, #FF3CAC);
      border: none;
      border-radius: 10px;
      color: #fff;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>Hello, InnoScript!</h1>
    <p>A modern developer portal for all your tools, automation, and AI integrations.</p>
    <button class="btn">Get Started →</button>
  </div>
</body>
</html>`,

  css: `/* InnoScript Design Tokens — CSS Custom Properties */

:root {
  /* Brand gradient */
  --gradient-primary:   linear-gradient(135deg, #FF6B35, #FF3CAC, #784BA0, #00D2FF);
  --gradient-secondary: linear-gradient(135deg, #FF3CAC, #784BA0);

  /* Color palette */
  --color-orange:  #FF6B35;
  --color-magenta: #FF3CAC;
  --color-purple:  #784BA0;
  --color-cyan:    #00D2FF;
  --color-green:   #00E5A0;
  --color-red:     #FF2D2D;

  /* Surfaces */
  --surface-bg:       #04080F;
  --surface-panel:    rgba(255,255,255,0.025);
  --surface-hover:    rgba(255,255,255,0.04);
  --surface-border:   rgba(255,255,255,0.07);

  /* Typography */
  --font-body:   'Inter', system-ui, sans-serif;
  --font-mono:   'JetBrains Mono', 'Fira Code', monospace;

  /* Spacing scale */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 20px; --space-6: 24px;

  /* Radius */
  --radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px;

  /* Shadows */
  --shadow-glow-orange:  0 0 24px rgba(255,107,53,0.25);
  --shadow-glow-magenta: 0 0 24px rgba(255,60,172,0.25);
}

/* Glassmorphism card */
.glass-card {
  background: var(--surface-panel);
  border: 1px solid var(--surface-border);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}`,

  json: `{
  "project": {
    "name": "innoscript-portal",
    "version": "2.0.0",
    "description": "InnoScript Development Toolkits Portal",
    "license": "MIT"
  },
  "features": [
    "Code Editor",
    "UI Generator",
    "API Builder",
    "Deploy Engine",
    "AI Model Hub",
    "DataHub",
    "Pen Test Tools",
    "Secure Vault"
  ],
  "tech_stack": {
    "frontend": ["React 18", "TypeScript", "Vite", "Tailwind CSS v4"],
    "ui": ["PrimeReact", "Motion"],
    "ai": ["OpenAI GPT-4o", "Claude 3.5", "Gemini 1.5"]
  },
  "build": {
    "node": ">=18.0.0",
    "packageManager": "pnpm",
    "outputDir": "dist",
    "minify": true,
    "sourcemaps": false
  },
  "api": {
    "baseUrl": "https://api.innoscript.dev",
    "version": "v2",
    "timeout": 30000,
    "retries": 3
  }
}`,

  bash: `#!/usr/bin/env bash
# InnoScript Deploy Script
# Usage: ./deploy.sh [env] [--dry-run]

set -euo pipefail

ENV=\${1:-"staging"}
DRY_RUN=\${2:-""}
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BUILD_DIR="./dist"
LOG_FILE="./logs/deploy_\${TIMESTAMP}.log"

log()  { echo "[$(date +'%H:%M:%S')] INFO  $*" | tee -a "$LOG_FILE"; }
warn() { echo "[$(date +'%H:%M:%S')] WARN  $*" | tee -a "$LOG_FILE"; }
err()  { echo "[$(date +'%H:%M:%S')] ERROR $*" | tee -a "$LOG_FILE"; exit 1; }

log "Starting deployment to: $ENV"
log "Timestamp: $TIMESTAMP"

# Validate environment
case "$ENV" in
  staging|production|preview) log "Target environment: $ENV" ;;
  *) err "Unknown environment: $ENV. Use staging|production|preview" ;;
esac

# Install dependencies
log "Installing dependencies..."
pnpm install --frozen-lockfile

# Run tests
log "Running test suite..."
pnpm test --run || err "Tests failed — aborting deploy"

# Build
log "Building for $ENV..."
NODE_ENV=$ENV pnpm build

if [[ "$DRY_RUN" == "--dry-run" ]]; then
  warn "Dry-run mode — skipping upload."
  exit 0
fi

# Upload
log "Uploading to CDN..."
aws s3 sync "$BUILD_DIR" "s3://innoscript-$ENV" --delete

log "Deploy complete! Environment: $ENV"`,
};

/* ─────────── SYNTAX HIGHLIGHT (lightweight) ─────────── */
const TOKEN_PATTERNS: Record<Language, Array<[RegExp, string]>> = {
  javascript: [
    [/(\/\/.*$)/gm, 'comment'],
    [/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g, 'string'],
    [/\b(const|let|var|function|async|await|return|if|else|for|while|try|catch|class|new|import|export|from|default|typeof|instanceof)\b/g, 'keyword'],
    [/\b(true|false|null|undefined|NaN|Infinity)\b/g, 'literal'],
    [/\b(\d+\.?\d*)\b/g, 'number'],
    [/\b([A-Z][a-zA-Z0-9]*)\b/g, 'type'],
  ],
  typescript: [
    [/(\/\/.*$)/gm, 'comment'],
    [/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g, 'string'],
    [/\b(const|let|var|function|async|await|return|if|else|for|while|try|catch|class|new|import|export|from|default|typeof|instanceof|interface|type|extends|implements|readonly|private|public|protected|void|never|any|unknown|as|in)\b/g, 'keyword'],
    [/\b(true|false|null|undefined)\b/g, 'literal'],
    [/\b(\d+\.?\d*)\b/g, 'number'],
    [/\b([A-Z][a-zA-Z0-9]*)\b/g, 'type'],
  ],
  python: [
    [/(#.*$)/gm, 'comment'],
    [/("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, 'string'],
    [/\b(def|class|import|from|return|if|elif|else|for|while|try|except|finally|with|as|and|or|not|in|is|lambda|yield|async|await|pass|break|continue|raise|del|global|nonlocal)\b/g, 'keyword'],
    [/\b(True|False|None|self|cls)\b/g, 'literal'],
    [/\b(\d+\.?\d*)\b/g, 'number'],
    [/\b([A-Z][a-zA-Z0-9]*)\b/g, 'type'],
    [/@\w+/g, 'decorator'],
  ],
  html: [
    [/(&lt;!--[\s\S]*?--&gt;)/g, 'comment'],
    [/(&lt;\/?[a-zA-Z][a-zA-Z0-9]*)/g, 'keyword'],
    [/(\/?&gt;)/g, 'keyword'],
    [/([\w-]+=)/g, 'attribute'],
    [/("(?:[^"\\]|\\.)*")/g, 'string'],
  ],
  css: [
    [/(\/\*[\s\S]*?\*\/)/g, 'comment'],
    [/([.#]?[a-zA-Z][\w-]*\s*\{)/g, 'keyword'],
    [/(--[\w-]+)/g, 'variable'],
    [/(:\s*[^;{]+)/g, 'value'],
    [/(["'](?:[^"'\\]|\\.)*["'])/g, 'string'],
    [/\b(\d+\.?\d*(?:px|em|rem|vh|vw|%|deg|s|ms)?)\b/g, 'number'],
  ],
  json: [
    [/("(?:[^"\\]|\\.)*"\s*:)/g, 'keyword'],
    [/:\s*("(?:[^"\\]|\\.)*")/g, 'string'],
    [/\b(true|false|null)\b/g, 'literal'],
    [/\b(\d+\.?\d*)\b/g, 'number'],
  ],
  bash: [
    [/(#.*$)/gm, 'comment'],
    [/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, 'string'],
    [/\b(if|then|else|elif|fi|for|while|do|done|case|esac|function|return|exit|echo|set|export|local|readonly|shift|source)\b/g, 'keyword'],
    [/\$\{?[\w@#?*!-]+\}?/g, 'variable'],
    [/\b(\d+)\b/g, 'number'],
  ],
};

const TOKEN_COLORS: Record<string, string> = {
  comment:   '#6A737D',
  string:    '#9ECE6A',
  keyword:   '#BB9AF7',
  literal:   '#FF9E64',
  number:    '#F7768E',
  type:      '#7DCFFF',
  attribute: '#73DACA',
  variable:  '#E0AF68',
  decorator: '#FF9E64',
  value:     '#C0CAF5',
};

function highlightCode(code: string, lang: Language): React.ReactNode[] {
  // Escape HTML
  const esc = (s: string) => s
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const lines = code.split('\n');
  return lines.map((line, li) => {
    // We'll do a simple non-overlapping pass
    const patterns = TOKEN_PATTERNS[lang] ?? [];
    let nodes: React.ReactNode[] = [];
    let remaining = esc(line);
    let key = 0;

    // Build a list of matches with positions
    type Match = { start: number; end: number; color: string; text: string };
    const matches: Match[] = [];

    for (const [rx, tokenType] of patterns) {
      const color = TOKEN_COLORS[tokenType] ?? '#C0CAF5';
      const globalRx = new RegExp(rx.source, rx.flags.includes('g') ? rx.flags : rx.flags + 'g');
      let m: RegExpExecArray | null;
      while ((m = globalRx.exec(remaining)) !== null) {
        // avoid zero-length
        if (m[0].length === 0) { globalRx.lastIndex++; continue; }
        matches.push({ start: m.index, end: m.index + m[0].length, color, text: m[0] });
      }
    }

    // Sort and remove overlaps
    matches.sort((a, b) => a.start - b.start);
    const filtered: Match[] = [];
    let cursor = 0;
    for (const m of matches) {
      if (m.start >= cursor) { filtered.push(m); cursor = m.end; }
    }

    // Build nodes
    let pos = 0;
    for (const m of filtered) {
      if (m.start > pos) nodes.push(<span key={key++} style={{ color: '#C0CAF5' }} dangerouslySetInnerHTML={{ __html: remaining.slice(pos, m.start) }} />);
      nodes.push(<span key={key++} style={{ color: m.color }} dangerouslySetInnerHTML={{ __html: m.text }} />);
      pos = m.end;
    }
    if (pos < remaining.length) nodes.push(<span key={key++} style={{ color: '#C0CAF5' }} dangerouslySetInnerHTML={{ __html: remaining.slice(pos) }} />);

    return (
      <div key={li} style={{ display: 'flex', minHeight: '20px' }}>
        <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: '12px', minWidth: '36px', paddingRight: '16px', textAlign: 'right', userSelect: 'none', fontFamily: 'JetBrains Mono, Fira Code, monospace', lineHeight: '20px' }}>
          {li + 1}
        </span>
        <span style={{ flex: 1, fontFamily: 'JetBrains Mono, Fira Code, monospace', fontSize: '13px', lineHeight: '20px', whiteSpace: 'pre' }}>
          {nodes}
        </span>
      </div>
    );
  });
}

/* ─────────── LANGUAGE CONFIG ─────────── */
const LANG_CONFIG: Record<Language, { label: string; ext: string; color: string }> = {
  javascript: { label: 'JavaScript', ext: 'js',   color: '#F7DF1E' },
  typescript: { label: 'TypeScript', ext: 'ts',   color: '#3178C6' },
  python:     { label: 'Python',     ext: 'py',   color: '#3776AB' },
  html:       { label: 'HTML',       ext: 'html', color: '#E34F26' },
  css:        { label: 'CSS',        ext: 'css',  color: '#1572B6' },
  json:       { label: 'JSON',       ext: 'json', color: '#00E5A0' },
  bash:       { label: 'Bash',       ext: 'sh',   color: '#89E051' },
};

const INITIAL_TABS: Tab[] = [
  { id: '1', name: 'main.ts',    language: 'typescript',  content: STARTER_CODE.typescript },
  { id: '2', name: 'utils.js',   language: 'javascript',  content: STARTER_CODE.javascript },
  { id: '3', name: 'deploy.sh',  language: 'bash',        content: STARTER_CODE.bash },
];

/* ─────────── SIMULATED OUTPUTS ─────────── */
const MOCK_OUTPUTS: Record<Language, OutputLine[]> = {
  javascript: [
    { type: 'system', text: '▶ Running main.js with Node.js v18.0.0', time: '' },
    { type: 'log',    text: 'Fibonacci sequence: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]', time: '' },
    { type: 'log',    text: 'User: Alex, Age: 28, Role: user', time: '' },
    { type: 'system', text: '✓ Process exited with code 0 (12ms)', time: '' },
  ],
  typescript: [
    { type: 'system', text: '▶ Compiling TypeScript...', time: '' },
    { type: 'info',   text: 'tsc: No type errors found', time: '' },
    { type: 'log',    text: 'Added Alice to the team.', time: '' },
    { type: 'log',    text: 'Added Bob to the team.', time: '' },
    { type: 'log',    text: 'Seniors: [{ id: 1, name: "Alice", skills: ["React", "Node"], level: "senior" }]', time: '' },
    { type: 'system', text: '✓ Process exited with code 0 (18ms)', time: '' },
  ],
  python: [
    { type: 'system', text: '▶ Running with Python 3.11', time: '' },
    { type: 'log',    text: '{\n  "name": "innoscript",\n  "version": "1.0.0",\n  "tags": ["dev", "tools"],\n  "metadata": {}\n}', time: '' },
    { type: 'log',    text: 'Fibonacci: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]', time: '' },
    { type: 'log',    text: 'Primes up to 50: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]', time: '' },
    { type: 'system', text: '✓ Process exited with code 0 (32ms)', time: '' },
  ],
  html: [
    { type: 'system', text: '▶ Linting HTML...', time: '' },
    { type: 'info',   text: 'HTMLHint: No errors found', time: '' },
    { type: 'system', text: '✓ HTML is valid', time: '' },
  ],
  css: [
    { type: 'system', text: '▶ Validating CSS...', time: '' },
    { type: 'info',   text: 'Stylelint: No issues found', time: '' },
    { type: 'log',    text: '10 custom properties registered', time: '' },
    { type: 'system', text: '✓ CSS is valid', time: '' },
  ],
  json: [
    { type: 'system', text: '▶ Validating JSON...', time: '' },
    { type: 'info',   text: 'JSON.parse: Valid — no syntax errors', time: '' },
    { type: 'log',    text: '9 top-level keys found', time: '' },
    { type: 'system', text: '✓ JSON is valid', time: '' },
  ],
  bash: [
    { type: 'system', text: '▶ Running bash deploy.sh staging', time: '' },
    { type: 'log',    text: '[10:24:01] INFO  Starting deployment to: staging', time: '' },
    { type: 'log',    text: '[10:24:01] INFO  Timestamp: 20260312_102401', time: '' },
    { type: 'log',    text: '[10:24:01] INFO  Target environment: staging', time: '' },
    { type: 'log',    text: '[10:24:03] INFO  Installing dependencies...', time: '' },
    { type: 'log',    text: '[10:24:08] INFO  Running test suite...', time: '' },
    { type: 'log',    text: '[10:24:12] INFO  Building for staging...', time: '' },
    { type: 'log',    text: '[10:24:18] INFO  Uploading to CDN...', time: '' },
    { type: 'log',    text: '[10:24:21] INFO  Deploy complete! Environment: staging', time: '' },
    { type: 'system', text: '✓ Process exited with code 0 (20.4s)', time: '' },
  ],
};

/* ─────────── OUTPUT LINE COLORS ─────────── */
const OUTPUT_COLORS: Record<OutputLine['type'], string> = {
  log:    '#C0CAF5',
  error:  '#F7768E',
  warn:   '#E0AF68',
  info:   '#7DCFFF',
  system: '#6A737D',
};

/* ═══════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════ */
export const CodePage: React.FC = () => {
  const [tabs, setTabs]                   = useState<Tab[]>(INITIAL_TABS);
  const [activeTabId, setActiveTabId]     = useState('1');
  const [isEditing, setIsEditing]         = useState(false);
  const [output, setOutput]               = useState<OutputLine[]>([]);
  const [isRunning, setIsRunning]         = useState(false);
  const [outputOpen, setOutputOpen]       = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [newFileName, setNewFileName]     = useState('');
  const [showNewFile, setShowNewFile]     = useState(false);
  const [cursorLine, setCursorLine]       = useState(1);
  const [cursorCol, setCursorCol]         = useState(1);
  const [wordCount, setWordCount]         = useState(0);
  const textareaRef  = useRef<HTMLTextAreaElement>(null);
  const outputEndRef = useRef<HTMLDivElement>(null);

  const activeTab = tabs.find(t => t.id === activeTabId)!;
  const langCfg   = LANG_CONFIG[activeTab?.language ?? 'typescript'];

  /* word count */
  useEffect(() => {
    if (!activeTab) return;
    setWordCount(activeTab.content.split(/\s+/).filter(Boolean).length);
  }, [activeTab?.content]);

  /* auto-scroll output */
  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [output]);

  /* ── handlers ── */
  const handleRun = () => {
    setIsRunning(true);
    setOutputOpen(true);
    setOutput([]);
    const lines = MOCK_OUTPUTS[activeTab.language] ?? [];
    let i = 0;
    const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const push = () => {
      if (i < lines.length) {
        setOutput(prev => [...prev, { ...lines[i], time: now() }]);
        i++;
        setTimeout(push, 140 + Math.random() * 120);
      } else {
        setIsRunning(false);
      }
    };
    setTimeout(push, 200);
  };

  const handleContentChange = (val: string) => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, content: val, modified: true } : t));
    const lines = val.slice(0, textareaRef.current?.selectionStart ?? val.length).split('\n');
    setCursorLine(lines.length);
    setCursorCol((lines[lines.length - 1] ?? '').length + 1);
  };

  const handleAddTab = () => {
    if (!newFileName.trim()) return;
    const ext = newFileName.split('.').pop() as Language | undefined;
    const lang: Language = (ext && LANG_CONFIG[ext as Language]) ? ext as Language : 'typescript';
    const id = Date.now().toString();
    setTabs(prev => [...prev, { id, name: newFileName, language: lang, content: STARTER_CODE[lang], modified: false }]);
    setActiveTabId(id);
    setNewFileName('');
    setShowNewFile(false);
  };

  const handleCloseTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = tabs.filter(t => t.id !== id);
    if (!remaining.length) return;
    setTabs(remaining);
    if (activeTabId === id) setActiveTabId(remaining[remaining.length - 1].id);
  };

  const handleChangeLang = (lang: Language) => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, language: lang, modified: true } : t));
    setShowLangPicker(false);
  };

  const handleSave = () => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, modified: false } : t));
  };

  const lineCount = activeTab?.content.split('\n').length ?? 0;

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>

      {/* ── TOP BAR ── */}
      <div style={{
        height: '46px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px',
        padding: '0 14px',
        background: 'rgba(4,8,15,0.75)',
        borderBottom: '1px solid rgba(255,255,255,0.055)',
        backdropFilter: 'blur(20px)',
      }}>
        {/* Icon + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(255,107,53,0.14)', border: '1px solid rgba(255,107,53,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="pi pi-file-edit" style={{ color: '#FF6B35', fontSize: '12px' }} />
          </div>
          <span style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>Code Editor</span>
          <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px' }}>·</span>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>{tabs.length} file{tabs.length !== 1 ? 's' : ''} open</span>
        </div>

        <div style={{ flex: 1 }} />

        {/* Run button */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleRun}
          disabled={isRunning}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '5px 14px', borderRadius: '8px', border: 'none', cursor: isRunning ? 'not-allowed' : 'pointer',
            background: isRunning ? 'rgba(255,107,53,0.12)' : 'linear-gradient(135deg, #FF6B35, #FF3CAC)',
            color: '#fff', fontSize: '12px', fontWeight: 700,
            boxShadow: isRunning ? 'none' : '0 0 18px rgba(255,107,53,0.3)',
          }}
        >
          {isRunning
            ? <><i className="pi pi-spin pi-spinner" style={{ fontSize: '11px' }} /> Running…</>
            : <><i className="pi pi-play" style={{ fontSize: '10px' }} /> Run</>
          }
        </motion.button>

        {/* Save */}
        <button
          onClick={handleSave}
          title="Save (Ctrl+S)"
          style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 11px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', cursor: 'pointer', color: 'rgba(255,255,255,0.55)', fontSize: '12px', transition: 'all 0.2s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(0,210,255,0.3)'; (e.currentTarget as HTMLButtonElement).style.color = '#00D2FF'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.55)'; }}
        >
          <i className="pi pi-save" style={{ fontSize: '11px' }} /> Save
        </button>

        {/* Format */}
        <button
          title="Format code"
          style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 11px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', cursor: 'pointer', color: 'rgba(255,255,255,0.55)', fontSize: '12px', transition: 'all 0.2s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(120,75,160,0.35)'; (e.currentTarget as HTMLButtonElement).style.color = '#784BA0'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.55)'; }}
        >
          <i className="pi pi-sort-alt" style={{ fontSize: '11px' }} /> Format
        </button>

        {/* Output toggle */}
        <button
          onClick={() => setOutputOpen(o => !o)}
          style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 11px', borderRadius: '8px', border: `1px solid ${outputOpen ? 'rgba(0,229,160,0.3)' : 'rgba(255,255,255,0.08)'}`, background: outputOpen ? 'rgba(0,229,160,0.07)' : 'rgba(255,255,255,0.04)', cursor: 'pointer', color: outputOpen ? '#00E5A0' : 'rgba(255,255,255,0.55)', fontSize: '12px', transition: 'all 0.2s' }}
        >
          <i className="pi pi-desktop" style={{ fontSize: '11px' }} /> Terminal
        </button>
      </div>

      {/* ── TABS BAR ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '2px',
        padding: '0 10px',
        background: 'rgba(4,8,15,0.6)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        overflowX: 'auto', flexShrink: 0,
        scrollbarWidth: 'none',
      }}>
        {tabs.map(tab => {
          const cfg = LANG_CONFIG[tab.language];
          const isActive = tab.id === activeTabId;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 12px 7px',
                border: 'none', borderBottom: isActive ? '2px solid #FF6B35' : '2px solid transparent',
                borderRadius: '0',
                background: isActive ? 'rgba(255,107,53,0.07)' : 'transparent',
                cursor: 'pointer',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.4)',
                fontSize: '12px', fontWeight: isActive ? 600 : 400,
                transition: 'all 0.15s',
                whiteSpace: 'nowrap', flexShrink: 0,
              }}
              onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.65)'; }}
              onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.4)'; }}
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: cfg.color, flexShrink: 0 }} />
              {tab.name}
              {tab.modified && <span style={{ color: '#E0AF68', fontSize: '14px', lineHeight: 1, marginLeft: '-2px' }}>•</span>}
              {tabs.length > 1 && (
                <span
                  onClick={e => handleCloseTab(tab.id, e)}
                  style={{ marginLeft: '2px', color: 'rgba(255,255,255,0.25)', fontSize: '11px', cursor: 'pointer', padding: '0 2px', borderRadius: '3px', lineHeight: 1 }}
                  onMouseEnter={e => (e.currentTarget as HTMLSpanElement).style.color = '#F7768E'}
                  onMouseLeave={e => (e.currentTarget as HTMLSpanElement).style.color = 'rgba(255,255,255,0.25)'}
                >
                  ×
                </span>
              )}
            </button>
          );
        })}

        {/* New file */}
        {showNewFile ? (
          <form
            onSubmit={e => { e.preventDefault(); handleAddTab(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 6px' }}
          >
            <input
              autoFocus
              value={newFileName}
              onChange={e => setNewFileName(e.target.value)}
              placeholder="filename.ts"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,107,53,0.4)', borderRadius: '5px', color: '#fff', fontSize: '12px', padding: '3px 8px', outline: 'none', width: '120px' }}
            />
            <button type="submit" style={{ background: 'none', border: 'none', color: '#00E5A0', cursor: 'pointer', fontSize: '11px', padding: '2px 4px' }}>✓</button>
            <button type="button" onClick={() => setShowNewFile(false)} style={{ background: 'none', border: 'none', color: '#F7768E', cursor: 'pointer', fontSize: '11px', padding: '2px 4px' }}>✕</button>
          </form>
        ) : (
          <button
            onClick={() => setShowNewFile(true)}
            title="New file"
            style={{ padding: '8px 10px', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', fontSize: '16px', lineHeight: 1, flexShrink: 0 }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,107,53,0.7)'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.25)'}
          >
            +
          </button>
        )}
      </div>

      {/* ── EDITOR + OUTPUT ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>

        {/* Editor area */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
          {/* Highlighted code (read layer) */}
          {!isEditing && (
            <div
              tabIndex={0}
              style={{
                position: 'absolute', inset: 0,
                overflowY: 'auto', overflowX: 'auto',
                padding: '16px 16px 16px 0',
                background: 'rgba(2,6,12,0.85)',
                cursor: 'text',
                scrollbarWidth: 'thin',
                scrollbarColor: 'rgba(255,255,255,0.08) transparent',
                outline: 'none',
              }}
              onClick={() => setIsEditing(true)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleRun();
                }
              }}
            >
              {/* ── Sticky floating Run button ── */}
              <div style={{
                position: 'sticky',
                top: 6,
                zIndex: 20,
                height: 0,
                overflow: 'visible',
                display: 'flex',
                justifyContent: 'flex-end',
                paddingRight: '20px',
                pointerEvents: 'none',
              }}>
                <motion.button
                  onClick={(e) => { e.stopPropagation(); if (!isRunning) handleRun(); }}
                  whileHover={!isRunning ? { scale: 1.05, boxShadow: '0 4px 22px rgba(255,107,53,0.55)' } as React.CSSProperties : {}}
                  whileTap={!isRunning ? { scale: 0.95 } : {}}
                  disabled={isRunning}
                  title="Run code (Ctrl+Enter)"
                  style={{
                    pointerEvents: 'all',
                    display: 'flex', alignItems: 'center', gap: '5px',
                    padding: '5px 13px', borderRadius: '8px',
                    background: isRunning
                      ? 'rgba(255,107,53,0.1)'
                      : 'linear-gradient(135deg, #FF6B35 0%, #FF3CAC 100%)',
                    border: `1px solid ${isRunning ? 'rgba(255,107,53,0.2)' : 'rgba(255,107,53,0.55)'}`,
                    color: isRunning ? 'rgba(255,255,255,0.35)' : '#fff',
                    fontSize: '11px', fontWeight: 700,
                    cursor: isRunning ? 'not-allowed' : 'pointer',
                    boxShadow: isRunning ? 'none' : '0 2px 16px rgba(255,107,53,0.4)',
                    backdropFilter: 'blur(8px)',
                    transition: 'background 0.2s, border-color 0.2s, box-shadow 0.2s, color 0.2s',
                  }}
                >
                  {isRunning ? (
                    <>
                      <i className="pi pi-spin pi-spinner" style={{ fontSize: '10px' }} />
                      Running…
                    </>
                  ) : (
                    <>
                      <i className="pi pi-play" style={{ fontSize: '10px' }} />
                      Run
                      <span style={{
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '4px', padding: '1px 5px',
                        fontSize: '9px', fontFamily: 'JetBrains Mono, Fira Code, monospace',
                        letterSpacing: '0.03em', opacity: 0.85,
                      }}>
                        ⌘↵
                      </span>
                    </>
                  )}
                </motion.button>
              </div>

              {highlightCode(activeTab?.content ?? '', activeTab?.language ?? 'typescript')}
            </div>
          )}

          {/* Textarea (edit layer) */}
          {isEditing && (
            <textarea
              ref={textareaRef}
              value={activeTab?.content ?? ''}
              onChange={e => handleContentChange(e.target.value)}
              onBlur={() => setIsEditing(false)}
              onKeyDown={e => {
                // Tab key → insert 2 spaces
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const el = e.currentTarget;
                  const start = el.selectionStart;
                  const end   = el.selectionEnd;
                  const val   = el.value;
                  handleContentChange(val.slice(0, start) + '  ' + val.slice(end));
                  requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2; });
                }
                if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); handleSave(); }
              }}
              autoFocus
              spellCheck={false}
              style={{
                position: 'absolute', inset: 0,
                padding: '16px 16px 16px 52px',
                background: 'rgba(2,6,12,0.85)',
                color: 'rgba(192,202,245,0.9)',
                border: 'none', outline: 'none', resize: 'none',
                fontFamily: 'JetBrains Mono, Fira Code, monospace',
                fontSize: '13px', lineHeight: '20px',
                caretColor: '#FF6B35',
                scrollbarWidth: 'thin',
                scrollbarColor: 'rgba(255,255,255,0.08) transparent',
                whiteSpace: 'pre',
                overflowWrap: 'normal',
                overflowX: 'auto',
              }}
            />
          )}
        </div>

        {/* ── OUTPUT / TERMINAL ── */}
        <AnimatePresence>
          {outputOpen && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 220 }}
              exit={{ height: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{ overflow: 'hidden', flexShrink: 0, borderTop: '1px solid rgba(255,255,255,0.07)' }}
            >
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'rgba(2,5,10,0.95)' }}>
                {/* Terminal header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
                  <i className="pi pi-desktop" style={{ color: '#00E5A0', fontSize: '11px' }} />
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', fontWeight: 600 }}>TERMINAL</span>
                  {isRunning && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px', marginLeft: '4px' }}>
                      <span className="animate-pulse" style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00E5A0', display: 'inline-block' }} />
                      <span style={{ color: 'rgba(0,229,160,0.7)', fontSize: '10px' }}>running</span>
                    </span>
                  )}
                  <div style={{ flex: 1 }} />
                  <button
                    onClick={() => setOutput([])}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', fontSize: '10px', padding: '2px 6px' }}
                    onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = '#F7768E'}
                    onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.2)'}
                  >
                    Clear
                  </button>
                  <button
                    onClick={() => setOutputOpen(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', fontSize: '13px', padding: '2px 6px' }}
                    onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.6)'}
                    onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.2)'}
                  >
                    ×
                  </button>
                </div>

                {/* Output lines */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.07) transparent' }}>
                  {output.length === 0 && !isRunning && (
                    <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', fontFamily: 'JetBrains Mono, Fira Code, monospace', marginTop: '4px' }}>
                      Press <span style={{ color: '#FF6B35' }}>Run</span> to execute the current file…
                    </div>
                  )}
                  {output.map((line, i) => (
                    <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '2px' }}>
                      {line.time && <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '10px', fontFamily: 'monospace', flexShrink: 0, paddingTop: '1px' }}>{line.time}</span>}
                      <span style={{ color: OUTPUT_COLORS[line.type], fontSize: '12px', fontFamily: 'JetBrains Mono, Fira Code, monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {line.text}
                      </span>
                    </div>
                  ))}
                  <div ref={outputEndRef} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── STATUS BAR ── */}
      <div style={{
        height: '26px', flexShrink: 0,
        display: 'flex', alignItems: 'center', gap: '16px',
        padding: '0 16px',
        background: 'rgba(2,5,10,0.9)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        {/* Language selector */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowLangPicker(p => !p)}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.45)', fontSize: '11px', padding: 0 }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = '#FF6B35'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.45)'}
          >
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: langCfg.color }} />
            {langCfg.label}
            <i className="pi pi-angle-up" style={{ fontSize: '9px' }} />
          </button>

          <AnimatePresence>
            {showLangPicker && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute', bottom: '100%', left: 0, marginBottom: '4px',
                  background: 'rgba(6,12,22,0.98)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px', padding: '6px', zIndex: 50, minWidth: '150px',
                  boxShadow: '0 -12px 40px rgba(0,0,0,0.7)',
                }}
              >
                {(Object.keys(LANG_CONFIG) as Language[]).map(lang => {
                  const cfg = LANG_CONFIG[lang];
                  return (
                    <button
                      key={lang}
                      onClick={() => handleChangeLang(lang)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '8px', width: '100%',
                        padding: '7px 10px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                        background: activeTab.language === lang ? 'rgba(255,107,53,0.1)' : 'transparent',
                        color: activeTab.language === lang ? '#FF6B35' : 'rgba(255,255,255,0.55)',
                        fontSize: '12px', textAlign: 'left', transition: 'all 0.15s',
                      }}
                      onMouseEnter={e => { if (activeTab.language !== lang) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
                      onMouseLeave={e => { if (activeTab.language !== lang) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                    >
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: cfg.color, flexShrink: 0 }} />
                      {cfg.label}
                      <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.25)', fontSize: '10px' }}>.{cfg.ext}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '11px' }}>|</span>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>Ln {cursorLine}, Col {cursorCol}</span>
        <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '11px' }}>|</span>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>{lineCount} lines</span>
        <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '11px' }}>|</span>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>{wordCount} tokens</span>
        <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '11px' }}>|</span>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>UTF-8</span>
        <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '11px' }}>|</span>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>Spaces: 2</span>

        <div style={{ flex: 1 }} />

        <span style={{ color: isEditing ? 'rgba(255,107,53,0.7)' : 'rgba(255,255,255,0.2)', fontSize: '10px', fontWeight: 600 }}>
          {isEditing ? '● EDITING' : '○ VIEWING'}
        </span>
        <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '11px' }}>|</span>
        <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>InnoScript Editor v2.0</span>
      </div>
    </div>
  );
};