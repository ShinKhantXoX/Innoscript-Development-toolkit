import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface DocSection {
  id: string; title: string; icon: string; color: string;
  articles: DocArticle[];
}
interface DocArticle {
  id: string; title: string; content: DocBlock[]; tags?: string[];
}
interface DocBlock {
  type: 'text' | 'code' | 'tip' | 'warning' | 'heading' | 'list';
  content: string | string[];
  lang?: string;
}

const DOCS: DocSection[] = [
  {
    id: 'getting-started', title: 'Getting Started', icon: 'pi pi-play', color: '#00D2FF',
    articles: [
      {
        id: 'overview', title: 'Portal Overview', tags: ['intro', 'basics'],
        content: [
          { type: 'text', content: 'The InnoScript Development ToolKit Portal is an all-in-one developer workspace designed to accelerate your development workflow. It combines AI-powered code generation, API testing, deployment management, and team collaboration in a single unified interface.' },
          { type: 'heading', content: 'Key Features' },
          { type: 'list', content: ['AI-powered UI & Code Generator', 'Visual API Builder with history', 'Multi-environment Deploy Engine', 'End-to-end Encrypted Secure Vault', 'Real-time Analytics Dashboard', 'Team collaboration & permissions'] },
          { type: 'tip', content: 'Use the keyboard shortcut Ctrl+K to quickly navigate between tools.' },
        ],
      },
      {
        id: 'auth', title: 'Authentication', tags: ['auth', 'login'],
        content: [
          { type: 'text', content: 'The portal supports two default accounts for demonstration purposes. All session data is stored securely in localStorage.' },
          { type: 'heading', content: 'Demo Accounts' },
          { type: 'code', lang: 'bash', content: '# Admin Account\nUsername: admin\nPassword: Admin@1234\n\n# Developer Account\nUsername: developer\nPassword: Dev@1234' },
          { type: 'warning', content: 'These are demo credentials. In production, use strong unique passwords and enable MFA in Config Hub.' },
        ],
      },
    ],
  },
  {
    id: 'dev-tools', title: 'Dev Tools', icon: 'pi pi-code', color: '#FF6B35',
    articles: [
      {
        id: 'code-gen', title: 'Code Generator', tags: ['code', 'templates'],
        content: [
          { type: 'text', content: 'The Code Generator provides intelligent boilerplate generation for multiple frameworks and languages. Simply select your technology stack and describe what you need.' },
          { type: 'heading', content: 'Supported Frameworks' },
          { type: 'list', content: ['React / TypeScript', 'Vue 3 / Composition API', 'Node.js / Express', 'Python / FastAPI', 'Go / Gin Framework', 'REST & GraphQL APIs'] },
          { type: 'code', lang: 'typescript', content: '// Example: Generated React Component\nimport React, { useState } from "react";\n\ninterface ButtonProps {\n  label: string;\n  onClick: () => void;\n  variant?: "primary" | "secondary";\n}\n\nexport const Button: React.FC<ButtonProps> = ({\n  label, onClick, variant = "primary"\n}) => {\n  return (\n    <button\n      onClick={onClick}\n      className={`btn btn-${variant}`}\n    >\n      {label}\n    </button>\n  );\n};' },
        ],
      },
      {
        id: 'ui-gen', title: 'UI Generator (AI)', tags: ['ai', 'ui', 'gpt4'],
        content: [
          { type: 'text', content: 'The UI Generator uses OpenAI GPT-4o to create complete React UI components from natural language descriptions. It supports real-time streaming, live preview, and code export.' },
          { type: 'heading', content: 'Setup' },
          { type: 'code', lang: 'bash', content: '# 1. Click "Set API Key" in the header\n# 2. Enter your OpenAI API key\n# 3. The key is validated and stored in localStorage\n# 4. Start generating UI components!' },
          { type: 'tip', content: 'Be specific in your prompts. Instead of "a button", say "a gradient purple Submit button with hover animation and loading state".' },
          { type: 'heading', content: 'Prompt Tips' },
          { type: 'list', content: ['Specify the framework (React, Vue)', 'Describe colors, sizes, and layout', 'Mention interactions (hover, click, animation)', 'Request specific libraries (Tailwind, MUI)', 'Ask for TypeScript types'] },
        ],
      },
      {
        id: 'api-builder', title: 'API Builder', tags: ['api', 'http', 'rest'],
        content: [
          { type: 'text', content: 'The API Builder is a lightweight HTTP client for designing and testing API endpoints directly within the portal. It supports all HTTP methods, custom headers, authentication, and request body editing.' },
          { type: 'heading', content: 'Supported Methods' },
          { type: 'list', content: ['GET — Retrieve resources', 'POST — Create resources', 'PUT — Full resource update', 'PATCH — Partial resource update', 'DELETE — Remove resources'] },
          { type: 'code', lang: 'json', content: '// Example Request\nPOST https://api.innoscript.dev/v1/users\nContent-Type: application/json\nAuthorization: Bearer <token>\n\n{\n  "name": "New User",\n  "email": "user@example.com",\n  "role": "developer"\n}' },
        ],
      },
    ],
  },
  {
    id: 'security', title: 'Security', icon: 'pi pi-shield', color: '#FF3CAC',
    articles: [
      {
        id: 'vault', title: 'Secure Vault', tags: ['vault', 'secrets', 'encryption'],
        content: [
          { type: 'text', content: 'The Secure Vault provides a centralized secrets management system for storing API keys, tokens, database credentials, and other sensitive configuration values.' },
          { type: 'warning', content: 'The Secure Vault uses localStorage for storage in this demo. Production deployments should use a dedicated secrets manager like HashiCorp Vault or AWS Secrets Manager.' },
          { type: 'heading', content: 'Best Practices' },
          { type: 'list', content: ['Rotate secrets regularly (every 90 days)', 'Use descriptive names (SERVICE_ENV_TYPE)', 'Lock the vault when stepping away', 'Never log or print secret values', 'Enable audit logging for vault access'] },
        ],
      },
    ],
  },
  {
    id: 'deployment', title: 'Deployment', icon: 'pi pi-server', color: '#784BA0',
    articles: [
      {
        id: 'deploy-guide', title: 'Deploy Engine Guide', tags: ['deploy', 'ci/cd', 'environments'],
        content: [
          { type: 'text', content: 'The Deploy Engine manages deployments across three environments: Development, Staging, and Production. Each environment is independently configurable.' },
          { type: 'heading', content: 'Deployment Pipeline' },
          { type: 'code', lang: 'yaml', content: '# Deployment Pipeline Steps\nsteps:\n  1. fetch_source: "Clone from branch"\n  2. install_deps: "npm ci"\n  3. compile: "TypeScript compilation"\n  4. test: "Run test suite"\n  5. build: "Generate artifacts"\n  6. containerize: "Build Docker image"\n  7. health_check: "Verify endpoints"\n  8. swap: "Blue-green deployment"\n  9. verify: "Post-deploy check"' },
          { type: 'tip', content: 'Always deploy to Development → Staging → Production in sequence to catch issues early.' },
        ],
      },
    ],
  },
];

const CodeBlock: React.FC<{ code: string; lang: string }> = ({ code, lang }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(code).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{lang}</span>
        <button onClick={copy} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#00D464' : 'rgba(255,255,255,0.3)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px', transition: 'color 0.2s' }}>
          <i className={`pi ${copied ? 'pi-check' : 'pi-copy'}`} style={{ fontSize: '11px' }} />
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre style={{ margin: 0, padding: '14px 16px', color: '#7FDBFF', fontSize: '12px', fontFamily: 'monospace', lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre' }}>{code}</pre>
    </div>
  );
};

export const DocsPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState(DOCS[0].id);
  const [activeArticle, setActiveArticle] = useState(DOCS[0].articles[0].id);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set([DOCS[0].id]));

  const currentSection = DOCS.find(s => s.id === activeSection)!;
  const currentArticle = DOCS.flatMap(s => s.articles).find(a => a.id === activeArticle);

  const allArticles = DOCS.flatMap(s => s.articles.map(a => ({ ...a, sectionId: s.id, sectionColor: s.color })));
  const filteredArticles = search ? allArticles.filter(a => a.title.toLowerCase().includes(search.toLowerCase()) || a.tags?.some(t => t.includes(search.toLowerCase()))) : [];

  const toggleSection = (id: string) => setExpanded(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden', height: '100%' }}>

      {/* Sidebar */}
      <div style={{ width: '260px', flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'rgba(4,8,15,0.6)' }}>
        {/* Search */}
        <div style={{ padding: '14px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ position: 'relative' }}>
            <i className="pi pi-search" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', fontSize: '11px', pointerEvents: 'none' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search docs…" style={{ width: '100%', height: '34px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: '#fff', fontSize: '12.5px', paddingLeft: '30px', paddingRight: '8px', outline: 'none', boxSizing: 'border-box' }} />
          </div>
        </div>

        {/* Nav */}
        <div style={{ flex: 1, overflow: 'auto', padding: '8px 6px' }}>
          {search ? (
            <div>
              <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px', padding: '4px 10px 8px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{filteredArticles.length} Results</div>
              {filteredArticles.map(a => (
                <button key={a.id} onClick={() => { setActiveArticle(a.id); setSearch(''); }} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '2px', padding: '8px 10px', borderRadius: '8px', background: activeArticle === a.id ? `${a.sectionColor}15` : 'none', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'background 0.2s' }}
                  onMouseEnter={e => { if (activeArticle !== a.id) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
                  onMouseLeave={e => { if (activeArticle !== a.id) (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}
                >
                  <span style={{ color: activeArticle === a.id ? '#fff' : 'rgba(255,255,255,0.65)', fontSize: '12.5px', fontWeight: activeArticle === a.id ? 600 : 400 }}>{a.title}</span>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {a.tags?.map(tag => <span key={tag} style={{ background: `${a.sectionColor}18`, color: a.sectionColor, fontSize: '9px', padding: '1px 5px', borderRadius: '3px' }}>{tag}</span>)}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            DOCS.map(section => (
              <div key={section.id} style={{ marginBottom: '2px' }}>
                <button onClick={() => toggleSection(section.id)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '8px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                  <i className={section.icon} style={{ color: section.color, fontSize: '12px' }} />
                  <span style={{ flex: 1, color: 'rgba(255,255,255,0.6)', fontSize: '12px', fontWeight: 700, letterSpacing: '0.02em' }}>{section.title}</span>
                  <i className={`pi pi-chevron-${expanded.has(section.id) ? 'down' : 'right'}`} style={{ color: 'rgba(255,255,255,0.2)', fontSize: '9px', transition: 'transform 0.2s' }} />
                </button>
                <AnimatePresence>
                  {expanded.has(section.id) && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} style={{ overflow: 'hidden' }}>
                      {section.articles.map(article => (
                        <button key={article.id}
                          onClick={() => { setActiveSection(section.id); setActiveArticle(article.id); }}
                          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px 7px 26px', borderRadius: '7px', background: activeArticle === article.id ? `${section.color}15` : 'none', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s' }}
                          onMouseEnter={e => { if (activeArticle !== article.id) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.03)'; }}
                          onMouseLeave={e => { if (activeArticle !== article.id) (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}
                        >
                          {activeArticle === article.id && <div style={{ width: '3px', height: '3px', borderRadius: '50%', background: section.color, flexShrink: 0, marginLeft: '-10px', marginRight: '7px' }} />}
                          <span style={{ color: activeArticle === article.id ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: '12.5px', fontWeight: activeArticle === article.id ? 600 : 400 }}>{article.title}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Article content */}
      <div style={{ flex: 1, overflow: 'auto', padding: '32px 40px', maxWidth: '800px' }}>
        {currentArticle && (
          <AnimatePresence mode="wait">
            <motion.div key={currentArticle.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
              {/* Article header */}
              <div style={{ marginBottom: '28px', paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <i className={currentSection.icon} style={{ color: currentSection.color, fontSize: '13px' }} />
                  <span style={{ color: currentSection.color, fontSize: '11.5px', fontWeight: 700 }}>{currentSection.title}</span>
                </div>
                <h1 style={{ margin: '0 0 10px', color: '#fff', fontWeight: 800, fontSize: '1.5rem' }}>{currentArticle.title}</h1>
                {currentArticle.tags && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {currentArticle.tags.map(tag => (
                      <span key={tag} style={{ background: `${currentSection.color}15`, border: `1px solid ${currentSection.color}25`, color: currentSection.color, fontSize: '10.5px', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>{tag}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Article blocks */}
              {currentArticle.content.map((block, i) => (
                <div key={i}>
                  {block.type === 'text' && (
                    <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13.5px', lineHeight: 1.8, marginBottom: '16px', margin: '0 0 16px' }}>{block.content as string}</p>
                  )}
                  {block.type === 'heading' && (
                    <h3 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, margin: '24px 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '3px', height: '16px', borderRadius: '2px', background: currentSection.color }} />
                      {block.content as string}
                    </h3>
                  )}
                  {block.type === 'code' && <CodeBlock code={block.content as string} lang={block.lang ?? 'code'} />}
                  {block.type === 'tip' && (
                    <div style={{ display: 'flex', gap: '12px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(0,210,255,0.07)', border: '1px solid rgba(0,210,255,0.18)', marginBottom: '14px' }}>
                      <i className="pi pi-info-circle" style={{ color: '#00D2FF', fontSize: '14px', flexShrink: 0, marginTop: '1px' }} />
                      <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px', lineHeight: 1.6 }}>{block.content as string}</span>
                    </div>
                  )}
                  {block.type === 'warning' && (
                    <div style={{ display: 'flex', gap: '12px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(255,107,53,0.07)', border: '1px solid rgba(255,107,53,0.2)', marginBottom: '14px' }}>
                      <i className="pi pi-exclamation-triangle" style={{ color: '#FF6B35', fontSize: '14px', flexShrink: 0, marginTop: '1px' }} />
                      <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px', lineHeight: 1.6 }}>{block.content as string}</span>
                    </div>
                  )}
                  {block.type === 'list' && (
                    <ul style={{ margin: '0 0 16px', paddingLeft: '0', listStyle: 'none' }}>
                      {(block.content as string[]).map((item, idx) => (
                        <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '5px 0', color: 'rgba(255,255,255,0.65)', fontSize: '13.5px' }}>
                          <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: currentSection.color, flexShrink: 0, marginTop: '7px' }} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              {/* Navigation links */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <button style={{ background: 'none', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '9px', padding: '8px 16px', color: 'rgba(255,255,255,0.4)', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#fff'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.15)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.4)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; }}
                >
                  <i className="pi pi-arrow-left" style={{ fontSize: '11px' }} /> Previous
                </button>
                <button style={{ background: 'none', border: `1px solid ${currentSection.color}35`, borderRadius: '9px', padding: '8px 16px', color: currentSection.color, fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s' }}>
                  Next <i className="pi pi-arrow-right" style={{ fontSize: '11px' }} />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
