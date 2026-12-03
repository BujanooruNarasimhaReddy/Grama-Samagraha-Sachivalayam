import React, { useEffect, useState } from 'react';
import { Award, Shield, Users, PhoneCall, PlusCircle, Edit3, FileDown, FileSpreadsheet, Landmark, ExternalLink, Info } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';
import { useLocationScope } from '../hooks/useLocationScope';
import { exportToPDF, exportToExcel } from '../services/exportService';

const DESIGNATIONS = [
  'Sarpanch', 'Vice Sarpanch', 'Ward Member',
  'MLA', 'MLC', 'ZPTC', 'MPTC',
  'District Collector', 'SP (District Police)', 'Tahsildar (MRO)', 'MPDO', 'VRO',
  'DSP', 'CI', 'SI'
];

const PARTIES = [
  'TDP', 'YSRCP', 'JSP', 'BJP', 'INC', 'CPI', 'CPM', 'Independent', 'Govt Official'
];

function getPartyStyle(party) {
  const p = String(party || '').toUpperCase();
  if (p === 'TDP') return { background: '#fef08a', color: '#854d0e', border: '1px solid #facc15' };
  if (p === 'YSRCP') return { background: '#dbeafe', color: '#1e3a8a', border: '1px solid #60a5fa' };
  if (p === 'JSP') return { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' };
  if (p === 'BJP') return { background: '#ffedd5', color: '#9a3412', border: '1px solid #fb923c' };
  if (p === 'INC') return { background: '#dcfce7', color: '#166534', border: '1px solid #4ade80' };
  if (p === 'INDEPENDENT') return { background: '#f3e8ff', color: '#6b21a8', border: '1px solid #c084fc' };
  return { background: '#e2e8f0', color: '#1e293b', border: '1px solid #cbd5e1' };
}

function categoryForDesignation(desig) {
  if (['MLA', 'MLC', 'ZPTC', 'MPTC'].includes(desig)) return 'Elected Representative';
  if (['Sarpanch', 'Vice Sarpanch', 'Ward Member'].includes(desig)) return 'Panchayat & Ward';
  if (['SP (District Police)', 'DSP', 'CI', 'SI'].includes(desig)) return 'Police Department';
  return 'District & Revenue Admin';
}

export default function LeadershipDirectory() {
  const { isStaff } = useAuth();
  const { scope } = useLocationScope();
  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [villageFilter, setVillageFilter] = useState(scope?.villageId || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    village_id: 1,
    state: scope?.state || 'Andhra Pradesh',
    district: scope?.district || 'Nandyal',
    mandal: scope?.mandal || 'Uyyalawada Mandal',
    village_name: scope?.village || 'Uyyalawada',
    category: 'Panchayat & Ward',
    designation: 'Sarpanch',
    full_name: '',
    party_won: 'TDP',
    constituency_or_ward: '',
    phone: '',
    office_address: '',
    term_period: '2024 - 2029'
  });

  const load = async () => {
    const res = await api.get('/leadership', {
      params: {
        village_id: villageFilter || undefined,
        category: tab !== 'All' ? tab : undefined,
        search: search || undefined
      }
    });
    setRows(res.data.data || []);
  };

  useEffect(() => { load(); }, [villageFilter, tab, search]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      village_id: villageFilter || 1,
      state: scope?.state || 'Andhra Pradesh',
      district: scope?.district || 'Nandyal',
      mandal: scope?.mandal || 'Uyyalawada Mandal',
      village_name: scope?.village || 'Uyyalawada',
      category: 'Panchayat & Ward',
      designation: 'Sarpanch',
      full_name: '',
      party_won: 'TDP',
      constituency_or_ward: '',
      phone: '',
      office_address: '',
      term_period: '2024 - 2029'
    });
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditingId(r.id);
    setForm({
      village_id: r.village_id || 1,
      state: r.state || 'Andhra Pradesh',
      district: r.district || 'Nandyal',
      mandal: r.mandal || 'Uyyalawada Mandal',
      village_name: r.village_name || 'Uyyalawada',
      category: r.category,
      designation: r.designation,
      full_name: r.full_name,
      party_won: r.party_won || 'Govt Official',
      constituency_or_ward: r.constituency_or_ward || '',
      phone: r.phone || '',
      office_address: r.office_address || '',
      term_period: r.term_period || '2024 - 2029'
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...form, category: categoryForDesignation(form.designation) };
    if (editingId) {
      await api.put(`/leadership/${editingId}`, payload);
      setMsg(`Updated ${payload.designation}: ${payload.full_name}`);
    } else {
      await api.post('/leadership', payload);
      setMsg(`Added ${payload.designation}: ${payload.full_name}`);
    }
    setModalOpen(false);
    load();
  };

  const findFirst = (desig) => rows.find((r) => r.designation === desig);
  const wardMembers = rows.filter((r) => r.designation === 'Ward Member');
  const mainLeaders = rows.filter((r) => r.designation !== 'Ward Member');

  const keyHighlights = [
    { label: 'MLA (Allagadda)', rec: findFirst('MLA') },
    { label: 'MLC', rec: findFirst('MLC') },
    { label: 'District Collector', rec: findFirst('District Collector') },
    { label: 'SP (District Police)', rec: findFirst('SP (District Police)') },
    { label: 'DSP (Allagadda)', rec: findFirst('DSP') },
    { label: 'ZPTC', rec: findFirst('ZPTC') },
    { label: 'Sarpanch', rec: findFirst('Sarpanch') },
    { label: 'Vice Sarpanch', rec: findFirst('Vice Sarpanch') },
    { label: 'MPTC', rec: findFirst('MPTC') },
    { label: 'CI (Circle Inspector)', rec: findFirst('CI') },
    { label: 'SI (Sub-Inspector)', rec: findFirst('SI') },
    { label: 'VRO (Revenue)', rec: findFirst('VRO') }
  ].filter((item) => item.rec);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Award size={24} color="#0284c7" /> Elected Representatives, Sarpanch, Ward Members & Officials</h1>
          <p className="page-subtitle">
            MLA, MLC, ZPTC, MPTC, Sarpanch (Party Won), Vice Sarpanch, Ward Members, District Collector, DSP, CI, SI & VRO Directory
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => exportToPDF('Village Leaders, Representatives & Officials Directory', rows, 'village-leadership-directory.pdf')}>
            <FileDown size={14} /> Export PDF
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => exportToExcel('Village Leadership', rows, 'village-leadership-directory.xlsx')}>
            <FileSpreadsheet size={14} /> Export Excel
          </button>
          {isStaff && (
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
              <PlusCircle size={14} /> Add Leader / Official / Ward Member
            </button>
          )}
        </div>
      </div>

      {/* 4-Level Cascading Location Filter */}
      <div className="card" style={{ marginBottom: 16, padding: '14px 16px' }}>
        <VillageSelect
          compact
          includeAll
          syncGlobal
          value={villageFilter}
          onChange={(vId) => setVillageFilter(vId)}
        />
      </div>

      <div className="notice-banner notice-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Official Verification Notice:</strong> District & Constituency leaders (<strong>MLA Smt. Bhuma Akhila Priya</strong>, <strong>MLC Dr. A. Madhusudhan</strong>, <strong>Collector Smt. Rajakumari Ganiya, IAS</strong>, <strong>SP Sri Adhiraj Singh Rana, IPS</strong>, <strong>DSP Sri K. Pramod</strong>) are populated from official public records. Because village-level Sarpanches, Vice Sarpanches, MPTCs, Ward Members, VROs, and local Police SIs/CIs are maintained offline by the Uyyalawada MPDO / Grama Sachivalayam, their slots are left cleanly editable — click <strong>Edit</strong> on any entry to enter the exact local name & party won, or verify via{' '}
          <a href="https://nandyal.ap.gov.in/" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>nandyal.ap.gov.in</a> &{' '}
          <a href="https://egramswaraj.gov.in/" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>egramswaraj.gov.in</a>.
        </div>
      </div>

      {msg && <div className="notice-banner notice-success">{msg}</div>}

      {/* Highlight Summary Cards for All Key Elected & Govt Positions */}
      {keyHighlights.length > 0 && (
        <div className="leadership-grid" style={{ marginBottom: 18 }}>
          {keyHighlights.map(({ label, rec }) => (
            <div className="card leader-highlight-card" key={rec.id}>
              <div className="leader-mini-top">
                <span className="leader-mini-role">{label}</span>
                <span className="badge" style={getPartyStyle(rec.party_won)}>{rec.party_won}</span>
              </div>
              <div className="leader-mini-name">{rec.full_name}</div>
              <div className="leader-mini-meta">{rec.constituency_or_ward || rec.village_name}</div>
              <div className="leader-card-actions">
                <a href={`tel:${rec.phone}`} className="leader-phone-link">
                  <PhoneCall size={12} /> {rec.phone || 'N/A'}
                </a>
                {isStaff && (
                  <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '4px 9px', fontSize: '0.72rem', minHeight: 28 }} onClick={() => openEdit(rec)}>
                    <Edit3 size={11} /> Edit
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="tabs">
        {[
          { key: 'All', label: `All (${rows.length})` },
          { key: 'Panchayat & Ward', label: 'Sarpanch, Vice Sarpanch & Ward Members' },
          { key: 'Elected Representative', label: 'MLA / MLC / ZPTC / MPTC' },
          { key: 'District & Revenue Admin', label: 'Collector, MRO & VRO' },
          { key: 'Police Department', label: 'DSP / CI / SI (Police)' }
        ].map((t) => (
          <button key={t.key} type="button" className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Directory Table + Mobile Cards */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title"><Landmark size={18} /> Representatives & Key Officials ({mainLeaders.length})</div>
          <input
            className="form-control"
            style={{ maxWidth: 280 }}
            placeholder="Search name, designation, party, ward..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrap desktop-table-only">
          <table>
            <thead>
              <tr>
                <th>Designation</th>
                <th>Full Name</th>
                <th>Party Won / Type</th>
                <th>Constituency / Village</th>
                <th>Phone</th>
                <th>Office Address</th>
                <th>Term</th>
                {isStaff && <th>Edit</th>}
              </tr>
            </thead>
            <tbody>
              {mainLeaders.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.designation}</strong><br /><small style={{ color: 'var(--text-muted)' }}>{r.category}</small></td>
                  <td><strong>{r.full_name}</strong></td>
                  <td><span className="badge" style={getPartyStyle(r.party_won)}>{r.party_won}</span></td>
                  <td>{r.constituency_or_ward}<br /><small style={{ color: 'var(--text-muted)' }}>{r.village_name}, {r.mandal}</small></td>
                  <td><a href={`tel:${r.phone}`} style={{ fontWeight: 700 }}>{r.phone}</a></td>
                  <td style={{ fontSize: '0.8rem' }}>{r.office_address}</td>
                  <td>{r.term_period}</td>
                  {isStaff && (
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>
                        <Edit3 size={13} /> Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="mobile-cards-only">
          {mainLeaders.map((r) => (
            <div className="mobile-complaint-card" key={r.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ color: 'var(--primary)', fontSize: '0.82rem' }}>{r.designation}</strong>
                <span className="badge" style={getPartyStyle(r.party_won)}>{r.party_won}</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--navy)' }}>{r.full_name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {r.constituency_or_ward} • {r.village_name}, {r.mandal}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <a href={`tel:${r.phone}`} className="btn btn-secondary btn-sm"><PhoneCall size={13} /> {r.phone}</a>
                {isStaff && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openEdit(r)}>
                    <Edit3 size={13} /> Edit
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dedicated Ward Members Section */}
      {wardMembers.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="card-title"><Users size={18} /> Gram Panchayat Ward Members Directory ({wardMembers.length} Wards)</div>
          </div>
          <div className="grid-3">
            {wardMembers.map((w) => (
              <div key={w.id} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 12, background: '#fcfdfd' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <span className="badge badge-info">{w.constituency_or_ward}</span>
                  <span className="badge" style={getPartyStyle(w.party_won)}>{w.party_won}</span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.94rem', color: 'var(--navy)' }}>{w.full_name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 3 }}>
                  {w.village_name}, {w.mandal} • Term: {w.term_period}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 8, borderTop: '1px solid #e8edf5' }}>
                  <a href={`tel:${w.phone}`} style={{ fontSize: '0.8rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <PhoneCall size={12} /> {w.phone}
                  </a>
                  {isStaff && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(w)}>
                      <Edit3 size={12} /> Edit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Leader / Official / Ward Member Modal */}
      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Representative / Official' : 'Add Elected Leader / Official / Ward Member'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave}>
          <VillageSelect
            value={form.village_id}
            onChange={(vId, locObj) =>
              setForm({
                ...form,
                village_id: vId || 1,
                state: locObj?.state || form.state,
                district: locObj?.district || form.district,
                mandal: locObj?.mandal || form.mandal,
                village_name: locObj?.village || form.village_name
              })
            }
          />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Designation / Post</label>
              <select
                className="form-control"
                value={form.designation}
                onChange={(e) => {
                  const d = e.target.value;
                  const isOfficial = ['District Collector', 'Tahsildar (MRO)', 'MPDO', 'VRO', 'DSP', 'CI', 'SI'].includes(d);
                  setForm({ ...form, designation: d, party_won: isOfficial ? 'Govt Official' : form.party_won });
                }}
              >
                {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Party Won / Affiliation</label>
              <select className="form-control" value={form.party_won} onChange={(e) => setForm({ ...form, party_won: e.target.value })}>
                {PARTIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-control" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Enter full name" />
            </div>
            <div className="form-group">
              <label className="form-label">Constituency / Ward No</label>
              <input className="form-control" required value={form.constituency_or_ward} onChange={(e) => setForm({ ...form, constituency_or_ward: e.target.value })} placeholder="e.g. Ward 1, Allagadda Assembly, Uyyalawada PS" />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Mobile / Office Phone</label>
              <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Term / Posting</label>
              <input className="form-control" value={form.term_period} onChange={(e) => setForm({ ...form, term_period: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Office / Residence Address</label>
            <input className="form-control" value={form.office_address} onChange={(e) => setForm({ ...form, office_address: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary"><Shield size={14} /> {editingId ? 'Update Record' : 'Save Record'}</button>
        </form>
      </Modal>
    </div>
  );
}
