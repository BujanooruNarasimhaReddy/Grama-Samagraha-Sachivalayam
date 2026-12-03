import React, { useEffect, useState } from 'react';
import { HeartPulse, Ambulance, PhoneCall, Stethoscope, PlusCircle, ExternalLink } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function HealthServices() {
  const { user, isStaff } = useAuth();
  const [data, setData] = useState({ facilities: [], records: [], emergencies: [] });
  const [modalOpen, setModalOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [emgForm, setEmgForm] = useState({
    service_type: '108 Ambulance',
    caller_name: user?.full_name || '',
    caller_phone: user?.phone || '',
    village_id: user?.village_id || 1,
    location_text: '',
    emergency_type: 'Medical Emergency',
    nearest_hospital: 'Uyyalawada PHC / Nandyal GGH'
  });

  const load = async () => {
    const res = await api.get('/health');
    setData({ facilities: res.data.facilities || [], records: res.data.records || [], emergencies: res.data.emergencies || [] });
  };

  useEffect(() => { load(); }, []);

  const submitEmergency = async (e) => {
    e.preventDefault();
    const res = await api.post('/health/emergency', emgForm);
    setMsg(res.data.message + ` (Ref: ${res.data.request_no})`);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><HeartPulse size={24} color="#dc2626" /> Health & Medical Services</h1>
          <p className="page-subtitle">Aarogyasri healthcare, 108/104 emergency medical desk, PHC/Sub-Centre doctors, ANM, ASHA, camps & immunization</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => setModalOpen(true)}>
            <Ambulance size={15} /> Log 108 / 104 Emergency Request
          </button>
          <a href="https://beneficiary.nha.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            <ExternalLink size={14} /> Ayushman / NHA Health Portal
          </a>
          <a href="https://abdm.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> ABDM Digital Health
          </a>
        </div>
      </div>

      {/* Prominent Emergency Contact Cards */}
      <div className="grid-3" style={{ marginBottom: 18 }}>
        <div className="card" style={{ borderLeft: '4px solid #dc2626', background: '#fff5f5' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#991b1b' }}>EMERGENCY AMBULANCE</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#dc2626' }}>108</div>
              <div style={{ fontSize: '0.78rem', color: '#7f1d1d' }}>24x7 Free Trauma, Cardiac & Accident Ambulance</div>
            </div>
            <a href="tel:108" className="btn btn-danger btn-sm"><PhoneCall size={14} /> Call 108</a>
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #0284c7', background: '#f0f9ff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#075985' }}>HEALTH ADVICE & MOBILE CLINIC</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0284c7' }}>104</div>
              <div style={{ fontSize: '0.78rem', color: '#0c4a6e' }}>Doctor Tele-Advice, Chronic Medicines & Village Van</div>
            </div>
            <a href="tel:104" className="btn btn-primary btn-sm"><PhoneCall size={14} /> Call 104</a>
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #0284c7', background: '#f0fdf4' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534' }}>AAROGYASRI HELPLINE</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0284c7' }}>104 / 14555</div>
              <div style={{ fontSize: '0.78rem', color: '#14532d' }}>Cashless Treatment up to ₹25 Lakhs via Aarogya Mitra</div>
            </div>
            <span className="badge badge-success">Active</span>
          </div>
        </div>
      </div>

      {msg && <div className="notice-banner notice-warning">{msg}</div>}

      {/* PHC, Sub-Centre & Hospitals */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title"><Stethoscope size={18} /> PHC, Health Sub-Centres, Govt & Aarogyasri Network Hospitals</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Facility Name</th>
                <th>Type</th>
                <th>Doctor & Availability</th>
                <th>ANM / ASHA Staff</th>
                <th>Beds</th>
                <th>Services Offered</th>
                <th>Contact</th>
              </tr>
            </thead>
            <tbody>
              {data.facilities.map((f) => (
                <tr key={f.id}>
                  <td><strong>{f.name}</strong></td>
                  <td><span className="badge badge-info">{f.facility_type}</span></td>
                  <td>{f.doctor_name}<br /><StatusBadge status={f.doctor_available ? 'Doctor Available' : 'On Call'} /></td>
                  <td>ANM: {f.anm_name}<br /><small>ASHA: {f.asha_worker}</small></td>
                  <td><strong>{f.beds_count}</strong></td>
                  <td style={{ maxWidth: 250, fontSize: '0.78rem' }}>{f.services}</td>
                  <td><strong>{f.contact_phone}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Village Health Programmes, Camps, Maternal & NCD Care</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Programme</th>
                  <th>Title / Beneficiary</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.records.map((r) => (
                  <tr key={r.id}>
                    <td><span className="badge badge-neutral">{r.category}</span></td>
                    <td><strong>{r.beneficiary_or_title}</strong><br /><small style={{ color: 'var(--text-muted)' }}>{r.details}</small></td>
                    <td>{r.scheduled_date || 'Ongoing'}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><Ambulance size={18} /> 108 / 104 Emergency Assistance Log</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ref No</th>
                  <th>Service</th>
                  <th>Location & Case</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.emergencies.map((em) => (
                  <tr key={em.id}>
                    <td><strong>{em.request_no}</strong></td>
                    <td><span className="badge badge-danger">{em.service_type}</span></td>
                    <td><strong>{em.emergency_type}</strong><br /><small>{em.location_text} • {em.caller_name}</small></td>
                    <td><StatusBadge status={em.response_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal open={modalOpen} title="Log 108 Ambulance / 104 Health Emergency Request" onClose={() => setModalOpen(false)}>
        <div className="notice-banner notice-danger" style={{ fontSize: '0.8rem' }}>
          For life-threatening emergencies, always dial <strong>108</strong> directly on your phone in addition to logging here for village volunteer coordination.
        </div>
        <form onSubmit={submitEmergency}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Service Type</label>
              <select className="form-control" value={emgForm.service_type} onChange={(e) => setEmgForm({ ...emgForm, service_type: e.target.value })}>
                <option value="108 Ambulance">108 Ambulance</option>
                <option value="104 Health Service">104 Health Service</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Emergency Type</label>
              <input className="form-control" required value={emgForm.emergency_type} onChange={(e) => setEmgForm({ ...emgForm, emergency_type: e.target.value })} placeholder="e.g. Cardiac, Pregnancy, Accident" />
            </div>
            <div className="form-group">
              <label className="form-label">Caller Name</label>
              <input className="form-control" required value={emgForm.caller_name} onChange={(e) => setEmgForm({ ...emgForm, caller_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Caller Mobile</label>
              <input className="form-control" required value={emgForm.caller_phone} onChange={(e) => setEmgForm({ ...emgForm, caller_phone: e.target.value })} />
            </div>
          </div>
          <VillageSelect value={emgForm.village_id} onChange={(v) => setEmgForm({ ...emgForm, village_id: v })} />
          <div className="form-group">
            <label className="form-label">Exact Location / Landmark</label>
            <input className="form-control" required value={emgForm.location_text} onChange={(e) => setEmgForm({ ...emgForm, location_text: e.target.value })} placeholder="Ward, Street, Nearest Landmark" />
          </div>
          <button type="submit" className="btn btn-danger"><PlusCircle size={15} /> Log Emergency & Alert Village Team</button>
        </form>
      </Modal>
    </div>
  );
}
