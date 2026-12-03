import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import api from '../../services/api';

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || '');
  const [token, setToken] = useState(location.state?.token || '');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { email, token, newPassword });
      setSuccess(res.data.message);
      setTimeout(() => navigate('/auth/signin'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy)' }}>Reset Password</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Set a new secure password using your reset token</p>
      </div>

      {error && <div className="notice-banner notice-danger">{error}</div>}
      {success && <div className="notice-banner notice-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Reset Token</label>
          <input className="form-control" required value={token} onChange={(e) => setToken(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">New Password</label>
          <input type="password" className="form-control" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          <KeyRound size={16} /> {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.84rem' }}>
        <Link to="/auth/signin" style={{ fontWeight: 600 }}>Back to Sign In</Link>
      </div>
    </AuthLayout>
  );
}
