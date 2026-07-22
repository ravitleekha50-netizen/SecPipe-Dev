import React, { useEffect, useRef } from 'react';
import { Radar, Award, ShieldCheck, CheckCircle2, AlertCircle, FileCheck } from 'lucide-react';

export default function ComplianceRadar({ scanResults }) {
  const canvasRef = useRef(null);

  const metrics = scanResults?.metrics || {
    score: 85,
    grade: 'B',
    compliance: {
      cisBenchmark: 80,
      nist80053: 75,
      owaspIaC: 90,
      soc2: 85,
      iso27001: 82
    }
  };

  const complianceData = [
    { label: 'CIS Benchmarks', value: metrics.compliance.cisBenchmark },
    { label: 'NIST 800-53', value: metrics.compliance.nist80053 },
    { label: 'OWASP IaC Top 10', value: metrics.compliance.owaspIaC },
    { label: 'SOC 2 Type II', value: metrics.compliance.soc2 },
    { label: 'ISO 27001', value: metrics.compliance.iso27001 }
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 45;

    ctx.clearRect(0, 0, width, height);

    const levels = 5;
    for (let level = 1; level <= levels; level++) {
      const r = (radius / levels) * level;
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
      ctx.lineWidth = 1;

      for (let i = 0; i < complianceData.length; i++) {
        const angle = (Math.PI * 2 / complianceData.length) * i - Math.PI / 2;
        const x = centerX + r * Math.cos(angle);
        const y = centerY + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    for (let i = 0; i < complianceData.length; i++) {
      const angle = (Math.PI * 2 / complianceData.length) * i - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);

      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();

      const labelX = centerX + (radius + 25) * Math.cos(angle);
      const labelY = centerY + (radius + 20) * Math.sin(angle);
      ctx.font = '11px Outfit, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = labelX < centerX - 10 ? 'right' : labelX > centerX + 10 ? 'left' : 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${complianceData[i].label} (${complianceData[i].value}%)`, labelX, labelY);
    }

    ctx.beginPath();
    for (let i = 0; i < complianceData.length; i++) {
      const angle = (Math.PI * 2 / complianceData.length) * i - Math.PI / 2;
      const valRadius = (radius * (complianceData[i].value / 100));
      const x = centerX + valRadius * Math.cos(angle);
      const y = centerY + valRadius * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    ctx.fillStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#00F0FF';
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let i = 0; i < complianceData.length; i++) {
      const angle = (Math.PI * 2 / complianceData.length) * i - Math.PI / 2;
      const valRadius = (radius * (complianceData[i].value / 100));
      const x = centerX + valRadius * Math.cos(angle);
      const y = centerY + valRadius * Math.sin(angle);

      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FF8800';
      ctx.fill();
    }
  }, [scanResults]);

  let gradeColor = 'var(--accent-green)';
  if (metrics.grade === 'F' || metrics.grade === 'D') gradeColor = 'var(--accent-red)';
  else if (metrics.grade === 'C' || metrics.grade === 'B') gradeColor = 'var(--accent-yellow)';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Award size={20} color="var(--accent-orange)" />
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Security Scorecard</h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem 0' }}>
          <div style={{
            position: 'relative',
            width: '140px',
            height: '140px',
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(0,0,0,0.5) 0%, rgba(15,23,42,0.9) 100%)`,
            border: `3px solid ${gradeColor}`,
            boxShadow: `0 0 24px ${gradeColor}44`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 900, color: gradeColor, lineHeight: 1 }}>
              {metrics.grade}
            </span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>
              {metrics.score} / 100
            </span>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              SecPipe Rating
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.5rem' }}>
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Vulnerabilities</span>
            <strong style={{ fontSize: '1.2rem', color: metrics.totalVulnerabilities > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
              {metrics.totalVulnerabilities || 0}
            </strong>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Critical Secrets</span>
            <strong style={{ fontSize: '1.2rem', color: metrics.critical > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
              {metrics.critical || 0}
            </strong>
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Radar size={20} color="var(--accent-blue)" />
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Compliance Framework Radar</h2>
        </div>

        <canvas ref={canvasRef} width={340} height={260} />
      </div>
    </div>
  );
}
