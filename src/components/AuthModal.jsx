import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck, Key, LogOut, CheckCircle, AlertTriangle, AtSign, Check, XCircle } from 'lucide-react';
import { isUsernameUnique, registerNewUser, authenticateUser, clearActiveSession } from '../utils/userStore';

export default function AuthModal({ isOpen, onClose, user, setUser, forcedMode = false }) {
  const [authMode, setAuthMode] = useState('register');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Lead DevSecOps Architect');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  if (!isOpen) return null;

  const cleanUser = (username || '').trim();
  const isValidFormat = /^[a-zA-Z0-9_.-]{3,30}$/.test(cleanUser);
  const isUnique = cleanUser.length >= 3 && isValidFormat ? isUsernameUnique(cleanUser) : true;

  const calculatePasswordStrength = (pass) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 8) score += 25;
    if (/[A-Z]/.test(pass)) score += 25;
    if (/[0-9]/.test(pass)) score += 25;
    if (/[^A-Za-z0-9]/.test(pass)) score += 25;
    return score;
  };

  const passStrength = calculatePasswordStrength(password);

  const getStrengthLabel = (score) => {
    if (score <= 25) return { label: 'WEAK', color: 'var(--accent-red)' };
    if (score <= 50) return { label: 'MODERATE', color: 'var(--accent-yellow)' };
    if (score <= 75) return { label: 'STRONG', color: 'var(--accent-blue)' };
    return { label: 'MILITARY-GRADE', color: 'var(--accent-green)' };
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (authMode === 'register') {
      if (!cleanUser || cleanUser.length < 3) {
        setErrorMessage('Username must be at least 3 characters long.');
        return;
      }

      if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUser)) {
        setErrorMessage('Username can only contain letters, numbers, underscores, dashes, and dots (no spaces).');
        return;
      }

      if (!isUsernameUnique(cleanUser)) {
        setErrorMessage(`Username "@${cleanUser}" is already taken! Every user must have a unique username.`);
        return;
      }

      if (!termsAccepted) {
        setErrorMessage('You must accept the ISO-27001 Security Policy to register.');
        return;
      }

      const res = registerNewUser({
        username: cleanUser,
        name: name || cleanUser,
        email: email.trim(),
        password,
        role
      });

      if (!res.success) {
        setErrorMessage(res.error);
        return;
      }

      setUser(res.user);
      onClose();
    } else {
      const res = authenticateUser(cleanUser || email.trim(), password);
      if (!res.success) {
        setErrorMessage(res.error);
        return;
      }
      setUser(res.user);
      onClose();
    }
  };

  const handleSSO = (provider) => {
    const ssoUsername = `${provider.toLowerCase()}_user_${Math.floor(1000 + Math.random() * 9000)}`;
    const res = registerNewUser({
      username: ssoUsername,
      name: `${provider} SSO User`,
      email: `user@${provider.toLowerCase()}.com`,
      password: 'SSO_External_Auth_Pass_2026',
      role: 'DevSecOps Engineer'
    });

    if (res.success) {
      setUser(res.user);
      onClose();
    }
  };

  const handleSignOut = () => {
    clearActiveSession();
    setUser(null);
    setAuthMode('register');
    setUsername('');
    setPassword('');
    setEmail('');
    setName('');
  };

  const copyApiKey = () => {
    if (user?.apiKey) {
      navigator.clipboard.writeText(user.apiKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const strengthInfo = getStrengthLabel(passStrength);

  return (
    <div className="modal-backdrop" onClick={forcedMode ? undefined : onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        {!forcedMode && (
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <X size={20} />
          </button>
        )}

        {user ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent-orange) 0%, var(--accent-blue) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.3rem',
                color: '#fff',
                border: '2px solid var(--accent-blue)'
              }}>
                {(user.name || user.username || 'A').charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{user.name}</h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent-orange)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                  @{user.username}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</span>
              </div>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.25)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--bg-surface-border)' }}>
              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <label className="form-label">Role Access Control (RBAC)</label>
                <div className="form-input font-mono" style={{ fontSize: '0.85rem', color: 'var(--accent-blue)', background: 'rgba(0,240,255,0.08)' }}>
                  {user.role}
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Personal SecPipe API Key</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    readOnly
                    value={user.apiKey || 'sp_live_default_key'}
                    className="form-input font-mono"
                    style={{ fontSize: '0.8rem' }}
                  />
                  <button onClick={copyApiKey} className="btn btn-secondary btn-sm">
                    {copiedKey ? <CheckCircle size={14} /> : <Key size={14} />}
                    {copiedKey ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>

            <button onClick={handleSignOut} className="btn btn-outline" style={{ width: '100%', borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }}>
              <LogOut size={16} /> Sign Out of Account
            </button>
          </div>
        ) : (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,85,0,0.15)', color: 'var(--accent-orange)', padding: '0.3rem 0.8rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700 }}>
                <Lock size={13} /> AUTHENTICATION REQUIRED
              </div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '0.5rem' }}>
                {authMode === 'register' ? 'Create a SecPipe Dev Account' : 'Sign In to Workspace'}
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Every engineer must have a unique username to access the scanner
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--bg-surface-border)', paddingBottom: '0.5rem' }}>
              <button
                onClick={() => { setAuthMode('register'); setErrorMessage(''); }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  background: 'none',
                  border: 'none',
                  borderBottom: authMode === 'register' ? '2px solid var(--accent-orange)' : 'none',
                  color: authMode === 'register' ? 'var(--text-main)' : 'var(--text-muted)',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                1. Register New Account
              </button>
              <button
                onClick={() => { setAuthMode('login'); setErrorMessage(''); }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  background: 'none',
                  border: 'none',
                  borderBottom: authMode === 'login' ? '2px solid var(--accent-orange)' : 'none',
                  color: authMode === 'login' ? 'var(--text-main)' : 'var(--text-muted)',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                2. Existing Sign In
              </button>
            </div>

            {errorMessage && (
              <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid var(--accent-red)', color: 'var(--accent-red)', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Unique Username *</span>
                  {authMode === 'register' && cleanUser.length >= 3 && (
                    isValidFormat && isUnique ? (
                      <span style={{ color: 'var(--accent-green)', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        <Check size={13} /> Available
                      </span>
                    ) : (
                      <span style={{ color: 'var(--accent-red)', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        <XCircle size={13} /> {!isValidFormat ? 'Invalid Format' : 'Username Taken!'}
                      </span>
                    )
                  )}
                </label>
                <div style={{ position: 'relative' }}>
                  <AtSign size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="form-input font-mono"
                    style={{ paddingLeft: '2.2rem' }}
                    placeholder={authMode === 'register' ? 'alex_devsecops' : 'Username or Email'}
                  />
                </div>
              </div>

              {authMode === 'register' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-input"
                      placeholder="Alex Vance"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Enterprise Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input"
                      placeholder="alex.vance@enterprise.io"
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label">Password *</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input"
                  placeholder="••••••••••••"
                />
                {authMode === 'register' && password && (
                  <div style={{ marginTop: '0.4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: strengthInfo.color, fontWeight: 700, marginBottom: '0.2rem' }}>
                      <span>SECURITY STRENGTH</span>
                      <span>{strengthInfo.label}</span>
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: `${passStrength}%`, height: '100%', background: strengthInfo.color, transition: 'all 0.3s' }}></div>
                    </div>
                  </div>
                )}
              </div>

              {authMode === 'register' && (
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="terms"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    style={{ accentColor: 'var(--accent-orange)', cursor: 'pointer' }}
                  />
                  <label htmlFor="terms" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    I accept ISO-27001 Security Audit Terms & Data Isolation.
                  </label>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                <ShieldCheck size={18} />
                {authMode === 'register' ? 'Register Account & Enter Workspace' : 'Authenticate Session'}
              </button>
            </form>

            <div style={{ textAlign: 'center', margin: '1.25rem 0 0.75rem', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'var(--bg-surface-border)' }}></div>
              <span style={{ position: 'relative', background: 'var(--bg-card)', padding: '0 0.75rem', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                OR QUICK SINGLE SIGN-ON (SSO)
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
              <button type="button" onClick={() => handleSSO('GitHub')} className="btn btn-outline btn-sm">GitHub</button>
              <button type="button" onClick={() => handleSSO('Google')} className="btn btn-outline btn-sm">Google</button>
              <button type="button" onClick={() => handleSSO('Okta')} className="btn btn-outline btn-sm">Okta SSO</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
