import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Users, Home, Sprout, Briefcase, Gift, FileCheck2, Clock,
  XCircle, MessageSquareWarning, Building2, TrendingUp, Trees, Baby, UserCheck
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import VillageGisMap from '../components/VillageGisMap';
import VillageSelect from '../components/VillageSelect';
import { useLanguage } from '../hooks/useLanguage';
import { useLocationScope } from '../hooks/useLocationScope';

export default function Dashboard() {
  const { t } = useLanguage();
  const { scope } = useLocationScope();
  const [data, setData] = useState(null);
  const [villageId, setVillageId] = useState(scope?.villageId || '');
  const [loading, setLoading] = useState(true);

  const loadDashboard = async (vId = '') => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard', { params: vId ? { village_id: vId } : {} });
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(villageId);
  }, [villageId]);

  if (loading || !data) {
    return <div className="card">Loading Village Development Dashboard...</div>;
  }

  const { kpis, facilityCounts, villages, charts, recentApplications, recentComplaints, gisLocations, leadership = [] } = data;
  const keyLeaders = [
    'Sarpanch', 'Vice Sarpanch', 'MLA', 'MLC', 'ZPTC', 'MPTC',
    'District Collector', 'DSP', 'CI', 'SI', 'VRO'
  ].map((d) => leadership.find((l) => l.designation === d)).filter(Boolean);
  const wardMembersCount = leadership.filter((l) => l.designation === 'Ward Member').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('dashTitle')}</h1>
          <p className="page-subtitle">
            {scope.village ? `${scope.village}, ` : ''}{scope.mandal}, {scope.district} District, {scope.state} — {t('dashSub')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <Link to="/applications" className="btn btn-primary btn-sm">{t('trackQr')}</Link>
          <Link to="/complaints" className="btn btn-accent btn-sm">{t('fileGrievance')}</Link>
        </div>
      </div>

      {/* Global 4-Level Cascading Selector: State -> District -> Mandal -> Village */}
      <div className="card" style={{ marginBottom: 16, padding: '14px 16px' }}>
        <VillageSelect
          compact
          includeAll
          syncGlobal
          value={villageId}
          onChange={(vId) => setVillageId(vId)}
        />
      </div>

      {/* All 17 Requested Village Development Dashboard KPIs */}
      <div className="kpi-grid">
        <StatCard label={t('kpiVillages')} value={kpis.total_villages} sub="Active Grama Sachivalayams" icon={MapPin} color="#0284c7" bg="#e0f2fe" />
        <StatCard label={t('kpiHouseholds')} value={kpis.total_households.toLocaleString()} sub="Geo-mapped families" icon={Home} color="#0369a1" bg="#e0f2fe" />
        <StatCard label={t('kpiPopulation')} value={kpis.total_population.toLocaleString()} sub={`Male: ${kpis.male_population.toLocaleString()} | Female: ${kpis.female_population.toLocaleString()}`} icon={Users} color="#1d4ed8" bg="#dbeafe" />
        <StatCard label={t('kpiMaleFemale')} value={`${kpis.male_population.toLocaleString()} / ${kpis.female_population.toLocaleString()}`} sub={`Sex Ratio: ${Math.round((kpis.female_population / Math.max(kpis.male_population, 1)) * 1000)}`} icon={UserCheck} color="#0284c7" bg="#e0f2fe" />
        <StatCard label={t('kpiChildSenior')} value={`${kpis.children_count.toLocaleString()} / ${kpis.senior_citizens_count.toLocaleString()}`} sub="Children (0-14) / Senior Citizens (60+)" icon={Baby} color="#be185d" bg="#fce7f3" />
        <StatCard label={t('kpiFarmers')} value={kpis.farmers_count.toLocaleString()} sub="Registered Rythu Bharosa & Kisan" icon={Sprout} color="#15803d" bg="#dcfce7" />
        <StatCard label={t('kpiGovtEmp')} value={kpis.govt_employees_count.toLocaleString()} sub="Sachivalayam, Health, Revenue, Staff" icon={Briefcase} color="#0f2942" bg="#e2e8f0" />
        <StatCard label={t('kpiBeneficiaries')} value={kpis.active_welfare_beneficiaries.toLocaleString()} sub={`Across ${kpis.total_government_schemes} Govt Schemes`} icon={Gift} color="#b45309" bg="#fef3c7" />
        <StatCard label={t('kpiComplaints')} value={kpis.total_public_complaints} sub="Tracked with GPS & SLA" icon={MessageSquareWarning} color="#dc2626" bg="#fee2e2" />
        <StatCard label={t('kpiPending')} value={kpis.pending_applications} sub="Submitted / Review / Forwarded" icon={Clock} color="#d97706" bg="#fef3c7" />
        <StatCard label={t('kpiApprovedRej')} value={`${kpis.approved_applications} / ${kpis.rejected_applications}`} sub="Service Applications Processed" icon={FileCheck2} color="#15803d" bg="#dcfce7" />
        <StatCard label={t('kpiDevProgress')} value={`${kpis.village_development_progress}%`} sub={`${kpis.available_public_facilities} Public Facilities Active`} icon={TrendingUp} color="#0284c7" bg="#e0f2fe" />
        <StatCard label={t('kpiTrees')} value={kpis.trees_planted.toLocaleString()} sub={`${kpis.trees_surviving.toLocaleString()} Surviving (${Math.round((kpis.trees_surviving / Math.max(kpis.trees_planted, 1)) * 100)}%)`} icon={Trees} color="#166534" bg="#dcfce7" />
      </div>

      {/* Elected Representatives, Sarpanch (Party Won), Police, Collector, VRO & Ward Members */}
      {keyLeaders.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <div className="card-title">
              Elected Representatives, Sarpanch & Key Officials ({wardMembersCount} Ward Members)
            </div>
            <Link to="/leadership" className="btn btn-primary btn-sm">
              Full Directory & Ward Members →
            </Link>
          </div>
          <div className="leadership-grid">
            {keyLeaders.map((l) => (
              <div key={l.id} className="leader-mini-card">
                <div className="leader-mini-top">
                  <span className="leader-mini-role">{l.designation}</span>
                  <span className="badge badge-warning leader-mini-party">{l.party_won}</span>
                </div>
                <div className="leader-mini-name">{l.full_name}</div>
                <div className="leader-mini-meta">
                  {l.constituency_or_ward} • {l.phone}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">{t('chartPop')}</div>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={charts.populationByVillage.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="male" name="Male" fill="#0284c7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="female" name="Female" fill="#d97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">{t('chartSchemes')}</div>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={charts.schemeBeneficiaries} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" fontSize={12} />
                <YAxis type="category" dataKey="name" fontSize={11} width={85} />
                <Tooltip formatter={(v, _n, p) => [v.toLocaleString(), p.payload.fullName]} />
                <Bar dataKey="beneficiaries" name="Beneficiaries" fill="#0284c7" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Application Status + Village Progress + Facilities */}
      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <div className="card-title">{t('chartAppStatus')}</div>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={charts.appStatusChart} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} label>
                  {charts.appStatusChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">{t('chartDevProgress')}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 240, overflowY: 'auto', paddingRight: 4 }}>
            {villages.map((v) => (
              <div key={v.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', fontWeight: 600, marginBottom: 4 }}>
                  <span>{v.name}</span>
                  <span>{v.development_progress}% (Rank #{v.cleanliness_rank})</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${v.development_progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title"><Building2 size={17} /> {t('chartFacilities')}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.86rem' }}>
            {[
              ['Roads & Drainage Projects', facilityCounts.roads_and_drains],
              ['Drinking Water Tanks & RO Plants', facilityCounts.drinking_water],
              ['Electricity, Solar & Street Lights', facilityCounts.electricity],
              ['Public Buildings (Schools, Halls)', facilityCounts.public_buildings],
              ['PHC, Sub-Centres & Hospitals', facilityCounts.health_centres]
            ].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 10px', background: 'var(--bg)', borderRadius: 8 }}>
                <span>{label}</span>
                <strong>{val}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* GIS Map Preview */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title">{t('chartGis')}</div>
          <Link to="/gis-map" className="btn btn-secondary btn-sm">{t('gisMap')} →</Link>
        </div>
        <VillageGisMap locations={gisLocations} height={340} />
      </div>

      {/* Recent Applications & Complaints */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">{t('recentApps')}</div>
            <Link to="/applications" className="btn btn-secondary btn-sm">{t('viewAll')}</Link>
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
                {recentApplications.map((a) => (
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

        <div className="card">
          <div className="card-header">
            <div className="card-title">{t('recentComplaints')}</div>
            <Link to="/complaints" className="btn btn-secondary btn-sm">{t('viewAll')}</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category</th>
                  <th>Issue</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentComplaints.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.complaint_id}</strong></td>
                    <td>{c.category}</td>
                    <td>{c.title}</td>
                    <td><StatusBadge status={c.status} /></td>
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
