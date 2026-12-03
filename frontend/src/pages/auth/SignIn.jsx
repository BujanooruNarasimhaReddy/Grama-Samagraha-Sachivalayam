import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, KeyRound, Shield } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin', email: 'admin@gramasachivalayam.gov.in' },
  { label: 'Village Secretary', email: 'secretary@gramasachivalayam.gov.in' },
  { label: 'VRO (Revenue)', email: 'vro@gramasachivalayam.gov.in' },
  { label: 'ANM (Health)', email: 'anm@gramasachivalayam.gov.in' },
  { label: 'Farmer', email: 'farmer@gramasachivalayam.gov.in' },
  { label: 'Citizen', email: 'citizen@gramasachivalayam.gov.in' }
];

export default function SignIn() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { t } = useLanguage();
  const [identifier, setIdentifier] = useState('admin@gramasachivalayam.gov.in');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { identifier, password });
      setSession(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data?.requiresOtp) {
        navigate('/auth/otp-verify', { state: { email: data.email, demoOtp: data.demoOtp } });
        return;
      }
      setError(data?.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy)' }}>{t('signInTitle')}</h2>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 3 }}>
          {t('signInSub')}
        </p>
      </div>

      {error && <div className="notice-banner notice-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Email Address or Mobile Number</label>
          <input
            className="form-control"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="e.g. citizen@gramasachivalayam.gov.in or 9848010007"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, fontSize: '0.82rem' }}>
          <Link to="/auth/forgot-password" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <KeyRound size={13} /> Forgot Password?
          </Link>
          <Link to="/auth/otp-verify">Verify OTP</Link>
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          <LogIn size={16} /> {loading ? 'Signing In...' : t('signInBtn')}
        </button>
      </form>

      <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
          <Shield size={13} /> QUICK ROLE DEMO LOGIN (Password: Admin@123)
        </div>
        <div className="demo-role-grid">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              className="btn btn-secondary btn-sm demo-role-btn"
              onClick={() => {
                setIdentifier(acc.email);
                setPassword('Admin@123');
              }}
            >
              {acc.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: 18, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        New citizen or village staff? <Link to="/auth/register" style={{ fontWeight: 700 }}>Create Account</Link>
      </div>
    </AuthLayout>
  );
}
