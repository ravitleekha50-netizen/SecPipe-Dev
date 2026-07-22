import React from 'react';
import Logo from './Logo';
import { Shield, Terminal, GitPullRequest, Radar, History, Moon, Sun, User, Lock, CheckCircle2 } from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  theme,
  toggleTheme,
  user,
  openAuthModal,
  scoreGrade
}) {
  const tabs = [
    { id: 'scanner', label: 'Live Scanner Engine', icon: Shield },
    { id: 'policy', label: 'Policy (OPA) Audit', icon: Terminal },
    { id: 'pipeline', label: 'CI/CD Pipeline', icon: GitPullRequest },
    { id: 'compliance', label: 'Compliance Radar', icon: Radar },
    { id: 'history', label: 'Scan History', icon: History }
  ];

  return (
    <header className="glass-card" style={{ padding: '0.85rem 1.5rem', marginBottom: '0.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Logo />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.3rem 0.75rem', borderRadius: '9999px', border: '1px solid var(--bg-surface-border)' }}>
            <span className="pulse-dot"></span>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
              Engine Status: <strong style={{ color: 'var(--accent-green)' }}>ONLINE</strong>
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={toggleTheme}
            className="btn btn-outline btn-sm"
            title="Toggle Light / Dark Mode"
            style={{ borderRadius: '50%', width: '38px', height: '38px', padding: 0 }}
          >
            {theme === 'dark' ? <Sun size={18} color="#FF8800" /> : <Moon size={18} color="#0077FF" />}
          </button>

          {user ? (
            <div
              onClick={openAuthModal}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.4rem 0.8rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(0, 240, 255, 0.08)',
                border: '1px solid var(--bg-surface-border)',
                cursor: 'pointer'
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent-orange) 0%, var(--accent-blue) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.85rem',
                color: '#fff'
              }}>
                {user.name.charAt(0)}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.name}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)' }}>{user.role}</span>
              </div>
            </div>
          ) : (
            <button onClick={openAuthModal} className="btn btn-primary btn-sm">
              <Lock size={15} /> Sign In / Profile
            </button>
          )}
        </div>
      </div>

      <div style={{ marginTop: '1rem', paddingTop: '0.8rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="tab-nav">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
