import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';

/* ══════════════════ TYPES ══════════════════ */
interface LangDef { id: string; label: string; badge: string; color: string; ext: string; frameworks: { id: string; label: string }[] }
interface TemplateDef { id: string; label: string; icon: string }
interface HistoryRecord { id: string; lang: string; framework: string; template: string; prompt: string; code: string; tokens: number; ms: number; lines: number; at: Date }
type Phase = 'idle' | 'analyzing' | 'thinking' | 'generating' | 'done';

/* ══════════════════ CONFIG DATA ══════════════════ */
const LANGUAGES: LangDef[] = [
  { id: 'typescript', label: 'TypeScript', badge: 'TS', color: '#3B82F6', ext: 'ts', frameworks: [{ id: 'react', label: 'React' }, { id: 'next', label: 'Next.js' }, { id: 'node', label: 'Node.js' }, { id: 'none', label: 'Vanilla' }] },
  { id: 'javascript', label: 'JavaScript', badge: 'JS', color: '#F59E0B', ext: 'js', frameworks: [{ id: 'react', label: 'React' }, { id: 'express', label: 'Express' }, { id: 'none', label: 'Vanilla' }] },
  { id: 'python', label: 'Python', badge: 'PY', color: '#10B981', ext: 'py', frameworks: [{ id: 'fastapi', label: 'FastAPI' }, { id: 'django', label: 'Django' }, { id: 'none', label: 'Standard' }] },
  { id: 'go', label: 'Go', badge: 'GO', color: '#06B6D4', ext: 'go', frameworks: [{ id: 'gin', label: 'Gin' }, { id: 'none', label: 'Standard' }] },
  { id: 'rust', label: 'Rust', badge: 'RS', color: '#F97316', ext: 'rs', frameworks: [{ id: 'axum', label: 'Axum' }, { id: 'none', label: 'Standard' }] },
];

const TEMPLATES: TemplateDef[] = [
  { id: 'component', label: 'Component', icon: 'pi pi-box' },
  { id: 'hook', label: 'Custom Hook', icon: 'pi pi-link' },
  { id: 'api', label: 'API Route', icon: 'pi pi-server' },
  { id: 'utility', label: 'Utility', icon: 'pi pi-wrench' },
  { id: 'class', label: 'Class', icon: 'pi pi-objects-column' },
  { id: 'service', label: 'Service', icon: 'pi pi-cog' },
  { id: 'context', label: 'Context', icon: 'pi pi-share-alt' },
  { id: 'schema', label: 'Schema / Type', icon: 'pi pi-table' },
];

const QUICK_PROMPTS = [
  'CRUD REST API with validation', 'Auth middleware with JWT', 'Data fetching hook with cache',
  'Form validator with error messages', 'WebSocket real-time handler', 'Paginated list component',
  'Rate limiting middleware', 'File upload with preview', 'Infinite scroll hook', 'Debounce / throttle util',
];

/* ═════════════════��� CODE TEMPLATES ══════════════════ */
function getCodeTemplate(lang: string, fw: string, tpl: string, prompt: string): string {
  const name = prompt.split(' ').filter(Boolean).slice(0, 3).map(w => w[0].toUpperCase() + w.slice(1)).join('') || 'Generated';

  if (lang === 'typescript' && (fw === 'react' || fw === 'next') && tpl === 'hook') {
    return `import { useState, useEffect, useCallback, useRef } from 'react';

interface FetchOptions<T> {
  initialData?: T;
  enabled?: boolean;
  refetchInterval?: number;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

interface FetchState<T> {
  data: T | null;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  lastFetchedAt: Date | null;
}

export interface Use${name}Return<T> extends FetchState<T> {
  refetch: () => Promise<void>;
  reset: () => void;
}

/**
 * use${name} — Generic async data fetching hook.
 * Supports auto-refresh, abort on unmount, and loading states.
 * @generated InnoScript AI · TypeScript · React
 */
export function use${name}<T>(
  fetcher: () => Promise<T>,
  options: FetchOptions<T> = {}
): Use${name}Return<T> {
  const { initialData, enabled = true, refetchInterval, onSuccess, onError } = options;

  const [state, setState] = useState<FetchState<T>>({
    data: initialData ?? null,
    isLoading: enabled,
    isFetching: false,
    error: null,
    lastFetchedAt: null,
  });

  const fetcherRef = useRef(fetcher);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => { fetcherRef.current = fetcher; });

  const execute = useCallback(async () => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setState(prev => ({ ...prev, isLoading: prev.data === null, isFetching: true, error: null }));

    try {
      const result = await fetcherRef.current();
      setState({ data: result, isLoading: false, isFetching: false, error: null, lastFetchedAt: new Date() });
      onSuccess?.(result);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      const error = err instanceof Error ? err : new Error(String(err));
      setState(prev => ({ ...prev, isLoading: false, isFetching: false, error }));
      onError?.(error);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    execute();
    if (refetchInterval) {
      const timer = setInterval(execute, refetchInterval);
      return () => clearInterval(timer);
    }
    return () => abortRef.current?.abort();
  }, [enabled, execute, refetchInterval]);

  const reset = useCallback(() => {
    setState({ data: initialData ?? null, isLoading: false, isFetching: false, error: null, lastFetchedAt: null });
  }, [initialData]);

  return { ...state, refetch: execute, reset };
}`;
  }

  if (lang === 'typescript' && (fw === 'react' || fw === 'next' || fw === 'node') && tpl === 'component') {
    return `import React, { useState, useCallback } from 'react';

interface ${name}Props {
  title: string;
  description?: string;
  status?: 'active' | 'pending' | 'archived';
  onStatusChange?: (status: string) => Promise<void>;
  onDelete?: () => Promise<void>;
  className?: string;
}

const STATUS_STYLES: Record<string, string> = {
  active:   'color: #34d399; background: rgba(52,211,153,0.1); border-color: rgba(52,211,153,0.3)',
  pending:  'color: #fbbf24; background: rgba(251,191,36,0.1);  border-color: rgba(251,191,36,0.3)',
  archived: 'color: #9ca3af; background: rgba(156,163,175,0.1); border-color: rgba(156,163,175,0.3)',
};

/**
 * ${name} — Interactive card component with status management.
 * @generated InnoScript AI · TypeScript · React
 */
export const ${name}: React.FC<${name}Props> = ({
  title,
  description,
  status: initialStatus = 'pending',
  onStatusChange,
  onDelete,
  className = '',
}) => {
  const [status, setStatus] = useState(initialStatus);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStatusChange = useCallback(async (next: string) => {
    if (!onStatusChange || next === status) return;
    setIsLoading(true);
    setError(null);
    try {
      await onStatusChange(next);
      setStatus(next as typeof status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setIsLoading(false);
    }
  }, [status, onStatusChange]);

  return (
    <div className={\`relative rounded-xl border border-white/10 bg-white/5 p-5 \${className}\`}>
      {isLoading && (
        <div className="absolute inset-0 rounded-xl bg-black/40 flex items-center justify-center z-10">
          <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-white">{title}</h3>
        <span className="shrink-0 px-2.5 py-1 rounded-full text-xs font-bold border" style={{ ...STATUS_STYLES[status] }}>
          {status}
        </span>
      </div>

      {description && (
        <p className="text-sm text-white/50 mt-2 line-clamp-3">{description}</p>
      )}

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/5">
        {(['active', 'pending', 'archived'] as const).map(s => (
          <button
            key={s}
            onClick={() => handleStatusChange(s)}
            disabled={isLoading || s === status}
            className={\`px-2.5 py-1 rounded-lg text-xs capitalize transition-all
              \${s === status ? 'opacity-40 cursor-default' : 'text-white/50 hover:text-white hover:bg-white/5'}\`}
          >
            {s}
          </button>
        ))}
        {onDelete && (
          <button
            onClick={onDelete}
            className="ml-auto px-2.5 py-1 rounded-lg text-xs text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default ${name};`;
  }

  if ((lang === 'typescript') && (fw === 'next') && tpl === 'api') {
    return `import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';

// ── Validation Schemas ─────────────────────────────────────
const CreateSchema = z.object({
  name:        z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  status:      z.enum(['active', 'pending', 'archived']).default('pending'),
  tags:        z.array(z.string().max(50)).max(10).default([]),
});

const QuerySchema = z.object({
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['active', 'pending', 'archived']).optional(),
  q:      z.string().max(200).optional(),
});

// ── Types ──────────────────────────────────────────────────
type Item = z.infer<typeof CreateSchema> & { id: string; createdAt: string; updatedAt: string };
type ApiOk<T>  = { success: true;  data: T; meta?: Record<string, unknown> };
type ApiErr    = { success: false; error: string; details?: unknown };
type ApiRes<T> = ApiOk<T> | ApiErr;

function json<T>(res: NextApiResponse<ApiRes<T>>, status: number, payload: ApiRes<T>) {
  return res.status(status).json(payload);
}

// ── Handler ────────────────────────────────────────────────
/**
 * /api/${name.toLowerCase()} — CRUD REST endpoint
 * GET  → list  (paginated, filterable)
 * POST → create
 * @generated InnoScript AI · TypeScript · Next.js
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiRes<Item | Item[]>>
) {
  try {
    if (req.method === 'GET') {
      const q = QuerySchema.safeParse(req.query);
      if (!q.success)
        return json(res, 400, { success: false, error: 'Bad query', details: q.error.flatten() });

      // TODO: replace with your database query
      const items: Item[] = [];
      const total = 0;

      return json(res, 200, {
        success: true,
        data: items,
        meta: { page: q.data.page, limit: q.data.limit, total, pages: Math.ceil(total / q.data.limit) },
      });
    }

    if (req.method === 'POST') {
      const body = CreateSchema.safeParse(req.body);
      if (!body.success)
        return json(res, 422, { success: false, error: 'Validation failed', details: body.error.flatten() });

      const item: Item = {
        id:          crypto.randomUUID(),
        ...body.data,
        description: body.data.description ?? '',
        createdAt:   new Date().toISOString(),
        updatedAt:   new Date().toISOString(),
      };

      // TODO: persist to your database here
      return json(res, 201, { success: true, data: item });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return json(res, 405, { success: false, error: \`Method \${req.method} Not Allowed\` });

  } catch (err) {
    console.error('[/api/${name.toLowerCase()}]', err);
    return json(res, 500, { success: false, error: 'Internal Server Error' });
  }
}`;
  }

  if (lang === 'python') {
    return `from datetime import datetime
from typing import Optional
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/${name.toLowerCase()}s", tags=["${name.toLowerCase()}s"])

# ── Schemas ────────────────────────────────────────────────
class ${name}Base(BaseModel):
    name:        str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status:      str = Field(default="pending", pattern="^(active|pending|archived)$")

class ${name}Create(${name}Base):
    tags: list[str] = Field(default_factory=list, max_length=10)

class ${name}Response(${name}Base):
    id:         UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Paginated(BaseModel):
    data:  list[${name}Response]
    total: int
    page:  int
    limit: int
    pages: int

# ── Routes ─────────────────────────────────────────────────
@router.get("/", response_model=Paginated)
async def list_${name.toLowerCase()}s(
    page:   int           = Query(default=1, ge=1),
    limit:  int           = Query(default=20, ge=1, le=100),
    status: Optional[str] = Query(default=None),
    q:      Optional[str] = Query(default=None),
):
    """
    List all ${name.toLowerCase()}s with optional filtering and pagination.
    @generated InnoScript AI · Python · FastAPI
    """
    # TODO: replace with your database query (SQLAlchemy, Tortoise, etc.)
    items: list[${name}Response] = []
    total = 0

    return Paginated(data=items, total=total, page=page, limit=limit, pages=(total + limit - 1) // limit)


@router.post("/", response_model=${name}Response, status_code=status.HTTP_201_CREATED)
async def create_${name.toLowerCase()}(payload: ${name}Create):
    """Create a new ${name.toLowerCase()} resource."""
    new_item = ${name}Response(
        id=uuid4(),
        name=payload.name,
        description=payload.description,
        status=payload.status,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    # TODO: persist to database
    return new_item


@router.get("/{item_id}", response_model=${name}Response)
async def get_${name.toLowerCase()}(item_id: UUID):
    """Retrieve a single ${name.toLowerCase()} by ID."""
    # TODO: query database
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="${name} not found")


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_${name.toLowerCase()}(item_id: UUID):
    """Delete a ${name.toLowerCase()} by ID."""
    # TODO: delete from database
    pass`;
  }

  // Generic fallback — TypeScript utility functions
  return `/**
 * ${name} utilities
 * @generated InnoScript AI · ${lang} · ${fw === 'none' ? 'Vanilla' : fw}
 * Prompt: "${prompt}"
 */

// ── Type Definitions ───────────────────────────────────────
export type Maybe<T> = T | null | undefined;
export type AsyncFn<T = void> = () => Promise<T>;
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

// ── String Utils ───────────────────────────────────────────
export const capitalize = (s: string): string =>
  s.length === 0 ? '' : s[0].toUpperCase() + s.slice(1).toLowerCase();

export const camelToKebab = (s: string): string =>
  s.replace(/([A-Z])/g, m => \`-\${m.toLowerCase()}\`);

export const truncate = (s: string, max: number, suffix = '…'): string =>
  s.length <= max ? s : s.slice(0, max - suffix.length) + suffix;

export const slugify = (s: string): string =>
  s.toLowerCase().trim().replace(/[^\\w\\s-]/g, '').replace(/[\\s_-]+/g, '-').replace(/^-+|-+$/g, '');

// ── Array Utils ────────────────────────────────────────────
export const unique = <T>(arr: T[]): T[] => [...new Set(arr)];

export const groupBy = <T>(arr: T[], key: keyof T): Record<string, T[]> =>
  arr.reduce<Record<string, T[]>>((acc, item) => {
    const k = String(item[key]);
    (acc[k] ??= []).push(item);
    return acc;
  }, {});

export const chunk = <T>(arr: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) => arr.slice(i * size, (i + 1) * size));

// ── Async Utils ────────────────────────────────────────────
export const sleep = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms));

export const retry = async <T>(fn: AsyncFn<T>, attempts = 3, delay = 300): Promise<T> => {
  for (let i = 0; i < attempts; i++) {
    try { return await fn(); }
    catch (err) {
      if (i === attempts - 1) throw err;
      await sleep(delay * 2 ** i);
    }
  }
  throw new Error('retry: unreachable');
};

export const withTimeout = <T>(fn: AsyncFn<T>, ms: number): Promise<T> =>
  Promise.race([fn(), sleep(ms).then(() => { throw new Error(\`Timed out after \${ms}ms\`); })]);

// ── Object Utils ───────────────────────────────────────────
export const pick = <T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> =>
  Object.fromEntries(keys.map(k => [k, obj[k]])) as Pick<T, K>;

export const omit = <T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> => {
  const result = { ...obj };
  keys.forEach(k => delete result[k]);
  return result as Omit<T, K>;
};

export const deepMerge = <T extends Record<string, unknown>>(target: T, source: DeepPartial<T>): T => {
  const output = { ...target };
  for (const key in source) {
    const val = source[key];
    if (val && typeof val === 'object' && !Array.isArray(val))
      (output as Record<string, unknown>)[key] = deepMerge(target[key] as T, val as DeepPartial<T>);
    else if (val !== undefined)
      (output as Record<string, unknown>)[key] = val;
  }
  return output;
};`;
}

/* ══════════════════ SYNTAX HIGHLIGHTER ══════════════════ */
function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const TS_KEYWORDS = new Set(['const','let','var','function','class','interface','type','import','export','default','return','async','await','if','else','for','while','try','catch','finally','throw','new','extends','implements','readonly','public','private','protected','static','void','boolean','string','number','null','undefined','true','false','typeof','instanceof','of','in','from','as','enum','declare','abstract','namespace','keyof','infer','never','unknown','any','satisfies']);
const PY_KEYWORDS = new Set(['def','class','import','from','return','if','else','elif','for','while','try','except','with','async','await','None','True','False','self','super','pass','raise','lambda','yield','global','nonlocal','not','and','or','in','is','as','Optional','list','dict','str','int','float','bool','UUID','datetime']);

function colorLine(raw: string, lang: string): string {
  const kw = lang === 'python' ? PY_KEYWORDS : TS_KEYWORDS;
  const trimmed = raw.trimStart();

  // Whole-line comments
  if (lang === 'python' && trimmed.startsWith('#'))
    return `<span style="color:rgba(120,145,165,0.8);font-style:italic">${esc(raw)}</span>`;
  if (lang !== 'python' && (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')))
    return `<span style="color:rgba(120,145,165,0.8);font-style:italic">${esc(raw)}</span>`;

  let result = '';
  let i = 0;
  const s = raw;

  while (i < s.length) {
    // String literals
    if (s[i] === '"' || s[i] === "'" || s[i] === '`') {
      const q = s[i];
      let j = i + 1;
      while (j < s.length) {
        if (s[j] === '\\') { j += 2; continue; }
        if (s[j] === q) { j++; break; }
        j++;
      }
      result += `<span style="color:#a8e67a">${esc(s.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    // Decorators / annotations
    if (s[i] === '@') {
      let j = i + 1;
      while (j < s.length && /[a-zA-Z0-9_.]/.test(s[j])) j++;
      result += `<span style="color:#ffcb6b">${esc(s.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    // Words
    if (/[a-zA-Z_$]/.test(s[i])) {
      let j = i;
      while (j < s.length && /[a-zA-Z0-9_$]/.test(s[j])) j++;
      const word = s.slice(i, j);
      if (kw.has(word)) {
        result += `<span style="color:#c792ea;font-weight:500">${esc(word)}</span>`;
      } else if (/^[A-Z]/.test(word)) {
        result += `<span style="color:#82aaff">${esc(word)}</span>`;
      } else if (j < s.length && s[j] === '(') {
        result += `<span style="color:#82cfff">${esc(word)}</span>`;
      } else {
        result += esc(word);
      }
      i = j;
      continue;
    }
    // Numbers
    if (/[0-9]/.test(s[i])) {
      let j = i;
      while (j < s.length && /[0-9._]/.test(s[j])) j++;
      result += `<span style="color:#f78c6c">${esc(s.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    // Operators
    if (/[=+\-*/<>!&|?:,;{}[\]()]/.test(s[i])) {
      result += `<span style="color:rgba(137,221,255,0.65)">${esc(s[i])}</span>`;
      i++;
      continue;
    }
    result += esc(s[i]);
    i++;
  }
  return result;
}

function renderCode(code: string, lang: string): React.ReactNode {
  const lines = code.split('\n');
  return (
    <div style={{ display: 'table', width: '100%', borderCollapse: 'collapse' }}>
      {lines.map((line, i) => (
        <div key={i} style={{ display: 'table-row' }}>
          <span style={{ display: 'table-cell', color: 'rgba(255,255,255,0.15)', userSelect: 'none', paddingRight: '18px', textAlign: 'right', minWidth: '42px', fontSize: '11.5px', paddingTop: '1px', paddingBottom: '1px', verticalAlign: 'top' }}>
            {i + 1}
          </span>
          <span
            style={{ display: 'table-cell', paddingTop: '1px', paddingBottom: '1px', whiteSpace: 'pre', color: 'rgba(228,230,237,0.88)' }}
            dangerouslySetInnerHTML={{ __html: colorLine(line, lang) || '&nbsp;' }}
          />
        </div>
      ))}
    </div>
  );
}

/* ══════════════════ MAIN COMPONENT ══════════════════ */
export const CodeGeneratorPage: React.FC = () => {
  const [lang, setLang]         = useState('typescript');
  const [fw, setFw]             = useState('react');
  const [tpl, setTpl]           = useState('component');
  const [prompt, setPrompt]     = useState('');
  const [opts, setOpts]         = useState({ comments: true, strict: true, errorHandling: true });
  const [phase, setPhase]       = useState<Phase>('idle');
  const [genCode, setGenCode]   = useState('');
  const [displayed, setDisplayed] = useState('');
  const [copied, setCopied]     = useState(false);
  const [history, setHistory]   = useState<HistoryRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [stats, setStats]       = useState({ tokens: 0, ms: 0, lines: 0 });
  const [promptFocused, setPromptFocused] = useState(false);
  const codeRef    = useRef<HTMLDivElement>(null);
  const startRef   = useRef(0);
  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  const langDef = LANGUAGES.find(l => l.id === lang)!;
  const fwLabel = langDef.frameworks.find(f => f.id === fw)?.label ?? fw;

  // Auto-select first framework when language changes
  useEffect(() => { setFw(langDef.frameworks[0].id); }, [lang]);

  // Typewriter effect
  useEffect(() => {
    if (phase !== 'generating' || !genCode) return;
    let idx = 0;
    timerRef.current = setInterval(() => {
      idx += 80;
      if (idx >= genCode.length) {
        idx = genCode.length;
        setDisplayed(genCode);
        setPhase('done');
        const ms = Date.now() - startRef.current;
        const lines = genCode.split('\n').length;
        const tokens = Math.floor(genCode.length / 4);
        setStats({ tokens, ms, lines });
        setHistory(h => [{
          id: Date.now().toString(), lang, framework: fw, template: tpl, prompt,
          code: genCode, tokens, ms, lines, at: new Date(),
        }, ...h.slice(0, 19)]);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        setDisplayed(genCode.slice(0, idx));
      }
    }, 25);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase, genCode]);

  // Scroll to bottom during generation
  useEffect(() => {
    if (codeRef.current) codeRef.current.scrollTop = codeRef.current.scrollHeight;
  }, [displayed]);

  const handleGenerate = useCallback(async () => {
    if (phase === 'generating' || phase === 'analyzing' || phase === 'thinking') return;
    const p = prompt.trim() || `${tpl} for ${fwLabel} using ${langDef.label}`;
    setDisplayed('');
    setGenCode('');
    setPhase('analyzing');
    await new Promise(r => setTimeout(r, 800));
    setPhase('thinking');
    await new Promise(r => setTimeout(r, 900));
    const code = getCodeTemplate(lang, fw, tpl, p);
    startRef.current = Date.now();
    setGenCode(code);
    setPhase('generating');
  }, [phase, prompt, lang, fw, tpl, fwLabel, langDef]);

  const handleCopy = () => {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = genCode;
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { document.execCommand('copy'); setCopied(true); setTimeout(() => setCopied(false), 2000); }
      catch { /* silent */ }
      document.body.removeChild(ta);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(genCode)
        .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
        .catch(fallback);
    } else {
      fallback();
    }
  };

  const handleDownload = () => {
    const blob = new Blob([genCode], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `generated.${langDef.ext}`;
    a.click();
  };

  const isRunning = phase === 'analyzing' || phase === 'thinking' || phase === 'generating';
  const hasOutput = displayed.length > 0;

  /* ── Phase label & icon ── */
  const phaseInfo: Record<Phase, { label: string; color: string }> = {
    idle:      { label: 'Ready to generate',   color: 'rgba(255,255,255,0.3)' },
    analyzing: { label: 'Analyzing prompt…',   color: '#F59E0B' },
    thinking:  { label: 'Planning structure…', color: '#FF6B35' },
    generating:{ label: 'Generating code…',    color: '#FF3CAC' },
    done:      { label: 'Generation complete', color: '#00D464' },
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>

      {/* ── Page header ── */}
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #FF6B35, #FF3CAC)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 18px rgba(255,107,53,0.4)' }}>
            <i className="pi pi-code" style={{ fontSize: '16px', color: '#fff' }} />
          </div>
          <div>
            <div style={{ color: '#fff', fontSize: '15px', fontWeight: 700, letterSpacing: '-0.02em' }}>AI Code Generator</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>Powered by InnoScript AI Engine v2</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '3px 10px', background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.25)', borderRadius: '20px' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#FF6B35', boxShadow: '0 0 6px #FF6B35' }} className="animate-pulse" />
            <span style={{ color: 'rgba(255,107,53,0.9)', fontSize: '10.5px', fontWeight: 600 }}>AI Online</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {history.length > 0 && (
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11.5px' }}>{history.length} generation{history.length !== 1 ? 's' : ''} today</div>
          )}
          <button
            onClick={() => setShowHistory(v => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px', background: showHistory ? 'rgba(120,75,160,0.2)' : 'rgba(255,255,255,0.04)', border: showHistory ? '1px solid rgba(120,75,160,0.4)' : '1px solid rgba(255,255,255,0.08)', borderRadius: '9px', cursor: 'pointer', color: showHistory ? '#c792ea' : 'rgba(255,255,255,0.5)', fontSize: '12.5px', fontWeight: 600, transition: 'all 0.2s' }}
          >
            <i className="pi pi-history" style={{ fontSize: '12px' }} />
            History
            {history.length > 0 && (
              <span style={{ background: 'linear-gradient(135deg,#FF6B35,#FF3CAC)', borderRadius: '10px', padding: '1px 6px', fontSize: '9px', fontWeight: 800, color: '#fff' }}>{history.length}</span>
            )}
          </button>
        </div>
      </div>

      {/* ── Quick prompts strip ── */}
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', borderBottom: '1px solid rgba(255,255,255,0.04)', overflowX: 'auto', scrollbarWidth: 'none' }}>
        <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', flexShrink: 0 }}>Quick</span>
        {QUICK_PROMPTS.map(qp => (
          <button
            key={qp}
            onClick={() => setPrompt(qp)}
            style={{ flexShrink: 0, padding: '4px 12px', background: prompt === qp ? 'rgba(255,107,53,0.15)' : 'rgba(255,255,255,0.04)', border: prompt === qp ? '1px solid rgba(255,107,53,0.35)' : '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', cursor: 'pointer', color: prompt === qp ? '#FF6B35' : 'rgba(255,255,255,0.45)', fontSize: '11.5px', fontWeight: 500, transition: 'all 0.18s', whiteSpace: 'nowrap' }}
            onMouseEnter={e => { if (prompt !== qp) { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.15)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.7)'; }}}
            onMouseLeave={e => { if (prompt !== qp) { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.45)'; }}}
          >
            {qp}
          </button>
        ))}
      </div>

      {/* ── Main two-column body ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ─── LEFT: Config Panel ─── */}
        <div style={{ width: '340px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 0, borderRight: '1px solid rgba(255,255,255,0.05)', overflowY: 'auto', scrollbarWidth: 'none', padding: '20px 20px 24px' }}>

          {/* Language */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>Language</label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {LANGUAGES.map(l => (
                <button
                  key={l.id}
                  onClick={() => setLang(l.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '9px', border: lang === l.id ? `1px solid ${l.color}60` : '1px solid rgba(255,255,255,0.08)', background: lang === l.id ? `${l.color}18` : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.18s' }}
                >
                  <span style={{ width: '18px', height: '18px', borderRadius: '4px', background: lang === l.id ? l.color : 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '7.5px', fontWeight: 900, color: lang === l.id ? '#fff' : 'rgba(255,255,255,0.5)', fontFamily: 'monospace', flexShrink: 0 }}>{l.badge}</span>
                  <span style={{ color: lang === l.id ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: lang === l.id ? 600 : 400 }}>{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Framework */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>Framework</label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {langDef.frameworks.map(f => (
                <button
                  key={f.id}
                  onClick={() => setFw(f.id)}
                  style={{ padding: '5px 14px', borderRadius: '8px', border: fw === f.id ? '1px solid rgba(0,210,255,0.4)' : '1px solid rgba(255,255,255,0.07)', background: fw === f.id ? 'rgba(0,210,255,0.1)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', color: fw === f.id ? '#00D2FF' : 'rgba(255,255,255,0.45)', fontSize: '12px', fontWeight: fw === f.id ? 600 : 400, transition: 'all 0.18s' }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Template type */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>Template Type</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              {TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTpl(t.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '9px', border: tpl === t.id ? '1px solid rgba(255,60,172,0.4)' : '1px solid rgba(255,255,255,0.07)', background: tpl === t.id ? 'rgba(255,60,172,0.1)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.18s', textAlign: 'left' }}
                >
                  <i className={t.icon} style={{ fontSize: '12px', color: tpl === t.id ? '#FF3CAC' : 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
                  <span style={{ color: tpl === t.id ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: '11.5px', fontWeight: tpl === t.id ? 600 : 400 }}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Describe what to generate</label>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>{prompt.length}/500</span>
            </div>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value.slice(0, 500))}
              onFocus={() => setPromptFocused(true)}
              onBlur={() => setPromptFocused(false)}
              placeholder={`e.g. "User profile card with edit mode and avatar upload"`}
              rows={4}
              style={{ width: '100%', background: promptFocused ? 'rgba(255,107,53,0.05)' : 'rgba(255,255,255,0.04)', border: promptFocused ? '1px solid rgba(255,107,53,0.4)' : '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: '#fff', fontSize: '12.5px', padding: '10px 12px', outline: 'none', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6, boxShadow: promptFocused ? '0 0 0 3px rgba(255,107,53,0.07)' : 'none', transition: 'all 0.2s', minHeight: '88px' }}
            />
          </div>

          {/* Options */}
          <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'rgba(255,255,255,0.45)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '2px' }}>Options</label>
            {[
              { key: 'comments', label: 'Add JSDoc comments' },
              { key: 'strict', label: 'Strict type safety' },
              { key: 'errorHandling', label: 'Include error handling' },
            ].map(o => (
              <button
                key={o.key}
                onClick={() => setOpts(v => ({ ...v, [o.key]: !v[o.key as keyof typeof v] }))}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '7px 10px', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '8px', textAlign: 'left', transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.03)'}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'transparent'}
              >
                <div style={{ width: '18px', height: '18px', borderRadius: '5px', border: `1.5px solid ${opts[o.key as keyof typeof opts] ? '#FF6B35' : 'rgba(255,255,255,0.2)'}`, background: opts[o.key as keyof typeof opts] ? 'linear-gradient(135deg,#FF6B35,#FF3CAC)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
                  {opts[o.key as keyof typeof opts] && <i className="pi pi-check" style={{ fontSize: '9px', color: '#fff' }} />}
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
            style={{ width: '100%', height: '48px', borderRadius: '12px', border: 'none', cursor: isRunning ? 'not-allowed' : 'pointer', background: isRunning ? 'rgba(255,255,255,0.07)' : 'linear-gradient(135deg,#FF6B35 0%,#FF3CAC 50%,#784BA0 100%)', color: isRunning ? 'rgba(255,255,255,0.3)' : '#fff', fontSize: '14px', fontWeight: 700, letterSpacing: '0.02em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: isRunning ? 'none' : '0 8px 28px rgba(255,60,172,0.3)', transition: 'all 0.2s' }}
            onMouseEnter={e => { if (!isRunning) { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 14px 36px rgba(255,60,172,0.45)'; }}}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = isRunning ? 'none' : '0 8px 28px rgba(255,60,172,0.3)'; }}
          >
            {isRunning ? (
              <>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.2)', borderTopColor: 'rgba(255,255,255,0.6)', borderRadius: '50%' }} />
                <span>{phaseInfo[phase].label}</span>
              </>
            ) : (
              <>
                <i className="pi pi-send" style={{ fontSize: '14px' }} />
                <span>Generate Code</span>
                <span style={{ fontSize: '10.5px', opacity: 0.6, fontWeight: 400 }}>⌘↵</span>
              </>
            )}
          </motion.button>
        </div>

        {/* ─── RIGHT: Output Panel ─── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* Output header bar */}
          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.015)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Window dots */}
              <div style={{ display: 'flex', gap: '5px' }}>
                {['#ff5f56','#ffbd2e','#27c93f'].map((c, i) => <div key={i} style={{ width: '10px', height: '10px', borderRadius: '50%', background: c, opacity: 0.7 }} />)}
              </div>
              <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.07)' }} />
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11.5px', fontFamily: 'monospace' }}>
                generated.{langDef.ext}
              </span>
              <span style={{ padding: '1px 7px', background: `${langDef.color}20`, border: `1px solid ${langDef.color}35`, borderRadius: '5px', fontSize: '10px', fontWeight: 700, color: langDef.color, fontFamily: 'monospace' }}>
                {langDef.badge}
              </span>
              {fw !== 'none' && (
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px' }}>{fwLabel}</span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {/* Phase indicator */}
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
                    onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor='rgba(0,210,255,0.3)'; b.style.color='rgba(0,210,255,0.8)'; }}
                    onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor='rgba(255,255,255,0.08)'; b.style.color='rgba(255,255,255,0.55)'; }}
                  >
                    <i className="pi pi-download" style={{ fontSize: '11px' }} />
                    Download
                  </button>
                  {phase === 'done' && (
                    <button onClick={handleGenerate} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 12px', background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.25)', borderRadius: '8px', cursor: 'pointer', color: 'rgba(255,107,53,0.8)', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s' }}
                      onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background='rgba(255,107,53,0.16)'; b.style.color='#FF6B35'; }}
                      onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background='rgba(255,107,53,0.08)'; b.style.color='rgba(255,107,53,0.8)'; }}
                    >
                      <i className="pi pi-refresh" style={{ fontSize: '11px' }} />
                      Regenerate
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Code area */}
          <div
            ref={codeRef}
            style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', padding: '16px 0', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent', background: 'rgba(0,0,0,0.2)', position: 'relative' }}
          >
            <AnimatePresence mode="wait">
              {phase === 'idle' && !hasOutput ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '280px', gap: '16px', color: 'rgba(255,255,255,0.25)' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="pi pi-code" style={{ fontSize: '26px', color: 'rgba(255,107,53,0.4)' }} />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>Ready to generate</div>
                    <div style={{ fontSize: '12px', lineHeight: 1.6, maxWidth: '280px' }}>Configure your settings on the left,<br />then click <strong style={{ color: 'rgba(255,107,53,0.7)' }}>Generate Code</strong> to begin</div>
                  </div>
                </motion.div>
              ) : (phase === 'analyzing' || phase === 'thinking') ? (
                <motion.div key="thinking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '280px', gap: '20px' }}>
                  <div style={{ position: 'relative', width: '72px', height: '72px' }}>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid transparent', borderTopColor: '#FF6B35', borderRightColor: '#FF3CAC' }} />
                    <motion.div animate={{ rotate: -360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: '8px', borderRadius: '50%', border: '1.5px solid transparent', borderTopColor: '#784BA0', borderLeftColor: '#00D2FF' }} />
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="pi pi-bolt" style={{ fontSize: '20px', color: '#FF3CAC' }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <motion.div animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.4, repeat: Infinity }} style={{ color: phaseInfo[phase].color, fontSize: '15px', fontWeight: 700 }}>
                      {phaseInfo[phase].label}
                    </motion.div>
                    <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                      {[0, 1, 2].map(i => (
                        <motion.span key={i} animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.18 }} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(255,255,255,0.4)', display: 'inline-block' }} />
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Courier New', monospace", fontSize: '12.5px', lineHeight: '1.75', padding: '0 20px', minWidth: 'max-content' }}>
                  {renderCode(displayed, lang)}
                  {phase === 'generating' && (
                    <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.6, repeat: Infinity }} style={{ display: 'inline-block', width: '2px', height: '14px', background: '#FF6B35', verticalAlign: 'text-bottom', marginLeft: '1px' }} />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Stats bar */}
          {phase === 'done' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '20px', padding: '8px 20px', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.25)' }}
            >
              {[
                { icon: 'pi pi-list', label: `${stats.lines} lines`, color: '#00D2FF' },
                { icon: 'pi pi-database', label: `~${stats.tokens} tokens`, color: '#FF3CAC' },
                { icon: 'pi pi-clock', label: `${(stats.ms / 1000).toFixed(2)}s`, color: '#FF6B35' },
                { icon: 'pi pi-check-circle', label: 'Generation complete', color: '#00D464' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <i className={s.icon} style={{ fontSize: '11px', color: s.color }} />
                  <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11.5px' }}>{s.label}</span>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* ─── History side panel ─── */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ flexShrink: 0, overflow: 'hidden', borderLeft: '1px solid rgba(255,255,255,0.06)', background: 'rgba(4,8,15,0.6)', backdropFilter: 'blur(12px)', display: 'flex', flexDirection: 'column' }}
            >
              <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', fontWeight: 700 }}>Generation History</span>
                <button onClick={() => setShowHistory(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', padding: 0 }}><i className="pi pi-times" style={{ fontSize: '12px' }} /></button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '10px 10px', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {history.length === 0 ? (
                  <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', textAlign: 'center', marginTop: '40px' }}>No history yet</div>
                ) : history.map(h => {
                  const ld = LANGUAGES.find(l => l.id === h.lang)!;
                  return (
                    <button
                      key={h.id}
                      onClick={() => { setGenCode(h.code); setDisplayed(h.code); setPhase('done'); setStats({ tokens: h.tokens, ms: h.ms, lines: h.lines }); setLang(h.lang); setFw(h.framework); setTpl(h.template); setShowHistory(false); }}
                      style={{ width: '100%', textAlign: 'left', padding: '10px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer', transition: 'all 0.15s' }}
                      onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background='rgba(255,255,255,0.06)'; b.style.borderColor='rgba(255,255,255,0.12)'; }}
                      onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background='rgba(255,255,255,0.03)'; b.style.borderColor='rgba(255,255,255,0.06)'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '5px' }}>
                        <span style={{ padding: '1px 6px', borderRadius: '4px', background: `${ld.color}25`, color: ld.color, fontSize: '9.5px', fontWeight: 800, fontFamily: 'monospace' }}>{ld.badge}</span>
                        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '10.5px' }}>{h.template}</span>
                        <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>{h.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: '11.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.prompt || `${h.template} · ${h.framework}`}</div>
                      <div style={{ color: 'rgba(255,255,255,0.22)', fontSize: '10.5px', marginTop: '3px' }}>{h.lines} lines · ~{h.tokens} tokens</div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
