import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import api from '../../services/api';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy)' }}>Forgot Password</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Enter your registered email to generate a secure password reset token</p>
      </div>

      {error && <div className="notice-banner notice-danger">{error}</div>}
      {result && (
        <div className="notice-banner notice-success" style={{ flexDirection: 'column', gap: 8 }}>
          <div>{result.message}</div>
          <div><strong>Reset Token:</strong> <code>{result.demoResetToken}</code></div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/auth/reset-password', { state: { email, token: result.demoResetToken } })}
          >
            Proceed to Reset Password →
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Registered Email Address</label>
          <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="citizen@gramasachivalayam.gov.in" />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          <Mail size={16} /> {loading ? 'Sending...' : 'Send Reset Token'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.84rem' }}>
        <Link to="/auth/signin" style={{ fontWeight: 600 }}>Back to Sign In</Link>
      </div>
    </AuthLayout>
  );
}
