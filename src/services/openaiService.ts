import OpenAI from 'openai';

/* ── Storage ── */
const STORAGE_KEY = 'innoscript_openai_api_key';

export function getStoredApiKey(): string {
  return localStorage.getItem(STORAGE_KEY) || '';
}
export function saveApiKey(key: string): void {
  localStorage.setItem(STORAGE_KEY, key.trim());
}
export function clearApiKey(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/* ── Types ── */
export interface Colors {
  primary: string;
  secondary: string;
  accent: string;
  light: string;
}
export interface GenerateParams {
  compType: string;
  theme: string;
  framework: string;
  prompt: string;
  colors: Colors;
  opts: { animations: boolean; typescript: boolean; responsive: boolean };
  scheme: string;
}
export interface GenerateCallbacks {
  onPhase: (phase: 'analyzing' | 'designing' | 'coding') => void;
  onPreview: (html: string) => void;
  onCodeChunk: (chunk: string) => void;
  onDone: (stats: { tokens: number; ms: number }) => void;
  onError: (message: string) => void;
}

/* ── Delimiters ── */
const DELIM_PREV_S = '===PREVIEW_START===';
const DELIM_PREV_E = '===PREVIEW_END===';
const DELIM_CODE_S = '===CODE_START===';
const DELIM_CODE_E = '===CODE_END===';

/* ── Prompt Builder ── */
function buildPrompt(p: GenerateParams): string {
  const { compType, theme, framework, prompt, colors, opts } = p;

  const frameworkLabel =
    framework === 'react'
      ? 'React TypeScript (TSX) with inline styles'
      : framework === 'vue'
      ? 'Vue 3 Single File Component'
      : 'Vanilla HTML + CSS (no frameworks)';

  const themeDesc: Record<string, string> = {
    'dark-glass': 'dark glassmorphism — deep dark background, frosted glass surfaces with backdrop-filter:blur, semi-transparent borders',
    'light-clean': 'clean light — white surfaces, subtle box-shadows, soft border colors',
    'neon-glow': 'neon glow — very dark background (#070010), vivid neon glows using box-shadow, electric accent colors',
    'minimal': 'ultra-minimal — maximum whitespace, hairline borders, no drop shadows, almost monochrome',
    'gradient': 'vibrant gradient — colorful gradient backgrounds, glassmorphism overlay surfaces',
  };

  return `You are an expert UI engineer for InnoScript Dev Toolkit Portal. Generate a production-ready "${compType}" UI component.

User description: "${prompt || `A beautiful, polished ${compType} component`}"

Exact color palette to use:
  --primary:   ${colors.primary}
  --secondary: ${colors.secondary}
  --accent:    ${colors.accent}
  --light:     ${colors.light}

Design requirements:
  • Theme style: ${themeDesc[theme] || theme}
  • Framework: ${frameworkLabel}
  • Animations/transitions: ${opts.animations ? 'YES — include smooth CSS transitions, hover effects, entrance animations' : 'NO — static, no transitions'}
  • TypeScript: ${opts.typescript ? 'YES — use proper interface/type definitions' : 'NO — plain JS'}
  • Responsive: ${opts.responsive ? 'YES — mobile-first, works at all breakpoints' : 'NO — desktop fixed layout'}

IMPORTANT — respond with EXACTLY this structure and no other text, no markdown code fences:

${DELIM_PREV_S}
[A complete, self-contained HTML document (<!DOCTYPE html> through </html>) with ALL styles embedded in a <style> tag. Include realistic demo content. Make it visually stunning and pixel-perfect using the exact colors above. Match the theme description precisely. Suitable for iframe rendering.]
${DELIM_PREV_E}
${DELIM_CODE_S}
[Complete ${frameworkLabel} component. Production-ready, well-commented. Exports the component as default. Use the exact colors. Include a realistic usage example at the bottom as a comment.]
${DELIM_CODE_E}`;
}

/* ── Main Generate Function ── */
export async function generateComponent(
  params: GenerateParams,
  callbacks: GenerateCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const apiKey = getStoredApiKey();
  if (!apiKey) {
    callbacks.onError('no_key');
    return;
  }

  const startTime = Date.now();
  callbacks.onPhase('analyzing');

  let client: OpenAI;
  try {
    client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
  } catch {
    callbacks.onError('Failed to initialize OpenAI client. Check your API key format.');
    return;
  }

  try {
    callbacks.onPhase('designing');

    const stream = await client.chat.completions.create(
      {
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content:
              'You are an expert UI/UX engineer. Always respond using the exact delimiter format requested. Never use markdown code blocks. Generate beautiful, production-ready component code.',
          },
          { role: 'user', content: buildPrompt(params) },
        ],
        max_tokens: 4096,
        temperature: 0.7,
        stream: true,
      },
      { signal }
    );

    let fullText = '';
    let previewDone = false;
    let codingStarted = false;
    let safeCodeSoFar = 0;

    for await (const chunk of stream) {
      if (signal?.aborted) break;

      const text = chunk.choices[0]?.delta?.content ?? '';
      if (!text) continue;
      fullText += text;

      /* ── Extract preview section ── */
      if (!previewDone) {
        const endIdx = fullText.indexOf(DELIM_PREV_E);
        if (endIdx !== -1) {
          const startIdx = fullText.indexOf(DELIM_PREV_S);
          if (startIdx !== -1) {
            const html = fullText.slice(startIdx + DELIM_PREV_S.length, endIdx).trim();
            if (html) callbacks.onPreview(html);
          }
          previewDone = true;
          callbacks.onPhase('coding');
        }
        continue; // Don't start streaming code until preview is done
      }

      /* ── Find code section start ── */
      if (!codingStarted) {
        const codeStart = fullText.indexOf(DELIM_CODE_S);
        if (codeStart !== -1) {
          codingStarted = true;
          safeCodeSoFar = codeStart + DELIM_CODE_S.length;
        }
      }

      /* ── Stream code in real-time ── */
      if (codingStarted) {
        const codeEnd = fullText.indexOf(DELIM_CODE_E, safeCodeSoFar);
        const upTo =
          codeEnd !== -1
            ? codeEnd
            : Math.max(safeCodeSoFar, fullText.length - DELIM_CODE_E.length);

        if (upTo > safeCodeSoFar) {
          callbacks.onCodeChunk(fullText.slice(safeCodeSoFar, upTo));
          safeCodeSoFar = upTo;
        }
      }
    }

    /* ── Final flush ── */
    if (codingStarted) {
      const codeEnd = fullText.indexOf(DELIM_CODE_E, safeCodeSoFar);
      const finalEnd = codeEnd !== -1 ? codeEnd : fullText.length;
      if (finalEnd > safeCodeSoFar) {
        callbacks.onCodeChunk(fullText.slice(safeCodeSoFar, finalEnd));
      }
    }

    if (!signal?.aborted) {
      const ms = Date.now() - startTime;
      const totalChars = fullText.length;
      callbacks.onDone({ tokens: Math.floor(totalChars / 4), ms });
    }
  } catch (err: unknown) {
    if (signal?.aborted) return;
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('401') || message.toLowerCase().includes('incorrect api key') || message.toLowerCase().includes('invalid api key')) {
      callbacks.onError('invalid_key');
    } else if (message.includes('429')) {
      callbacks.onError('Rate limit exceeded. Please wait a moment and try again.');
    } else if (message.includes('insufficient_quota')) {
      callbacks.onError('OpenAI quota exceeded. Please check your billing at platform.openai.com.');
    } else if (message.includes('model')) {
      callbacks.onError('Model unavailable. Ensure your OpenAI account has GPT-4o access.');
    } else {
      callbacks.onError(`Generation failed: ${message}`);
    }
  }
}

/* ── Test API Key ── */
export async function testApiKey(key: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const client = new OpenAI({ apiKey: key.trim(), dangerouslyAllowBrowser: true });
    await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: 'Reply with the single word: OK' }],
      max_tokens: 5,
    });
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('401') || msg.toLowerCase().includes('incorrect api key')) {
      return { ok: false, error: 'Invalid API key — check it at platform.openai.com' };
    }
    if (msg.includes('429')) {
      return { ok: true }; // Rate limit means key is valid
    }
    if (msg.includes('insufficient_quota')) {
      return { ok: false, error: 'Quota exceeded — add credits at platform.openai.com/billing' };
    }
    return { ok: false, error: msg };
  }
}
