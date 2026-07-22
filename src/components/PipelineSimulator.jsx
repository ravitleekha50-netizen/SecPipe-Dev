import React, { useState } from 'react';
import { Play, GitBranch, CheckCircle2, XCircle, AlertTriangle, ShieldCheck, Terminal, Settings } from 'lucide-react';

export default function PipelineSimulator({ scanResults, fileType }) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [blockOnCritical, setBlockOnCritical] = useState(true);
  const [pipelineLogs, setPipelineLogs] = useState([]);
  const [pipelineStatus, setPipelineStatus] = useState('IDLE');

  const runPipeline = () => {
    setIsRunning(true);
    setCurrentStep(1);
    setPipelineStatus('RUNNING');
    setPipelineLogs(['[INFO] Initializing SecPipe Dev GitHub Action Runner v3.4.2...']);

    setTimeout(() => {
      setPipelineLogs(prev => [...prev, '[HOOK] Running Git pre-commit secret detection scanner...']);
      const secretsCount = scanResults?.findings.filter(f => f.category === 'Secret Leakage').length || 0;
      if (secretsCount > 0) {
        setPipelineLogs(prev => [...prev, `[WARN] Git Hook Warning: Found ${secretsCount} exposed high-entropy secrets.`]);
      } else {
        setPipelineLogs(prev => [...prev, '[PASS] Pre-commit hook: Zero exposed credentials detected.']);
      }
      setCurrentStep(2);
    }, 1200);

    setTimeout(() => {
      setPipelineLogs(prev => [...prev, '[OPA] Compiling Policy Rego Rules & Scanning IaC AST...']);
      const criticals = scanResults?.metrics.critical || 0;
      const highs = scanResults?.metrics.high || 0;
      setPipelineLogs(prev => [...prev, `[AUDIT] Findings Breakdown: ${criticals} CRITICAL, ${highs} HIGH vulnerabilities.`]);
      setCurrentStep(3);
    }, 2400);

    setTimeout(() => {
      const criticals = scanResults?.metrics.critical || 0;
      setPipelineLogs(prev => [...prev, '[GATE] Evaluating CI/CD Policy Enforcer Gate...']);

      if (blockOnCritical && criticals > 0) {
        setPipelineLogs(prev => [
          ...prev,
          `[FAIL] CI/CD BUILD BLOCKED! Enforcer Gate policy failed (Critical issues: ${criticals} > threshold 0).`,
          '[EXIT] Pipeline terminated with exit code 1. Deployment aborted.'
        ]);
        setPipelineStatus('BLOCKED');
      } else {
        setPipelineLogs(prev => [
          ...prev,
          '[SUCCESS] Security compliance passed all threshold gates.',
          '[DEPLOY] GitHub Action Artifact verified and signed with Cosign key.',
          '[EXIT] Pipeline completed cleanly with exit code 0.'
        ]);
        setPipelineStatus('PASSED');
      }
      setCurrentStep(4);
      setIsRunning(false);
    }, 3600);
  };

  const steps = [
    { num: 1, title: 'Pre-Commit Hook', desc: 'Git Secret Entropy Check' },
    { num: 2, title: 'OPA Rego Audit', desc: 'Policy-as-Code Analysis' },
    { num: 3, title: 'Threshold Enforcement', desc: 'Gate Policy Evaluation' },
    { num: 4, title: 'Build Outcome', desc: 'Pass / Blocked Status' }
  ];

  return (
    <div className="glass-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <GitBranch size={20} color="var(--accent-blue)" />
            CI/CD Pipeline & GitHub Action Security Simulator
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Simulate pre-commit hooks and automated build blocking gates in your CI/CD workflow
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={blockOnCritical}
              onChange={(e) => setBlockOnCritical(e.target.checked)}
              style={{ accentColor: 'var(--accent-orange)' }}
            />
            Block build on Critical issues
          </label>

          <button onClick={runPipeline} disabled={isRunning} className="btn btn-primary btn-sm">
            <Play size={14} />
            {isRunning ? 'Executing CI/CD Run...' : 'Trigger Pipeline Run'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {steps.map((step) => {
          const isActive = currentStep === step.num;
          const isDone = currentStep > step.num;
          let borderColor = 'var(--bg-surface-border)';
          let statusBg = 'rgba(0,0,0,0.2)';

          if (isDone) {
            borderColor = 'var(--accent-green)';
          } else if (isActive) {
            borderColor = 'var(--accent-orange)';
            statusBg = 'rgba(255, 85, 0, 0.15)';
          }

          if (step.num === 4 && pipelineStatus === 'BLOCKED') {
            borderColor = 'var(--accent-red)';
            statusBg = 'rgba(239, 68, 68, 0.15)';
          }

          return (
            <div
              key={step.num}
              style={{
                background: statusBg,
                border: `1px solid ${borderColor}`,
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                transition: 'all 0.3s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="font-mono" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-blue)' }}>
                  STAGE 0{step.num}
                </span>
                {isDone && <CheckCircle2 size={16} color="var(--accent-green)" />}
                {step.num === 4 && pipelineStatus === 'BLOCKED' && <XCircle size={16} color="var(--accent-red)" />}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{step.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{step.desc}</div>
            </div>
          );
        })}
      </div>

      <div style={{ background: 'var(--code-bg)', border: '1px solid var(--bg-surface-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 1rem', background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Terminal size={15} color="var(--accent-orange)" />
            <span className="font-mono" style={{ fontSize: '0.8rem', fontWeight: 600 }}>GitHub Action Runner Log Output</span>
          </div>

          <span className="font-mono" style={{ fontSize: '0.75rem' }}>
            Status: {pipelineStatus === 'PASSED' && <strong style={{ color: 'var(--accent-green)' }}>BUILD PASSED</strong>}
            {pipelineStatus === 'BLOCKED' && <strong style={{ color: 'var(--accent-red)' }}>BUILD BLOCKED</strong>}
            {pipelineStatus === 'RUNNING' && <strong style={{ color: 'var(--accent-yellow)' }}>RUNNING...</strong>}
            {pipelineStatus === 'IDLE' && <span style={{ color: 'var(--text-dim)' }}>STANDBY</span>}
          </span>
        </div>

        <div className="font-mono" style={{ padding: '1rem', minHeight: '180px', fontSize: '0.825rem', lineHeight: '1.6', color: '#e2e8f0', overflowY: 'auto' }}>
          {pipelineLogs.length === 0 ? (
            <div style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>
              Click "Trigger Pipeline Run" to start automated GitHub Actions simulation.
            </div>
          ) : (
            pipelineLogs.map((log, i) => {
              let logColor = '#cbd5e1';
              if (log.includes('[FAIL]')) logColor = 'var(--accent-red)';
              else if (log.includes('[PASS]') || log.includes('[SUCCESS]')) logColor = 'var(--accent-green)';
              else if (log.includes('[WARN]')) logColor = 'var(--accent-yellow)';
              else if (log.includes('[OPA]') || log.includes('[HOOK]')) logColor = 'var(--accent-blue)';

              return (
                <div key={i} style={{ color: logColor }}>
                  {log}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
