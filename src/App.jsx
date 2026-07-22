import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import CodeScanner from './components/CodeScanner';
import PolicyAudit from './components/PolicyAudit';
import PipelineSimulator from './components/PipelineSimulator';
import ComplianceRadar from './components/ComplianceRadar';
import ScanHistory from './components/ScanHistory';
import { SAMPLE_TEMPLATES, scanIaCCode } from './utils/scannerEngine';
import { getActiveSession } from './utils/userStore';
import { ShieldCheck, Lock, UserPlus } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeTab, setActiveTab] = useState('scanner');
  const [user, setUser] = useState(() => getActiveSession());
  const [isAuthOpen, setIsAuthOpen] = useState(!getActiveSession());

  const [fileType, setFileType] = useState('terraform');
  const [code, setCode] = useState(SAMPLE_TEMPLATES.terraform);
  const [scanResults, setScanResults] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const results = scanIaCCode(code, fileType);
    setScanResults(results);
  }, [code, fileType]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleManualScan = () => {
    const results = scanIaCCode(code, fileType);
    setScanResults(results);
  };

  const handleApplyFix = (finding) => {
    const lines = code.split('\n');
    const targetIdx = finding.line - 1;
    if (targetIdx >= 0 && targetIdx < lines.length) {
      if (typeof finding.fixAction === 'function') {
        lines[targetIdx] = finding.fixAction(lines[targetIdx]);
      } else if (typeof finding.fixAction === 'string') {
        lines[targetIdx] = finding.fixAction;
      }
      const updatedCode = lines.join('\n');
      setCode(updatedCode);
      const newResults = scanIaCCode(updatedCode, fileType);
      setScanResults(newResults);
    }
  };

  return (
    <div className="app-container">
      <div className="matrix-bg-overlay" />

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        toggleTheme={toggleTheme}
        user={user}
        openAuthModal={() => setIsAuthOpen(true)}
        scoreGrade={scanResults?.metrics.grade}
      />

      <main style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1, position: 'relative' }}>
        {!user ? (
          <div className="glass-card" style={{ padding: '3rem 1.5rem', textAlign: 'center', margin: 'auto 0' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(255,85,0,0.15)',
              color: 'var(--accent-orange)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              border: '1px solid var(--accent-orange)'
            }}>
              <Lock size={32} />
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Account Registration & Login Required</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '500px', margin: '0.5rem auto 1.5rem' }}>
              Please register a new account with a <strong>unique username</strong> or sign in with your credentials to unlock SecPipe Dev IaC Scanner.
            </p>
            <button onClick={() => setIsAuthOpen(true)} className="btn btn-primary">
              <UserPlus size={16} /> Register / Sign In Now
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'scanner' && (
              <>
                <CodeScanner
                  code={code}
                  setCode={setCode}
                  fileType={fileType}
                  setFileType={setFileType}
                  scanResults={scanResults}
                  onScan={handleManualScan}
                  onApplyFix={handleApplyFix}
                />
                <PolicyAudit scanResults={scanResults} onApplyFix={handleApplyFix} />
              </>
            )}

            {activeTab === 'policy' && (
              <PolicyAudit scanResults={scanResults} onApplyFix={handleApplyFix} />
            )}

            {activeTab === 'pipeline' && (
              <PipelineSimulator scanResults={scanResults} fileType={fileType} />
            )}

            {activeTab === 'compliance' && (
              <ComplianceRadar scanResults={scanResults} />
            )}

            {activeTab === 'history' && (
              <ScanHistory scanResults={scanResults} currentCode={code} fileType={fileType} />
            )}
          </>
        )}
      </main>

      <footer className="glass-card" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginTop: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={16} color="var(--accent-blue)" />
          <span>SecPipe Dev v3.4.2 — Mandatory Unique Username Authentication Active</span>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <span>CIS AWS Benchmark 1.4</span>
          <span>NIST 800-53 Rev 5</span>
          <span>OWASP IaC Top 10</span>
        </div>
      </footer>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        setUser={(u) => {
          setUser(u);
          if (u) setIsAuthOpen(false);
        }}
        forcedMode={!user}
      />
    </div>
  );
}
