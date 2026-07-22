import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, ShieldCheck, Wrench, Search, ChevronRight, CheckCircle2, ArrowRight } from 'lucide-react';

export default function PolicyAudit({ scanResults, onApplyFix }) {
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedFixes, setAppliedFixes] = useState({});

  if (!scanResults || !scanResults.findings) {
    return (
      <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
        <ShieldCheck size={48} color="var(--accent-green)" style={{ margin: '0 auto 1rem' }} />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Security Findings Detected</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Run a security scan on your IaC code to generate OPA audit findings.
        </p>
      </div>
    );
  }

  const findings = scanResults.findings;
  
  const filteredFindings = findings.filter(item => {
    const matchesSev = severityFilter === 'ALL' || item.severity === severityFilter;
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.ruleId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSev && matchesSearch;
  });

  const handleFixClick = (finding) => {
    onApplyFix(finding);
    setAppliedFixes(prev => ({ ...prev, [finding.id]: true }));
  };

  return (
    <div className="glass-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={20} color="var(--accent-orange)" />
            Policy-as-Code (OPA) Audit & Remediation Diffs
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Found {findings.length} security risks across Policy Rules & Secret Regex Scanners
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search rules, CIS IDs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2rem', width: '200px', fontSize: '0.8rem' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(0,0,0,0.2)', padding: '0.2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--bg-surface-border)' }}>
            {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                style={{
                  padding: '0.25rem 0.6rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: severityFilter === sev ? 'var(--accent-orange)' : 'transparent',
                  color: severityFilter === sev ? '#ffffff' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredFindings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          No findings match your filter criteria.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredFindings.map((item) => {
            const isFixed = appliedFixes[item.id];
            const badgeClass = `badge badge-${item.severity.toLowerCase()}`;

            return (
              <div
                key={item.id}
                style={{
                  background: 'rgba(0,0,0,0.2)',
                  border: `1px solid ${isFixed ? 'var(--accent-green)' : 'var(--bg-surface-border)'}`,
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span className={badgeClass}>{item.severity}</span>
                      <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', background: 'rgba(0,240,255,0.1)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
                        {item.ruleId}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        Line {item.line}
                      </span>
                      {item.entropy && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent-purple)', background: 'rgba(168,85,247,0.15)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
                          Entropy: {item.entropy}
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{item.title}</h3>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {item.description}
                    </p>
                  </div>

                  <button
                    onClick={() => handleFixClick(item)}
                    disabled={isFixed}
                    className={`btn btn-sm ${isFixed ? 'btn-outline' : 'btn-primary'}`}
                    style={isFixed ? { borderColor: 'var(--accent-green)', color: 'var(--accent-green)' } : {}}
                  >
                    {isFixed ? (
                      <>
                        <CheckCircle2 size={14} /> Remediation Applied
                      </>
                    ) : (
                      <>
                        <Wrench size={14} /> Apply Quick Fix
                      </>
                    )}
                  </button>
                </div>

                <div style={{ marginTop: '0.75rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Remediation Diff (Before vs After)
                  </div>
                  <div className="diff-box">
                    <div className="diff-before">
                      <div style={{ fontSize: '0.7rem', color: 'var(--accent-red)', fontWeight: 700, marginBottom: '0.2rem' }}>BEFORE (NON-COMPLIANT):</div>
                      {item.beforeCode || item.matchedSnippet}
                    </div>
                    <div className="diff-after">
                      <div style={{ fontSize: '0.7rem', color: 'var(--accent-green)', fontWeight: 700, marginBottom: '0.2rem' }}>AFTER (OPA REMEDIATED):</div>
                      {item.afterCode}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
