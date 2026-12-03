import React, { useEffect, useState } from 'react';
import { QrCode, Search, ExternalLink, Download, CheckCircle2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useAuth } from '../hooks/useAuth';
import { exportToPDF } from '../services/exportService';

export default function ApplicationTracking() {
  const { isStaff } = useAuth();
  const [apps, setApps] = useState([]);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [qrInput, setQrInput] = useState('');
  const [verifiedApp, setVerifiedApp] = useState(null);
  const [verifyError, setVerifyError] = useState('');
  const [activeApp, setActiveApp] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const res = await api.get('/applications', {
      params: { search: search || undefined, module: moduleFilter || undefined }
    });
    setApps(res.data.data || []);
  };

  useEffect(() => { load(); }, [search, moduleFilter]);

  const handleVerifyQR = async (e) => {
    e.preventDefault();
    setVerifyError('');
    setVerifiedApp(null);
    if (!qrInput.trim()) return;
    try {
      const res = await api.get(`/applications/verify/${encodeURIComponent(qrInput.trim())}`);
      setVerifiedApp(res.data.data);
    } catch (err) {
      setVerifyError(err.response?.data?.message || 'Verification code not found.');
    }
  };

  const updateStatus = async (id, status) => {
    await api.put(`/applications/${id}`, { status });
    setMsg(`Application status updated to "${status}".`);
    setActiveApp(null);
    load();
  };

  const downloadReceipt = (a) => {
    exportToPDF(
      `Citizen Application Acknowledgement - ${a.application_no}`,
      [{
        application_no: a.application_no,
        module: a.module,
        service_type: a.service_type,
        applicant_name: a.applicant_name,
        phone: a.applicant_phone,
        status: a.status,
        qr_verification_code: a.qr_verification_code,
        assigned_officer: a.assigned_officer,
        remarks: a.remarks
      }],
      `${a.application_no}-receipt.pdf`
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><QrCode size={24} color="#0284c7" /> Citizen Service Application Tracker & QR Verification</h1>
          <p className="page-subtitle">Centralized tracking for Aadhaar, Ration, Revenue, Welfare, Housing & Education applications with QR verification</p>
        </div>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      {/* QR Code Verification Card */}
      <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(90deg, #e0f2fe 0%, #ffffff 100%)' }}>
        <div className="card-header">
          <div className="card-title"><QrCode size={18} /> Instant QR Code / Application Number Verification</div>
        </div>
        <form onSubmit={handleVerifyQR} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            className="form-control"
            style={{ maxWidth: 380 }}
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Enter Application No (e.g. GSS-REV-2026-005) or QR Code"
          />
          <button type="submit" className="btn btn-primary btn-sm"><Search size={14} /> Verify Authenticity</button>
        </form>
        {verifyError && <div style={{ color: '#dc2626', fontSize: '0.84rem', marginTop: 8 }}>{verifyError}</div>}
        {verifiedApp && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: '#dcfce7', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 800, color: '#166534', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} /> VERIFIED APPLICATION: {verifiedApp.application_no}
              </div>
              <div style={{ fontSize: '0.84rem', marginTop: 3 }}>
                <strong>{verifiedApp.service_type}</strong> • Applicant: {verifiedApp.applicant_name} • Status: <StatusBadge status={verifiedApp.status} />
              </div>
              <div style={{ fontSize: '0.76rem', color: '#14532d' }}>QR Token: {verifiedApp.qr_verification_code}</div>
            </div>
            <QRCodeSVG value={`${verifiedApp.application_no}|${verifiedApp.qr_verification_code}`} size={74} />
          </div>
        )}
      </div>

      {/* Applications Table */}
      <div className="card">
        <div className="filter-bar">
          <input className="form-control" style={{ maxWidth: 280 }} placeholder="Search application no, applicant..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="form-control" style={{ maxWidth: 200 }} value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
            <option value="">All Service Modules</option>
            {['Aadhaar', 'Ration', 'LandRevenue', 'Welfare', 'Housing', 'Education', 'Health', 'Agriculture'].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Application No</th>
                <th>Module & Service</th>
                <th>Applicant</th>
                <th>Pending Docs</th>
                <th>Status</th>
                <th>Official Portal</th>
                <th>QR & Actions</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a.id}>
                  <td><strong>{a.application_no}</strong></td>
                  <td><span className="badge badge-info">{a.module}</span><br /><strong>{a.service_type}</strong></td>
                  <td>{a.applicant_name}<br /><small>{a.applicant_phone}</small></td>
                  <td style={{ fontSize: '0.78rem' }}>{a.pending_documents || 'None'}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td>
                    {a.official_portal_url && (
                      <a href={a.official_portal_url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                        <ExternalLink size={12} /> Portal
                      </a>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveApp(a)}>
                        <QrCode size={13} /> QR / View
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadReceipt(a)} title="Download PDF Receipt">
                        <Download size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(activeApp)} title={`Application ${activeApp?.application_no || ''}`} onClose={() => setActiveApp(null)}>
        {activeApp && (
          <div>
            <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
              <div style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 10, background: '#fff' }}>
                <QRCodeSVG value={JSON.stringify({ no: activeApp.application_no, qr: activeApp.qr_verification_code })} size={124} />
              </div>
              <div style={{ flex: 1, fontSize: '0.85rem' }}>
                <div><strong>Service:</strong> {activeApp.service_type}</div>
                <div><strong>Applicant:</strong> {activeApp.applicant_name} ({activeApp.applicant_phone})</div>
                <div><strong>QR Token:</strong> <code>{activeApp.qr_verification_code}</code></div>
                <div><strong>Status:</strong> <StatusBadge status={activeApp.status} /></div>
                <div><strong>Assigned Officer:</strong> {activeApp.assigned_officer}</div>
                <div><strong>Remarks:</strong> {activeApp.remarks}</div>
              </div>
            </div>

            {isStaff && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: 8 }}>STAFF WORKFLOW ACTIONS</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['Under Review', 'Pending Documents', 'Forwarded to Official Portal', 'Approved', 'Rejected'].map((st) => (
                    <button key={st} type="button" className="btn btn-secondary btn-sm" onClick={() => updateStatus(activeApp.id, st)}>
                      Set: {st}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
