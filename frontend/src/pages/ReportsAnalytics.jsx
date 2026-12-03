import React, { useEffect, useState } from 'react';
import { BarChart3, FileDown, FileSpreadsheet } from 'lucide-react';
import api from '../services/api';
import { exportToPDF, exportToExcel } from '../services/exportService';

export default function ReportsAnalytics() {
  const [reportTypes, setReportTypes] = useState([]);
  const [selectedKey, setSelectedKey] = useState('village_population');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/reports').then((res) => setReportTypes(res.data.reportTypes || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get(`/reports/${selectedKey}`)
      .then((res) => setReport(res.data))
      .finally(() => setLoading(false));
  }, [selectedKey]);

  const rows = report?.data || [];
  const columns = rows.length ? Object.keys(rows[0]) : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><BarChart3 size={24} color="#0284c7" /> Village Reports & Analytics</h1>
          <p className="page-subtitle">18 comprehensive village administration reports with instant PDF and Excel export</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!rows.length}
            onClick={() => exportToPDF(report.title, rows, `${selectedKey}.pdf`)}
          >
            <FileDown size={15} /> Export PDF
          </button>
          <button
            type="button"
            className="btn btn-accent btn-sm"
            disabled={!rows.length}
            onClick={() => exportToExcel(report.title, rows, `${selectedKey}.xlsx`)}
          >
            <FileSpreadsheet size={15} /> Export Excel (.xlsx)
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Select Detailed Report Category ({reportTypes.length} Available)</label>
          <select className="form-control" value={selectedKey} onChange={(e) => setSelectedKey(e.target.value)}>
            {reportTypes.map((rt) => (
              <option key={rt.key} value={rt.key}>{rt.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">{report?.title || 'Loading Report...'}</div>
          <span className="badge badge-info">{rows.length} Records</span>
        </div>

        {loading ? (
          <div>Generating report...</div>
        ) : rows.length === 0 ? (
          <div style={{ color: 'var(--text-muted)' }}>No records found for this report category.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {columns.map((c) => <th key={c}>{c.replace(/_/g, ' ')}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={idx}>
                    {columns.map((c) => (
                      <td key={c}>{row[c] === null || row[c] === undefined ? '—' : String(row[c])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
