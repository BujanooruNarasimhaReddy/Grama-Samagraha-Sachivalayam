import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

export default function OtpVerify() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState(location.state?.demoOtp || '');
  const [demoOtp, setDemoOtp] = useState(location.state?.demoOtp || '');
  const [msg, setMsg] = useState(location.state?.message || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', { email, otp });
      setSession(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    try {
      const res = await api.post('/auth/resend-otp', { email });
      setDemoOtp(res.data.demoOtp);
      setOtp(res.data.demoOtp);
      setMsg(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend OTP.');
    }
  };

  return (
    <AuthLayout>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy)' }}>OTP Verification</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Verify the 6-digit One-Time Password sent to your registered contact</p>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}
      {demoOtp && (
        <div className="notice-banner notice-info">
          <strong>Local Demo OTP:</strong> <span style={{ fontFamily: 'monospace', fontSize: '1rem', fontWeight: 800 }}>{demoOtp}</span>
        </div>
      )}
      {error && <div className="notice-banner notice-danger">{error}</div>}

      <form onSubmit={handleVerify}>
        <div className="form-group">
          <label className="form-label">Registered Email</label>
          <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">6-Digit OTP</label>
          <input className="form-control" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter 6-digit OTP" />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          <ShieldCheck size={16} /> {loading ? 'Verifying...' : 'Verify OTP & Enter Portal'}
        </button>
      </form>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: '0.82rem' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleResend}>
          <RefreshCw size={13} /> Resend OTP
        </button>
        <Link to="/auth/signin" style={{ alignSelf: 'center', fontWeight: 600 }}>Back to Sign In</Link>
      </div>
    </AuthLayout>
  );
}
