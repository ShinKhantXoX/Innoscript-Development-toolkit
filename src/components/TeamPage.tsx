import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Member {
  id: string; name: string; email: string; role: 'admin' | 'developer' | 'viewer' | 'devops';
  status: 'active' | 'away' | 'offline'; joined: string; lastSeen: string;
  builds: number; deploys: number; color: string; initials: string;
}

const ROLE_CONFIG = {
  admin: { color: '#FF6B35', label: 'Admin', icon: 'pi pi-star' },
  developer: { color: '#00D2FF', label: 'Developer', icon: 'pi pi-code' },
  viewer: { color: '#784BA0', label: 'Viewer', icon: 'pi pi-eye' },
  devops: { color: '#00D464', label: 'DevOps', icon: 'pi pi-server' },
};

const STATUS_CONFIG = {
  active: { color: '#00D464', label: 'Active' },
  away: { color: '#FF6B35', label: 'Away' },
  offline: { color: 'rgba(255,255,255,0.2)', label: 'Offline' },
};

const INIT_MEMBERS: Member[] = [
  { id: '1', name: 'Portal Administrator', email: 'admin@innoscript.dev', role: 'admin', status: 'active', joined: 'Jan 2024', lastSeen: 'Just now', builds: 142, deploys: 38, color: '#FF6B35', initials: 'PA' },
  { id: '2', name: 'Dev Engineer', email: 'dev@innoscript.dev', role: 'developer', status: 'active', joined: 'Jan 2024', lastSeen: '5m ago', builds: 89, deploys: 22, color: '#00D2FF', initials: 'DE' },
  { id: '3', name: 'Sarah Chen', email: 'sarah@innoscript.dev', role: 'developer', status: 'away', joined: 'Feb 2024', lastSeen: '2h ago', builds: 54, deploys: 12, color: '#FF3CAC', initials: 'SC' },
  { id: '4', name: 'Marcus Williams', email: 'marcus@innoscript.dev', role: 'devops', status: 'active', joined: 'Mar 2024', lastSeen: '10m ago', builds: 31, deploys: 67, color: '#00D464', initials: 'MW' },
  { id: '5', name: 'Priya Sharma', email: 'priya@innoscript.dev', role: 'developer', status: 'offline', joined: 'Mar 2024', lastSeen: '1d ago', builds: 28, deploys: 5, color: '#784BA0', initials: 'PS' },
  { id: '6', name: 'Alex Johnson', email: 'alex@innoscript.dev', role: 'viewer', status: 'offline', joined: 'Apr 2024', lastSeen: '3d ago', builds: 0, deploys: 0, color: '#FF6B35', initials: 'AJ' },
];

const PERMISSIONS: Record<string, Record<string, boolean>> = {
  'View Dashboard': { admin: true, developer: true, devops: true, viewer: true },
  'Code Generator': { admin: true, developer: true, devops: false, viewer: false },
  'UI Generator': { admin: true, developer: true, devops: false, viewer: false },
  'API Builder': { admin: true, developer: true, devops: true, viewer: false },
  'Deploy Engine': { admin: true, developer: false, devops: true, viewer: false },
  'Secure Vault': { admin: true, developer: false, devops: false, viewer: false },
  'Analytics': { admin: true, developer: true, devops: true, viewer: true },
  'Team Management': { admin: true, developer: false, devops: false, viewer: false },
};

export const TeamPage: React.FC = () => {
  const [members, setMembers] = useState<Member[]>(INIT_MEMBERS);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [showInvite, setShowInvite] = useState(false);
  const [activeTab, setActiveTab] = useState<'members' | 'permissions' | 'activity'>('members');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Member['role']>('developer');
  const [inviteSent, setInviteSent] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const handleInvite = () => {
    setInviteSent(true);
    setTimeout(() => { setInviteSent(false); setShowInvite(false); setInviteEmail(''); }, 2000);
  };

  const removeMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
    setSelectedMember(null);
  };

  const ACTIVITY = [
    { member: 'Portal Administrator', action: 'deployed to Production', time: '2h ago', color: '#FF6B35', icon: 'pi pi-cloud-upload' },
    { member: 'Dev Engineer', action: 'generated a React component', time: '3h ago', color: '#00D2FF', icon: 'pi pi-code' },
    { member: 'Sarah Chen', action: 'added a new secret to Vault', time: '5h ago', color: '#FF3CAC', icon: 'pi pi-shield' },
    { member: 'Marcus Williams', action: 'ran 3 API Builder tests', time: '6h ago', color: '#00D464', icon: 'pi pi-bolt' },
    { member: 'Portal Administrator', action: 'updated Config Hub settings', time: '1d ago', color: '#FF6B35', icon: 'pi pi-cog' },
    { member: 'Priya Sharma', action: 'generated an analytics report', time: '2d ago', color: '#784BA0', icon: 'pi pi-chart-bar' },
  ];

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#fff', fontWeight: 800 }}>Team</h2>
          <p style={{ margin: '3px 0 0', color: 'rgba(255,255,255,0.35)', fontSize: '12.5px' }}>{members.length} members · {members.filter(m => m.status === 'active').length} online now</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {/* View toggle */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '2px' }}>
            {(['grid', 'list'] as const).map(v => (
              <button key={v} onClick={() => setView(v)} style={{ width: '30px', height: '28px', borderRadius: '6px', background: view === v ? 'rgba(255,255,255,0.08)' : 'transparent', border: 'none', cursor: 'pointer', color: view === v ? '#fff' : 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className={v === 'grid' ? 'pi pi-th-large' : 'pi pi-list'} style={{ fontSize: '12px' }} />
              </button>
            ))}
          </div>
          <button onClick={() => setShowInvite(true)} style={{ height: '36px', padding: '0 18px', borderRadius: '9px', background: 'linear-gradient(135deg, #00D2FF, #784BA0)', border: 'none', color: '#fff', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', boxShadow: '0 4px 16px rgba(0,210,255,0.25)' }}>
            <i className="pi pi-user-plus" style={{ fontSize: '11px' }} /> Invite Member
          </button>
        </div>
      </motion.div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0', background: 'rgba(255,255,255,0.025)', borderRadius: '10px', padding: '3px', alignSelf: 'flex-start' }}>
        {(['members', 'permissions', 'activity'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{ height: '32px', padding: '0 18px', borderRadius: '7px', background: activeTab === t ? 'rgba(0,210,255,0.15)' : 'transparent', border: `1px solid ${activeTab === t ? 'rgba(0,210,255,0.3)' : 'transparent'}`, color: activeTab === t ? '#00D2FF' : 'rgba(255,255,255,0.35)', fontSize: '12.5px', fontWeight: activeTab === t ? 700 : 400, cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize' }}>{t}</button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'members' && (
          <motion.div key="members" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {view === 'grid' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
                {members.map((member, i) => {
                  const role = ROLE_CONFIG[member.role];
                  const status = STATUS_CONFIG[member.status];
                  return (
                    <motion.div key={member.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                      style={{ borderRadius: '14px', padding: '20px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer', transition: 'all 0.2s', position: 'relative', overflow: 'hidden' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = `${member.color}35`; (e.currentTarget as HTMLDivElement).style.background = `${member.color}06`; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.025)'; }}
                      onClick={() => setSelectedMember(member)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: `linear-gradient(135deg, ${member.color}, ${member.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 4px 16px ${member.color}30` }}>
                            <span style={{ color: '#fff', fontWeight: 800, fontSize: '16px' }}>{member.initials}</span>
                          </div>
                          <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '12px', height: '12px', borderRadius: '50%', background: status.color, border: '2px solid #04080F', boxShadow: `0 0 6px ${status.color}` }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ color: '#fff', fontWeight: 700, fontSize: '13.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.name}</div>
                          <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.email}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ background: `${role.color}18`, border: `1px solid ${role.color}35`, borderRadius: '6px', padding: '3px 9px', color: role.color, fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <i className={role.icon} style={{ fontSize: '9px' }} />{role.label}
                        </span>
                        <span style={{ color: status.color, fontSize: '11px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: status.color, display: 'inline-block' }} />{status.label}
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        {[['Builds', member.builds], ['Deploys', member.deploys]].map(([k, v]) => (
                          <div key={String(k)} style={{ padding: '7px 9px', borderRadius: '7px', background: 'rgba(255,255,255,0.025)', textAlign: 'center' }}>
                            <div style={{ color: member.color, fontSize: '15px', fontWeight: 800 }}>{v}</div>
                            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px' }}>{k}</div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div style={{ borderRadius: '14px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Member', 'Role', 'Status', 'Joined', 'Builds', 'Deploys', 'Last Seen', ''].map(h => (
                        <th key={h} style={{ padding: '11px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.25)', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {members.map(member => {
                      const role = ROLE_CONFIG[member.role];
                      const status = STATUS_CONFIG[member.status];
                      return (
                        <tr key={member.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.15s', cursor: 'pointer' }}
                          onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,255,255,0.02)'}
                          onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'}
                        >
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: `linear-gradient(135deg, ${member.color}, ${member.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <span style={{ color: '#fff', fontWeight: 800, fontSize: '12px' }}>{member.initials}</span>
                              </div>
                              <div>
                                <div style={{ color: '#fff', fontWeight: 600, fontSize: '13px' }}>{member.name}</div>
                                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>{member.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ background: `${role.color}18`, borderRadius: '5px', padding: '2px 8px', color: role.color, fontSize: '11px', fontWeight: 700 }}>{role.label}</span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ color: status.color, fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: status.color, display: 'inline-block' }} />{status.label}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{member.joined}</td>
                          <td style={{ padding: '12px 16px', color: member.color, fontSize: '13px', fontWeight: 700 }}>{member.builds}</td>
                          <td style={{ padding: '12px 16px', color: member.color, fontSize: '13px', fontWeight: 700 }}>{member.deploys}</td>
                          <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>{member.lastSeen}</td>
                          <td style={{ padding: '12px 16px' }}>
                            {member.id !== '1' && (
                              <button onClick={() => removeMember(member.id)} style={{ background: 'rgba(255,60,172,0.08)', border: '1px solid rgba(255,60,172,0.15)', borderRadius: '6px', width: '28px', height: '28px', cursor: 'pointer', color: 'rgba(255,60,172,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
                                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,60,172,0.18)'; (e.currentTarget as HTMLButtonElement).style.color = '#FF3CAC'; }}
                                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,60,172,0.08)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,60,172,0.5)'; }}
                              >
                                <i className="pi pi-trash" style={{ fontSize: '10px' }} />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'permissions' && (
          <motion.div key="perm" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ borderRadius: '14px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ padding: '12px 20px', textAlign: 'left', color: 'rgba(255,255,255,0.3)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>Feature</th>
                  {Object.keys(ROLE_CONFIG).map(role => (
                    <th key={role} style={{ padding: '12px 20px', textAlign: 'center', color: ROLE_CONFIG[role as keyof typeof ROLE_CONFIG].color, fontSize: '11px', fontWeight: 700, textTransform: 'capitalize', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{ROLE_CONFIG[role as keyof typeof ROLE_CONFIG].label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(PERMISSIONS).map(([feature, perms]) => (
                  <tr key={feature} style={{ borderBottom: '1px solid rgba(255,255,255,0.025)' }}>
                    <td style={{ padding: '12px 20px', color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>{feature}</td>
                    {Object.keys(ROLE_CONFIG).map(role => (
                      <td key={role} style={{ padding: '12px 20px', textAlign: 'center' }}>
                        {perms[role]
                          ? <i className="pi pi-check-circle" style={{ color: '#00D464', fontSize: '14px' }} />
                          : <i className="pi pi-times-circle" style={{ color: 'rgba(255,255,255,0.12)', fontSize: '14px' }} />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {activeTab === 'activity' && (
          <motion.div key="activity" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}
          >
            {ACTIVITY.map((act, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${act.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className={act.icon} style={{ color: act.color, fontSize: '13px' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ color: '#fff', fontWeight: 600, fontSize: '13px' }}>{act.member}</span>
                  <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px' }}> {act.action}</span>
                </div>
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11.5px', flexShrink: 0 }}>{act.time}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invite modal */}
      <AnimatePresence>
        {showInvite && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', backdropFilter: 'blur(8px)' }}
            onClick={() => { setShowInvite(false); setInviteSent(false); }}
          >
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: '440px', borderRadius: '18px', background: '#04080F', border: '1px solid rgba(0,210,255,0.2)', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.8)' }}
            >
              <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: 'rgba(0,210,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="pi pi-user-plus" style={{ color: '#00D2FF', fontSize: '14px' }} />
                </div>
                <span style={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>Invite Team Member</span>
                <button onClick={() => setShowInvite(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: '18px' }}>×</button>
              </div>
              <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {inviteSent ? (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '20px' }}>
                    <i className="pi pi-check-circle" style={{ fontSize: '32px', color: '#00D464', marginBottom: '10px', display: 'block' }} />
                    <div style={{ color: '#fff', fontWeight: 700, fontSize: '16px', marginBottom: '5px' }}>Invitation Sent!</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12.5px' }}>An email was sent to {inviteEmail}</div>
                  </motion.div>
                ) : (
                  <>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11.5px', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Email Address</label>
                      <input value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="colleague@company.com" type="email" style={{ width: '100%', height: '38px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', color: '#fff', fontSize: '13px', padding: '0 12px', outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11.5px', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Role</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        {(Object.keys(ROLE_CONFIG) as Member['role'][]).map(r => {
                          const rc = ROLE_CONFIG[r];
                          return (
                            <button key={r} onClick={() => setInviteRole(r)} style={{ padding: '10px', borderRadius: '9px', background: inviteRole === r ? `${rc.color}15` : 'rgba(255,255,255,0.03)', border: `1px solid ${inviteRole === r ? rc.color + '35' : 'rgba(255,255,255,0.08)'}`, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}>
                              <i className={rc.icon} style={{ color: inviteRole === r ? rc.color : 'rgba(255,255,255,0.3)', fontSize: '12px' }} />
                              <span style={{ color: inviteRole === r ? '#fff' : 'rgba(255,255,255,0.45)', fontSize: '12.5px', fontWeight: inviteRole === r ? 600 : 400 }}>{rc.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                      <button onClick={() => setShowInvite(false)} style={{ flex: 1, height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', color: 'rgba(255,255,255,0.5)', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                      <button onClick={handleInvite} disabled={!inviteEmail} style={{ flex: 2, height: '40px', borderRadius: '10px', background: inviteEmail ? 'linear-gradient(135deg, #00D2FF, #784BA0)' : 'rgba(255,255,255,0.07)', border: 'none', color: inviteEmail ? '#fff' : 'rgba(255,255,255,0.25)', fontSize: '13px', fontWeight: 700, cursor: inviteEmail ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}>
                        <i className="pi pi-send" style={{ fontSize: '11px' }} /> Send Invitation
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
