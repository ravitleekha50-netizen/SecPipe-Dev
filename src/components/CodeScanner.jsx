import React, { useState } from 'react';
import { SAMPLE_TEMPLATES } from '../utils/scannerEngine';
import { Play, Upload, Code2, AlertTriangle, ShieldAlert, Sparkles, FileText, CheckCircle } from 'lucide-react';

export default function CodeScanner({
  code,
  setCode,
  fileType,
  setFileType,
  scanResults,
  onScan,
  onApplyFix
}) {
  const [fileName, setFileName] = useState('main.tf');

  const handleTemplateChange = (type) => {
    setFileType(type);
    if (type === 'terraform') setFileName('main.tf');
    else if (type === 'kubernetes') setFileName('deployment.yaml');
    else if (type === 'dockerfile') setFileName('Dockerfile');
    else if (type === 'cloudformation') setFileName('template.yaml');

    setCode(SAMPLE_TEMPLATES[type] || '');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setCode(event.target.result);
    };
    reader.readAsText(file);
  };

  const lines = code.split('\n');
  const highlights = scanResults?.lineHighlights || {};

  return (
    <div className="glass-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'rgba(255, 85, 0, 0.15)', color: 'var(--accent-orange)', padding: '0.5rem', borderRadius: 'var(--radius-md)', display: 'flex' }}>
            <Code2 size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>IaC & Secret Code Editor</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Real-time entropy secret detection & Policy-as-Code (OPA) auditing
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <select
            value={fileType}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className="form-input"
            style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          >
            <option value="terraform">Terraform AWS Stack (.tf)</option>
            <option value="kubernetes">Kubernetes Manifest (.yaml)</option>
            <option value="dockerfile">Dockerfile Security Spec</option>
            <option value="cloudformation">AWS CloudFormation (.yaml)</option>
          </select>

          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} />
            Upload File
            <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} accept=".tf,.yaml,.yml,.json,Dockerfile" />
          </label>

          <button onClick={onScan} className="btn btn-primary btn-sm">
            <Play size={14} />
            Run Security Audit
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.3)', padding: '0.5rem 1rem', borderTopLeftRadius: 'var(--radius-md)', borderTopRightRadius: 'var(--radius-md)', border: '1px solid var(--bg-surface-border)', borderBottom: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={15} color="var(--accent-blue)" />
          <span className="font-mono" style={{ fontSize: '0.8rem', fontWeight: 600 }}>{fileName}</span>
          <span className="badge badge-low" style={{ fontSize: '0.65rem' }}>{fileType.toUpperCase()}</span>
        </div>

        {scanResults && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {scanResults.metrics.critical > 0 && (
              <span className="badge badge-critical">
                <ShieldAlert size={12} /> {scanResults.metrics.critical} Critical
              </span>
            )}
            {scanResults.metrics.high > 0 && (
              <span className="badge badge-high">
                <AlertTriangle size={12} /> {scanResults.metrics.high} High
              </span>
            )}
            {scanResults.metrics.totalVulnerabilities === 0 && (
              <span className="badge badge-low">
                <CheckCircle size={12} /> Clean Code
              </span>
            )}
          </div>
        )}
      </div>

      <div className="code-editor-container" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
        <div className="line-numbers">
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const hl = highlights[lineNum];
            let style = {};
            if (hl === 'critical') style = { color: 'var(--accent-red)', fontWeight: 'bold' };
            else if (hl === 'high') style = { color: 'var(--accent-yellow)', fontWeight: 'bold' };
            return (
              <div key={lineNum} className="line-number-item" style={style}>
                {lineNum}
              </div>
            );
          })}
        </div>

        <div className="code-area">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="code-textarea"
            spellCheck="false"
          />
        </div>
      </div>
    </div>
  );
}
