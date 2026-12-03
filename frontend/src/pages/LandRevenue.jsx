import React, { useEffect, useState } from 'react';
import { Landmark, ExternalLink, FileText, PlusCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

const REVENUE_SERVICES = [
  'Pattadar Passbook New / Correction Assistance',
  'Land Mutation Request Assistance',
  'Land Conversion Information / Request',
  'Encumbrance Certificate (EC) Assistance',
  'Income Certificate Application',
  'Caste / Community Certificate Application',
  'Residence / Nativity Certificate Application',
  'Family Member Certificate Application',
  'Legal Heir Certificate Assistance',
  'Birth Certificate Assistance',
  'Death Certificate Assistance',
  'Land Dispute Complaint Tracking'
];

export default function LandRevenue() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [apps, setApps] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    service_type: REVENUE_SERVICES[4],
    applicant_name: user?.full_name || '',
    applicant_phone: user?.phone || '',
    village_id: user?.village_id || 1,
    survey_or_ref: '',
    purpose: ''
  });

  const load = async () => {
    const [rRes, aRes] = await Promise.all([
      api.get('/land-records'),
      api.get('/applications', { params: { module: 'LandRevenue' } })
    ]);
    setRecords(rRes.data.data || []);
    setApps(aRes.data.data || []);
  };

  useEffect(() => { load(); }, []);

  const submitCert = async (e) => {
    e.preventDefault();
    const res = await api.post('/applications', {
      module: 'LandRevenue',
      service_type: form.service_type,
      applicant_name: form.applicant_name,
      applicant_phone: form.applicant_phone,
      village_id: form.village_id,
      official_portal_url: 'https://meebhoomi.ap.gov.in/',
      details: { survey_or_ref: form.survey_or_ref, purpose: form.purpose }
    });
    setMsg(`Revenue application registered! Tracking No: ${res.data.data.application_no}`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Landmark size={24} color="#0284c7" /> Land & Revenue Services (VRO)</h1>
          <p className="page-subtitle">Pattadar passbooks, survey & mutation records, property tax & revenue certificates (Income, Caste, Residence, Birth, Death)</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href="https://meebhoomi.ap.gov.in/" target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
            <ExternalLink size={14} /> Meebhoomi Portal
          </a>
          <a href="https://ap.meeseva.gov.in/" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> MeeSeva Portal
          </a>
        </div>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title">Village Land Ownership, Survey & Property Tax Registry</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Survey No</th>
                <th>Pattadar Name</th>
                <th>Passbook No</th>
                <th>Extent</th>
                <th>Land Type</th>
                <th>Mutation Status</th>
                <th>Annual Tax</th>
                <th>Tax Status</th>
                <th>Dispute Notes</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.survey_no}</strong></td>
                  <td>{r.pattadar_name}</td>
                  <td>{r.passbook_no}</td>
                  <td>{r.extent_acres} ac</td>
                  <td>{r.land_classification}</td>
                  <td><StatusBadge status={r.mutation_status} /></td>
                  <td>₹{Number(r.property_tax_annual).toLocaleString()}</td>
                  <td><StatusBadge status={r.tax_paid_status} /></td>
                  <td style={{ fontSize: '0.78rem' }}>{r.dispute_notes || 'No Dispute'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title"><PlusCircle size={17} /> Apply for Certificate / Revenue Assistance</div>
          </div>
          <form onSubmit={submitCert}>
            <div className="form-group">
              <label className="form-label">Certificate / Revenue Service</label>
              <select className="form-control" value={form.service_type} onChange={(e) => setForm({ ...form, service_type: e.target.value })}>
                {REVENUE_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Applicant Name</label>
                <input className="form-control" required value={form.applicant_name} onChange={(e) => setForm({ ...form, applicant_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-control" required value={form.applicant_phone} onChange={(e) => setForm({ ...form, applicant_phone: e.target.value })} />
              </div>
            </div>
            <VillageSelect value={form.village_id} onChange={(v) => setForm({ ...form, village_id: v })} />
            <div className="form-group">
              <label className="form-label">Survey No / Passbook Ref (Optional)</label>
              <input className="form-control" value={form.survey_or_ref} onChange={(e) => setForm({ ...form, survey_or_ref: e.target.value })} placeholder="e.g. 142/2A or PB-AP-772101" />
            </div>
            <div className="form-group">
              <label className="form-label">Purpose / Details</label>
              <textarea className="form-control" rows={2} value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="e.g. Scholarship verification, Bank loan, Mutation inquiry" />
            </div>
            <button type="submit" className="btn btn-primary">Submit Revenue Application</button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><FileText size={17} /> Revenue Applications ({apps.length})</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>App No</th>
                  <th>Service</th>
                  <th>Applicant</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.application_no}</strong></td>
                    <td>{a.service_type}</td>
                    <td>{a.applicant_name}</td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
