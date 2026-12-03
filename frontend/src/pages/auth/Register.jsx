import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import VillageSelect from '../../components/VillageSelect';
import api from '../../services/api';

const DEFAULT_ROLES = [
  'Citizens', 'Farmers', 'Village Volunteers', 'Health Workers',
  'Village Secretary', 'Digital Assistant', 'Village Revenue Officer',
  'Agriculture Assistant', 'ANM / Health Assistant', 'Panchayat Secretary',
  'Mandal Administrator', 'District Administrator', 'Super Admin', 'Other Government Staff'
];

export default function Register() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState(DEFAULT_ROLES);
  const [villages, setVillages] = useState([{ id: 1, name: 'Uyyalawada' }]);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'Citizens',
    village_id: 1,
    department: 'General Public',
    consent_accepted: true
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/auth/meta').then((res) => {
      if (res.data.roles?.length) setRoles(res.data.roles);
      if (res.data.villages?.length) setVillages(res.data.villages);
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      navigate('/auth/otp-verify', {
        state: { email: res.data.email, demoOtp: res.data.demoOtp, message: res.data.message }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy)' }}>Citizen & Staff Registration</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Register and verify via 6-digit OTP to access village services</p>
      </div>

      {error && <div className="notice-banner notice-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-control" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Enter your full name" />
        </div>

        <div className="form-grid" style={{ gap: 10 }}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Mobile Number</label>
            <input className="form-control" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit mobile" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Account Role</label>
          <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <VillageSelect
          value={form.village_id}
          onChange={(vId) => setForm({ ...form, village_id: Number(vId) || 1 })}
          title="Select State, District, Mandal & Village"
        />

        <div className="form-group">
          <label className="form-label">Password (min 6 chars)</label>
          <input type="password" className="form-control" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Create a strong password" />
        </div>

        <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 14, cursor: 'pointer' }}>
          <input type="checkbox" checked={form.consent_accepted} onChange={(e) => setForm({ ...form, consent_accepted: e.target.checked })} style={{ marginTop: 3 }} />
          <span>I consent to Grama Samagraha Sachivalayam processing my service applications. I understand no Aadhaar biometrics or full Aadhaar numbers are collected here.</span>
        </label>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          <UserPlus size={16} /> {loading ? 'Registering...' : 'Register & Send OTP'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 14, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        Already registered? <Link to="/auth/signin" style={{ fontWeight: 700 }}>Sign In</Link>
      </div>
    </AuthLayout>
  );
}
