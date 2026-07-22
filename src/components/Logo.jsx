import React from 'react';

export default function Logo({ size = 34, showText = true }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', userSelect: 'none' }}>
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gradOrange" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF5500" />
            <stop offset="100%" stopColor="#FF8800" />
          </linearGradient>
          <linearGradient id="gradBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00F0FF" />
            <stop offset="100%" stopColor="#0077FF" />
          </linearGradient>
          <filter id="glowOrange" x="0" y="0" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <filter id="glowBlue" x="0" y="0" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <path
          d="M25 50 C25 25, 75 25, 75 50 C75 75, 25 75, 25 50 Z"
          stroke="url(#gradBlue)"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
          filter="url(#glowBlue)"
        />

        <circle cx="25" cy="50" r="7" fill="#00F0FF" />
        <circle cx="75" cy="50" r="7" fill="#FF8800" />

        <rect
          x="38"
          y="42"
          width="24"
          height="22"
          rx="5"
          fill="url(#gradOrange)"
          filter="url(#glowOrange)"
        />
        <path
          d="M44 42 V35 C44 29, 56 29, 56 35 V42"
          stroke="#FF8800"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="50" cy="51" r="3" fill="#ffffff" />
      </svg>

      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span style={{
            fontFamily: 'var(--font-ui)',
            fontWeight: 800,
            fontSize: '1.25rem',
            letterSpacing: '-0.02em',
            background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            SecPipe <span style={{ color: '#00F0FF', WebkitTextFillColor: '#00F0FF' }}>Dev</span>
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.65rem',
            color: '#FF8800',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginTop: '2px'
          }}>
            IaC & Secret Scanner
          </span>
        </div>
      )}
    </div>
  );
}
