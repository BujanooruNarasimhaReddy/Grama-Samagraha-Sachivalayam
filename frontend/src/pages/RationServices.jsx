import React, { useEffect, useState } from 'react';
import { ShoppingBasket, ExternalLink, Store, PlusCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

const RATION_SERVICES = [
  'New Ration / Rice Card Application Assistance',
  'Ration Card Member Addition',
  'Ration Card Member Deletion Request',
  'Ration Card Address Correction',
  'Ration Card Name Correction',
  'Duplicate Ration Card Assistance',
  'Ration Distribution Complaint Escalation'
];

export default function RationServices() {
  const { user, isStaff } = useAuth();
  const [shops, setShops] = useState([]);
  const [apps, setApps] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    service_type: RATION_SERVICES[0],
    applicant_name: user?.full_name || '',
    applicant_phone: user?.phone || '',
    village_id: user?.village_id || 1,
    rice_card_no: '',
    notes: ''
  });

  const load = async () => {
    const [sRes, aRes] = await Promise.all([
      api.get('/ration/shops'),
      api.get('/applications', { params: { module: 'Ration' } })
    ]);
    setShops(sRes.data.data || []);
    setApps(aRes.data.data || []);
  };

  useEffect(() => { load(); }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    const res = await api.post('/applications', {
      module: 'Ration',
      service_type: form.service_type,
      applicant_name: form.applicant_name,
      applicant_phone: form.applicant_phone,
      village_id: form.village_id,
      official_portal_url: 'https://nfsa.gov.in/',
      details: { rice_card_no: form.rice_card_no, notes: form.notes }
    });
    setMsg(`Ration assistance request submitted: ${res.data.data.application_no}`);
    load();
  };

  const quickRestock = async (shop) => {
    await api.put(`/ration/shops/${shop.id}`, {
      rice_stock_kg: Number(shop.rice_stock_kg) + 1000,
      status: 'Open'
    });
    setMsg(`Updated stock for ${shop.shop_name} (+1,000 kg rice).`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><ShoppingBasket size={24} color="#0284c7" /> Ration Card & Civil Supplies</h1>
          <p className="page-subtitle">Rice card services, Fair Price Shop stock, monthly commodity distribution & beneficiary tracking</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a href="https://nfsa.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            <ExternalLink size={14} /> Official National Ration Portal (NFSA)
          </a>
          <a href="https://aepos.ap.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> AP SMART-PDS Portal
          </a>
        </div>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title"><Store size={18} /> Fair Price Shops — Live Ration Stock & Monthly Distribution</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Shop Code</th>
                <th>Fair Price Shop</th>
                <th>Dealer</th>
                <th>Cards</th>
                <th>Rice (kg)</th>
                <th>Sugar / Dal / Wheat (kg)</th>
                <th>Month Distributed</th>
                <th>Status</th>
                {isStaff && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {shops.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.shop_code}</strong></td>
                  <td>{s.shop_name}</td>
                  <td>{s.dealer_name}<br /><small>{s.phone}</small></td>
                  <td>{s.total_cards}</td>
                  <td><strong>{Number(s.rice_stock_kg).toLocaleString()}</strong></td>
                  <td>{s.sugar_stock_kg} / {s.dal_stock_kg} / {s.wheat_stock_kg}</td>
                  <td>{s.distributed_beneficiaries} / {s.total_cards} ({s.distribution_month})</td>
                  <td><StatusBadge status={s.status} /></td>
                  {isStaff && (
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => quickRestock(s)}>+1T Rice</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title"><PlusCircle size={17} /> Ration Card Assisted Application</div>
          </div>
          <form onSubmit={handleApply}>
            <div className="form-group">
              <label className="form-label">Ration Service Type</label>
              <select className="form-control" value={form.service_type} onChange={(e) => setForm({ ...form, service_type: e.target.value })}>
                {RATION_SERVICES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Applicant Name</label>
                <input className="form-control" required value={form.applicant_name} onChange={(e) => setForm({ ...form, applicant_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input className="form-control" required value={form.applicant_phone} onChange={(e) => setForm({ ...form, applicant_phone: e.target.value })} />
              </div>
            </div>
            <VillageSelect value={form.village_id} onChange={(v) => setForm({ ...form, village_id: v })} />
            <div className="form-group">
              <label className="form-label">Existing Rice Card No (if applicable)</label>
              <input className="form-control" value={form.rice_card_no} onChange={(e) => setForm({ ...form, rice_card_no: e.target.value })} placeholder="e.g. WAP0712004512" />
            </div>
            <div className="form-group">
              <label className="form-label">Request Details</label>
              <textarea className="form-control" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Member details, correction details, or distribution issue" />
            </div>
            <button type="submit" className="btn btn-primary">Submit Ration Request</button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Ration Applications Tracking ({apps.length})</div>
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
