import React, { useState } from 'react';
import { History, Download, FileJson, FileSpreadsheet, Search, CheckCircle2, XCircle, Shield } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function ScanHistory({ scanResults, currentCode, fileType }) {
  const [searchTerm, setSearchTerm] = useState('');

  const [historyList, setHistoryList] = useState([
    {
      id: 'SCAN-9021',
      repo: 'acme-corp/aws-terraform-prod',
      branch: 'main',
      timestamp: '2026-07-22 12:30:15',
      vulnerabilities: 4,
      criticals: 2,
      score: 68,
      status: 'BLOCKED',
      author: 'alex.devsecops'
    },
    {
      id: 'SCAN-9020',
      repo: 'acme-corp/k8s-ingress-gateway',
      branch: 'feature/jwt-auth',
      timestamp: '2026-07-22 10:15:42',
      vulnerabilities: 1,
      criticals: 0,
      score: 92,
      status: 'PASSED',
      author: 'sarah.cloud'
    },
    {
      id: 'SCAN-9019',
      repo: 'acme-corp/microservices-docker',
      branch: 'patch/v2.1',
      timestamp: '2026-07-21 18:45:00',
      vulnerabilities: 3,
      criticals: 1,
      score: 74,
      status: 'BLOCKED',
      author: 'dev.mike'
    },
    {
      id: 'SCAN-9018',
      repo: 'acme-corp/cloudformation-db-stack',
      branch: 'staging',
      timestamp: '2026-07-20 14:20:10',
      vulnerabilities: 0,
      criticals: 0,
      score: 98,
      status: 'PASSED',
      author: 'alex.devsecops'
    }
  ]);

  const filteredHistory = historyList.filter(item =>
    item.repo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.branch.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportJSON = (item) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      scanId: item.id,
      repository: item.repo,
      branch: item.branch,
      timestamp: item.timestamp,
      vulnerabilities: item.vulnerabilities,
      score: item.score,
      status: item.status,
      scanDetails: scanResults
    }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${item.id}_security_audit.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportPDF = (item) => {
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 297, 'F');

    doc.setTextColor(0, 240, 255);
    doc.setFontSize(22);
    doc.text("SecPipe Dev - IaC Security Audit Report", 15, 20);

    doc.setTextColor(241, 245, 249);
    doc.setFontSize(12);
    doc.text(`Scan ID: ${item.id}`, 15, 35);
    doc.text(`Repository: ${item.repo} (${item.branch})`, 15, 43);
    doc.text(`Timestamp: ${item.timestamp}`, 15, 51);
    doc.text(`Compliance Score: ${item.score} / 100`, 15, 59);

    doc.setFontSize(14);
    doc.setTextColor(255, 85, 0);
    doc.text("Summary Findings:", 15, 75);

    doc.setFontSize(10);
    doc.setTextColor(203, 213, 225);
    doc.text(`Total Vulnerabilities: ${item.vulnerabilities}`, 20, 85);
    doc.text(`Critical Secrets Leaked: ${item.criticals}`, 20, 93);
    doc.text(`Pipeline Build Gate Status: ${item.status}`, 20, 101);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(8);
    doc.text("Generated automatically by SecPipe Dev Enterprise Audit Engine.", 15, 280);

    doc.save(`${item.id}_Compliance_Report.pdf`);
  };

  return (
    <div className="glass-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={20} color="var(--accent-orange)" />
            Repository Scan History & Audit Log
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Track compliance historical trends, branch audits, and download security certificates
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search repo, branch..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2rem', width: '220px', fontSize: '0.8rem' }}
            />
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="sec-table">
          <thead>
            <tr>
              <th>Scan ID</th>
              <th>Repository</th>
              <th>Branch</th>
              <th>Date & Time</th>
              <th>Vulnerabilities</th>
              <th>Compliance Score</th>
              <th>Gate Outcome</th>
              <th>Export Report</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((item) => (
              <tr key={item.id}>
                <td className="font-mono" style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>{item.id}</td>
                <td style={{ fontWeight: 600 }}>{item.repo}</td>
                <td>
                  <span className="font-mono" style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.06)', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                    {item.branch}
                  </span>
                </td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.timestamp}</td>
                <td>
                  {item.vulnerabilities > 0 ? (
                    <span className="badge badge-critical">{item.vulnerabilities} Issues</span>
                  ) : (
                    <span className="badge badge-low">Clean</span>
                  )}
                </td>
                <td>
                  <strong style={{ color: item.score >= 85 ? 'var(--accent-green)' : 'var(--accent-yellow)' }}>
                    {item.score}%
                  </strong>
                </td>
                <td>
                  {item.status === 'PASSED' ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-green)', fontWeight: 700, fontSize: '0.8rem' }}>
                      <CheckCircle2 size={14} /> PASSED
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-red)', fontWeight: 700, fontSize: '0.8rem' }}>
                      <XCircle size={14} /> BLOCKED
                    </span>
                  )}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      onClick={() => exportJSON(item)}
                      className="btn btn-outline btn-sm"
                      title="Export JSON Audit Log"
                      style={{ padding: '0.25rem 0.5rem' }}
                    >
                      <FileJson size={14} color="var(--accent-blue)" />
                    </button>
                    <button
                      onClick={() => exportPDF(item)}
                      className="btn btn-outline btn-sm"
                      title="Export PDF Report"
                      style={{ padding: '0.25rem 0.5rem' }}
                    >
                      <Download size={14} color="var(--accent-orange)" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
