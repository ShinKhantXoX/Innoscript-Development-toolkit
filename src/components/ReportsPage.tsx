import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Report {
  id: string; title: string; type: string; status: 'ready' | 'generating' | 'scheduled';
  generated: string; size: string; color: string; icon: string; description: string;
}

const REPORT_TEMPLATES = [
  { id: 'api-perf', title: 'API Performance Report', icon: 'pi pi-bolt', color: '#FF6B35', description: 'Detailed analysis of API endpoints, response times, and error rates' },
  { id: 'deploy-summary', title: 'Deployment Summary', icon: 'pi pi-server', color: '#00D2FF', description: 'Overview of all deployments across environments with status tracking' },
  { id: 'security-audit', title: 'Security Audit', icon: 'pi pi-shield', color: '#FF3CAC', description: 'Comprehensive security assessment of vault access and API usage' },
  { id: 'usage-analytics', title: 'Usage Analytics', icon: 'pi pi-chart-line', color: '#784BA0', description: 'Team usage patterns, tool adoption rates, and productivity metrics' },
  { id: 'build-stats', title: 'Build Statistics', icon: 'pi pi-cog', color: '#00D464', description: 'CI/CD pipeline performance, build times, and test coverage' },
  { id: 'cost-analysis', title: 'Cost Analysis', icon: 'pi pi-dollar', color: '#FF6B35', description: 'Resource consumption, API costs, and budget utilization' },
];

const INIT_REPORTS: Report[] = [
  { id: 'r1', title: 'API Performance Report', type: 'api-perf', status: 'ready', generated: 'Mar 10, 2026', size: '2.4 MB', color: '#FF6B35', icon: 'pi pi-bolt', description: 'Q1 2026 API performance analysis' },
  { id: 'r2', title: 'Deployment Summary', type: 'deploy-summary', status: 'ready', generated: 'Mar 8, 2026', size: '1.1 MB', color: '#00D2FF', icon: 'pi pi-server', description: 'February deployments overview' },
  { id: 'r3', title: 'Security Audit', type: 'security-audit', status: 'ready', generated: 'Mar 5, 2026', size: '3.2 MB', color: '#FF3CAC', icon: 'pi pi-shield', description: 'Monthly security assessment' },
  { id: 'r4', title: 'Usage Analytics', type: 'usage-analytics', status: 'scheduled', generated: 'Scheduled for Mar 15', size: '—', color: '#784BA0', icon: 'pi pi-chart-line', description: 'Q1 team usage report' },
];

const REPORT_INSIGHTS: Record<string, string[]> = {
  'api-perf': ['99.2% uptime achieved this quarter', 'Average response time improved by 18%', '2.4M total API calls processed', '0.32% error rate (target: <0.5%)'],
  'deploy-summary': ['38 total deployments this period', '94.7% deployment success rate', '2m 48s average deployment time', 'Zero production incidents'],
  'security-audit': ['No critical vulnerabilities found', '8 secrets rotated proactively', 'All API endpoints secured with OAuth2', '100% MFA adoption by team'],
  default: ['Report generated successfully', 'All metrics within acceptable thresholds', 'No anomalies detected', 'Data current as of generation date'],
};

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>(INIT_REPORTS);
  const [generating, setGenerating] = useState<string | null>(null);
  const [preview, setPreview] = useState<Report | null>(null);
  const [activeTab, setActiveTab] = useState<'generated' | 'templates'>('generated');

  const generateReport = async (template: typeof REPORT_TEMPLATES[0]) => {
    setGenerating(template.id);
    await new Promise(r => setTimeout(r, 2500));
    const newReport: Report = {
      id: 'r_' + Date.now(),
      title: template.title,
      type: template.id,
      status: 'ready',
      generated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      size: `${(1 + Math.random() * 3).toFixed(1)} MB`,
      color: template.color,
      icon: template.icon,
      description: template.description,
    };
    setReports(prev => [newReport, ...prev]);
    setGenerating(null);
    setActiveTab('generated');
  };

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#fff', fontWeight: 800 }}>Reports</h2>
          <p style={{ margin: '3px 0 0', color: 'rgba(255,255,255,0.35)', fontSize: '12.5px' }}>Generate and download system reports</p>
        </div>
        <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '3px' }}>
          {(['generated', 'templates'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{ height: '32px', padding: '0 16px', borderRadius: '7px', background: activeTab === t ? 'rgba(255,60,172,0.18)' : 'transparent', border: `1px solid ${activeTab === t ? 'rgba(255,60,172,0.35)' : 'transparent'}`, color: activeTab === t ? '#FF3CAC' : 'rgba(255,255,255,0.35)', fontSize: '12.5px', fontWeight: activeTab === t ? 700 : 400, cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize' }}>
              {t === 'generated' ? `Generated (${reports.length})` : 'Templates'}
            </button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {activeTab === 'generated' ? (
          <motion.div key="gen" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '12px' }}>
              {reports.map((report, i) => (
                <motion.div key={report.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                  style={{ borderRadius: '14px', padding: '18px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', position: 'relative', overflow: 'hidden', cursor: 'pointer', transition: 'border-color 0.2s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = `${report.color}35`}
                  onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'}
                  onClick={() => report.status === 'ready' && setPreview(report)}
                >
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, ${report.color}70, transparent)` }} />
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: `${report.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <i className={report.icon} style={{ color: report.color, fontSize: '16px' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ color: '#fff', fontWeight: 700, fontSize: '13.5px', marginBottom: '3px' }}>{report.title}</div>
                      <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11.5px' }}>{report.description}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: '5px', borderRadius: '6px', padding: '3px 9px', fontSize: '10.5px', fontWeight: 700,
                      background: report.status === 'ready' ? 'rgba(0,212,100,0.12)' : report.status === 'generating' ? 'rgba(255,107,53,0.12)' : 'rgba(120,75,160,0.12)',
                      color: report.status === 'ready' ? '#00D464' : report.status === 'generating' ? '#FF6B35' : '#784BA0',
                      border: `1px solid ${report.status === 'ready' ? 'rgba(0,212,100,0.25)' : report.status === 'generating' ? 'rgba(255,107,53,0.25)' : 'rgba(120,75,160,0.25)'}`,
                    }}>
                      <i className={report.status === 'ready' ? 'pi pi-check-circle' : report.status === 'generating' ? 'pi pi-spin pi-spinner' : 'pi pi-clock'} style={{ fontSize: '9px' }} />
                      {report.status === 'ready' ? 'Ready' : report.status === 'generating' ? 'Generating…' : 'Scheduled'}
                    </span>
                    <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px' }}>{report.generated}</span>
                    {report.size !== '—' && <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11px' }}>{report.size}</span>}
                  </div>

                  {report.status === 'ready' && (
                    <div style={{ display: 'flex', gap: '7px' }}>
                      <button onClick={e => { e.stopPropagation(); setPreview(report); }} style={{ flex: 1, height: '32px', borderRadius: '7px', background: `${report.color}18`, border: `1px solid ${report.color}30`, color: report.color, fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <i className="pi pi-eye" style={{ fontSize: '10px' }} /> Preview
                      </button>
                      <button onClick={e => e.stopPropagation()} style={{ flex: 1, height: '32px', borderRadius: '7px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <i className="pi pi-download" style={{ fontSize: '10px' }} /> Export
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key="tmpl" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
              {REPORT_TEMPLATES.map((tmpl, i) => (
                <motion.div key={tmpl.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                  style={{ borderRadius: '14px', padding: '20px', background: 'rgba(255,255,255,0.025)', border: `1px solid rgba(255,255,255,0.07)`, transition: 'all 0.25s', cursor: 'default' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = `${tmpl.color}35`; (e.currentTarget as HTMLDivElement).style.background = `${tmpl.color}08`; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.025)'; }}
                >
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${tmpl.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                    <i className={tmpl.icon} style={{ color: tmpl.color, fontSize: '18px' }} />
                  </div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: '14px', marginBottom: '5px' }}>{tmpl.title}</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px', lineHeight: 1.55, marginBottom: '16px' }}>{tmpl.description}</div>
                  <button
                    onClick={() => generateReport(tmpl)}
                    disabled={!!generating}
                    style={{ width: '100%', height: '36px', borderRadius: '9px', border: 'none', cursor: generating ? 'not-allowed' : 'pointer', background: generating === tmpl.id ? `${tmpl.color}20` : `linear-gradient(135deg, ${tmpl.color}CC, ${tmpl.color}88)`, color: '#fff', fontSize: '12.5px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', opacity: generating && generating !== tmpl.id ? 0.4 : 1, transition: 'all 0.2s' }}
                  >
                    {generating === tmpl.id
                      ? <><i className="pi pi-spin pi-spinner" style={{ fontSize: '11px' }} />Generating…</>
                      : <><i className="pi pi-file-export" style={{ fontSize: '11px' }} />Generate Report</>}
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview modal */}
      <AnimatePresence>
        {preview && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.78)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', backdropFilter: 'blur(8px)' }}
            onClick={() => setPreview(null)}
          >
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: '600px', maxHeight: '80vh', borderRadius: '18px', background: '#04080F', border: `1px solid ${preview.color}25`, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: `0 30px 80px rgba(0,0,0,0.8), 0 0 40px ${preview.color}10` }}
            >
              <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: `${preview.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className={preview.icon} style={{ color: preview.color, fontSize: '16px' }} />
                </div>
                <div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>{preview.title}</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11.5px' }}>Generated {preview.generated}</div>
                </div>
                <button onClick={() => setPreview(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: '20px', lineHeight: 1 }}>×</button>
              </div>
              <div style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
                {/* Summary section */}
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ color: preview.color, fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 12px' }}>Executive Summary</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {(REPORT_INSIGHTS[preview.type] ?? REPORT_INSIGHTS.default).map((insight, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '9px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                      >
                        <i className="pi pi-check" style={{ color: preview.color, fontSize: '11px', flexShrink: 0 }} />
                        <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>{insight}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
                {/* Metrics */}
                <div>
                  <h4 style={{ color: preview.color, fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 12px' }}>Key Metrics</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[['Period', 'March 2026'], ['Data Points', '14,832'], ['Coverage', '100%'], ['Size', preview.size]].map(([k, v]) => (
                      <div key={k} style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10.5px' }}>{k}</div>
                        <div style={{ color: '#fff', fontWeight: 600, fontSize: '13px' }}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '10px' }}>
                <button onClick={() => setPreview(null)} style={{ flex: 1, height: '38px', borderRadius: '9px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', color: 'rgba(255,255,255,0.5)', fontSize: '13px', cursor: 'pointer' }}>Close</button>
                <button style={{ flex: 2, height: '38px', borderRadius: '9px', background: `linear-gradient(135deg, ${preview.color}CC, ${preview.color}88)`, border: 'none', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}>
                  <i className="pi pi-download" style={{ fontSize: '12px' }} /> Download PDF
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
