import React, { useEffect, useState } from 'react';
import { Gift, ExternalLink, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function WelfareSchemes() {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState([]);
  const [filterCat, setFilterCat] = useState('All');
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [msg, setMsg] = useState('');
  const [applyForm, setApplyForm] = useState({ applicant_name: user?.full_name || '', applicant_phone: user?.phone || '', village_id: user?.village_id || 1, notes: '' });

  useEffect(() => {
    api.get('/welfare/schemes').then((res) => setSchemes(res.data.data || []));
  }, []);

  const categories = ['All', ...Array.from(new Set(schemes.map((s) => s.category)))];
  const visible = filterCat === 'All' ? schemes : schemes.filter((s) => s.category === filterCat);

  const handleApply = async (e) => {
    e.preventDefault();
    const res = await api.post('/applications', {
      module: 'Welfare',
      service_type: `${selectedScheme.name} Assistance`,
      applicant_name: applyForm.applicant_name,
      applicant_phone: applyForm.applicant_phone,
      village_id: applyForm.village_id,
      official_portal_url: selectedScheme.official_portal_url,
      details: { scheme_code: selectedScheme.scheme_code, notes: applyForm.notes }
    });
    setMsg(`Welfare assistance application submitted! Application No: ${res.data.data.application_no}. Track it in Application Tracker.`);
    setSelectedScheme(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Gift size={24} color="#0284c7" /> Government Welfare Schemes Portal</h1>
          <p className="page-subtitle">Pensions, Farmer, Housing, Education, Women/SHG, Employment, Food Security, Health & SC/ST/BC/Minority schemes</p>
        </div>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div className="tabs">
        {categories.map((cat) => (
          <button key={cat} type="button" className={`tab-btn ${filterCat === cat ? 'active' : ''}`} onClick={() => setFilterCat(cat)}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid-2">
        {visible.map((s) => (
          <div className="card" key={s.id} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                <span className="badge badge-info">{s.category}</span>
                <span className="badge badge-success">{Number(s.active_beneficiaries).toLocaleString()} Active Beneficiaries</span>
              </div>
              <h3 style={{ fontSize: '1.03rem', fontWeight: 800, color: 'var(--navy)' }}>{s.name}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '6px 0 10px' }}>{s.description}</p>

              <div style={{ fontSize: '0.8rem', background: 'var(--bg)', padding: 12, borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div><strong>Benefit:</strong> <span style={{ color: '#0284c7', fontWeight: 700 }}>{s.benefit_amount}</span></div>
                <div><strong>Eligibility:</strong> {s.eligibility}</div>
                <div><strong>Required Documents:</strong> {s.required_documents}</div>
                <div><strong>Application Procedure:</strong> {s.application_procedure}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelectedScheme(s)}>
                <CheckCircle2 size={14} /> Apply via Sachivalayam Desk
              </button>
              <a
                href={s.official_portal_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <ExternalLink size={14} /> Official Govt Portal
              </a>
              <span data-no-translate="true" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {s.official_portal_url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </span>
            </div>
          </div>
        ))}
      </div>

      <Modal open={Boolean(selectedScheme)} title={`Assisted Application: ${selectedScheme?.name || ''}`} onClose={() => setSelectedScheme(null)}>
        <div className="notice-banner notice-info" style={{ fontSize: '0.8rem' }}>
          This submits an assisted request to your Village Digital Assistant. Final sanction happens on the official portal ({selectedScheme?.official_portal_url}).
        </div>
        <form onSubmit={handleApply}>
          <div className="form-group">
            <label className="form-label">Applicant Full Name</label>
            <input className="form-control" required value={applyForm.applicant_name} onChange={(e) => setApplyForm({ ...applyForm, applicant_name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Mobile Number</label>
            <input className="form-control" required value={applyForm.applicant_phone} onChange={(e) => setApplyForm({ ...applyForm, applicant_phone: e.target.value })} />
          </div>
          <VillageSelect value={applyForm.village_id} onChange={(v) => setApplyForm({ ...applyForm, village_id: v })} />
          <div className="form-group">
            <label className="form-label">Eligibility / Rice Card / Notes</label>
            <textarea className="form-control" rows={3} value={applyForm.notes} onChange={(e) => setApplyForm({ ...applyForm, notes: e.target.value })} placeholder="Mention available documents or household details" />
          </div>
          <button type="submit" className="btn btn-primary">Submit Assisted Application</button>
        </form>
      </Modal>
    </div>
  );
}
