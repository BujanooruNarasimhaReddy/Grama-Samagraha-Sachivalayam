import React, { useEffect, useState } from 'react';
import { ShieldCheck, Lock, FileCheck } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function SecurityAudit() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/security/audit').then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="card">Loading security & audit logs...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><ShieldCheck size={24} color="#0284c7" /> Security, Privacy & Audit Logs</h1>
          <p className="page-subtitle">RBAC access matrix, Aadhaar data minimization verification, citizen consent records & immutable audit trail</p>
        </div>
        <span className="badge badge-success">Active DB Engine: {String(data.dbMode).toUpperCase()}</span>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title"><Lock size={17} /> Security & Privacy Safeguards</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Aadhaar Biometrics Stored Locally</span><span className="badge badge-success">NO (Strictly Prohibited)</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Full 12-Digit Aadhaar Numbers Stored</span><span className="badge badge-success">NO (Minimized Last-4 Only)</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Password Hashing</span><strong>{data.privacyControls.passwordHashing}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Session Authentication</span><strong>{data.privacyControls.tokenAuth}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Field-Level Data Encryption</span><strong>{data.privacyControls.encryption}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Document Upload Security</span><strong>{data.privacyControls.uploadValidation}</strong></div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><FileCheck size={17} /> Supported Role-Based Access Roles ({data.roles.length})</div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {data.roles.map((r) => (
              <span key={r} className="badge badge-info">{r}</span>
            ))}
          </div>
          <div style={{ marginTop: 14, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Total registered accounts: <strong>{data.users.length}</strong> • Active citizen consent records: <strong>{data.consents.length}</strong>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">System Security Audit Trail (Latest {data.auditLogs.length} Events)</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Role</th>
                <th>Action</th>
                <th>Module</th>
                <th>Resource ID</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {data.auditLogs.map((log) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.78rem' }}>{log.created_at}</td>
                  <td><strong>{log.user_name}</strong></td>
                  <td><StatusBadge status={log.user_role} /></td>
                  <td><code>{log.action}</code></td>
                  <td>{log.module}</td>
                  <td>{log.resource_id}</td>
                  <td style={{ fontSize: '0.8rem' }}>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
