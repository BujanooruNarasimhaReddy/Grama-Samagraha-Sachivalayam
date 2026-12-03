import React, { useEffect, useState } from 'react';
import { Sprout, Shield, CloudSun, Tractor, PlusCircle, ExternalLink } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';

export default function AgricultureServices() {
  const [tab, setTab] = useState('farmers');
  const [data, setData] = useState({ farmers: [], insurance: [], services: [] });
  const [modalType, setModalType] = useState('');
  const [msg, setMsg] = useState('');

  const [farmerForm, setFarmerForm] = useState({
    full_name: '', phone: '', village_id: 1, land_acres: 2.5, survey_numbers: '', primary_crop: 'Paddy',
    secondary_crop: 'Black Gram', irrigation_facility: 'Canal + Drip', passbook_no: '', soil_health_card: ''
  });
  const [insForm, setInsForm] = useState({
    farmer_name: '', village_id: 1, crop_name: 'Paddy', survey_no: '', insured_acres: 2, sum_insured: 80000,
    damage_reported: false, disaster_type: ''
  });

  const load = async () => {
    const res = await api.get('/agriculture');
    setData({ farmers: res.data.farmers || [], insurance: res.data.insurance || [], services: res.data.services || [] });
  };

  useEffect(() => { load(); }, []);

  const submitFarmer = async (e) => {
    e.preventDefault();
    const res = await api.post('/agriculture/farmers', farmerForm);
    setMsg(`Farmer registered successfully: ${res.data.farmer_code}`);
    setModalType('');
    load();
  };

  const submitInsurance = async (e) => {
    e.preventDefault();
    const res = await api.post('/agriculture/insurance', insForm);
    setMsg(`Crop insurance policy logged: ${res.data.policy_no}`);
    setModalType('');
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Sprout size={24} color="#0284c7" /> Farmer & Agriculture Services (RBK)</h1>
          <p className="page-subtitle">Farmer profiles, Rythu Bharosa, crop insurance, soil health cards, seeds, fertilizers, machinery & weather alerts</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a href="https://www.myscheme.gov.in/schemes/pm-kisan" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> PM-KISAN Official Info
          </a>
          <a href="https://pmfby.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> PMFBY Crop Insurance
          </a>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalType('farmer')}>
            <PlusCircle size={14} /> Register Farmer
          </button>
          <button type="button" className="btn btn-accent btn-sm" onClick={() => setModalType('insurance')}>
            <Shield size={14} /> Crop Insurance / Loss Report
          </button>
        </div>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'farmers' ? 'active' : ''}`} onClick={() => setTab('farmers')}>
          <Sprout size={15} /> Farmers & Rythu Bharosa ({data.farmers.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'insurance' ? 'active' : ''}`} onClick={() => setTab('insurance')}>
          <Shield size={15} /> Crop Insurance & Claims ({data.insurance.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'services' ? 'active' : ''}`} onClick={() => setTab('services')}>
          <Tractor size={15} /> Inputs, Machinery, Market Prices & Weather ({data.services.length})
        </button>
      </div>

      {tab === 'farmers' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Farmer ID</th>
                  <th>Farmer Name</th>
                  <th>Land & Survey No</th>
                  <th>Crops</th>
                  <th>Irrigation</th>
                  <th>Passbook / Soil Card</th>
                  <th>Rythu Bharosa</th>
                  <th>Last Payment</th>
                </tr>
              </thead>
              <tbody>
                {data.farmers.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.farmer_code}</strong></td>
                    <td>{f.full_name}<br /><small>{f.phone}</small></td>
                    <td><strong>{f.land_acres} ac</strong><br /><small>Sy: {f.survey_numbers}</small></td>
                    <td>{f.primary_crop}<br /><small>{f.secondary_crop}</small></td>
                    <td>{f.irrigation_facility}</td>
                    <td>{f.passbook_no}<br /><small>SHC: {f.soil_health_card || 'Pending'}</small></td>
                    <td><StatusBadge status={f.rythu_bharosa_status} /></td>
                    <td>{f.last_payment_amount ? `₹${Number(f.last_payment_amount).toLocaleString()}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'insurance' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Policy No</th>
                  <th>Farmer</th>
                  <th>Crop & Survey</th>
                  <th>Acres</th>
                  <th>Sum Insured</th>
                  <th>Disaster / Damage</th>
                  <th>Claim Status</th>
                  <th>Compensation</th>
                </tr>
              </thead>
              <tbody>
                {data.insurance.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.policy_no}</strong></td>
                    <td>{p.farmer_name}</td>
                    <td>{p.crop_name} (Sy: {p.survey_no})</td>
                    <td>{p.insured_acres} ac</td>
                    <td>₹{Number(p.sum_insured).toLocaleString()}</td>
                    <td>{p.damage_reported ? p.disaster_type || 'Damage Reported' : 'No Damage'}</td>
                    <td><StatusBadge status={p.claim_status} /></td>
                    <td><strong>{p.compensation_amount ? `₹${Number(p.compensation_amount).toLocaleString()}` : '—'}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'services' && (
        <div className="grid-3">
          {data.services.map((s) => (
            <div className="card" key={s.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="badge badge-info">{s.service_category}</span>
                <StatusBadge status={s.status} />
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy)' }}>{s.title}</div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '6px 0 10px' }}>{s.description}</p>
              <div style={{ fontSize: '0.8rem', background: 'var(--bg)', padding: '8px 10px', borderRadius: 8 }}>
                <div><strong>Rate / Subsidy:</strong> {s.rate_or_subsidy}</div>
                <div><strong>Availability:</strong> {s.stock_or_availability}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalType === 'farmer'} title="Register Farmer Profile" onClose={() => setModalType('')}>
        <form onSubmit={submitFarmer}>
          <VillageSelect value={farmerForm.village_id} onChange={(v) => setFarmerForm({ ...farmerForm, village_id: v })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Farmer Full Name</label>
              <input className="form-control" required value={farmerForm.full_name} onChange={(e) => setFarmerForm({ ...farmerForm, full_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input className="form-control" required value={farmerForm.phone} onChange={(e) => setFarmerForm({ ...farmerForm, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Land Extent (Acres)</label>
              <input type="number" step="0.1" className="form-control" value={farmerForm.land_acres} onChange={(e) => setFarmerForm({ ...farmerForm, land_acres: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Survey Numbers</label>
              <input className="form-control" value={farmerForm.survey_numbers} onChange={(e) => setFarmerForm({ ...farmerForm, survey_numbers: e.target.value })} placeholder="e.g. 142/2A" />
            </div>
            <div className="form-group">
              <label className="form-label">Primary Crop</label>
              <input className="form-control" value={farmerForm.primary_crop} onChange={(e) => setFarmerForm({ ...farmerForm, primary_crop: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Passbook No</label>
              <input className="form-control" value={farmerForm.passbook_no} onChange={(e) => setFarmerForm({ ...farmerForm, passbook_no: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Save Farmer Profile</button>
        </form>
      </Modal>

      <Modal open={modalType === 'insurance'} title="Crop Insurance & Disaster Loss Report" onClose={() => setModalType('')}>
        <form onSubmit={submitInsurance}>
          <VillageSelect value={insForm.village_id} onChange={(v) => setInsForm({ ...insForm, village_id: v })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Farmer Name</label>
              <input className="form-control" required value={insForm.farmer_name} onChange={(e) => setInsForm({ ...insForm, farmer_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Crop Name</label>
              <input className="form-control" required value={insForm.crop_name} onChange={(e) => setInsForm({ ...insForm, crop_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Survey No</label>
              <input className="form-control" value={insForm.survey_no} onChange={(e) => setInsForm({ ...insForm, survey_no: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Sum Insured (₹)</label>
              <input type="number" className="form-control" value={insForm.sum_insured} onChange={(e) => setInsForm({ ...insForm, sum_insured: e.target.value })} />
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: '0.85rem' }}>
            <input type="checkbox" checked={insForm.damage_reported} onChange={(e) => setInsForm({ ...insForm, damage_reported: e.target.checked })} />
            Report Natural Disaster / Crop Damage Loss Claim
          </label>
          {insForm.damage_reported && (
            <div className="form-group">
              <label className="form-label">Disaster / Loss Type</label>
              <input className="form-control" value={insForm.disaster_type} onChange={(e) => setInsForm({ ...insForm, disaster_type: e.target.value })} placeholder="e.g. Heavy Rain, Cyclone, Pest Outbreak" />
            </div>
          )}
          <button type="submit" className="btn btn-primary">Submit Insurance Record</button>
        </form>
      </Modal>
    </div>
  );
}
