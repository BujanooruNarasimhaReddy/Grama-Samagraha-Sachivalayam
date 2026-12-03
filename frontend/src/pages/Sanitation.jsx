import React, { useEffect, useState } from 'react';
import { Sparkles, Truck, Award, PlusCircle } from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function Sanitation() {
  const { isStaff } = useAuth();
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    task_type: 'Door-to-Door Waste', ward_area: '', schedule_time: '06:30 AM - 09:30 AM',
    assigned_worker: '', vehicle_no: 'AP-07-CL-101', wet_waste_kg: 120, dry_waste_kg: 60, status: 'Scheduled'
  });

  const load = async () => {
    const res = await api.get('/sanitation');
    setRows(res.data.data || []);
  };

  useEffect(() => { load(); }, []);

  const totalWet = rows.reduce((s, r) => s + Number(r.wet_waste_kg || 0), 0);
  const totalDry = rows.reduce((s, r) => s + Number(r.dry_waste_kg || 0), 0);
  const avgScore = rows.length ? Math.round(rows.reduce((s, r) => s + Number(r.cleanliness_score || 0), 0) / rows.length) : 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/sanitation', form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Sparkles size={24} color="#0284c7" /> Village Cleaning & Sanitation (Swachh Bharat)</h1>
          <p className="page-subtitle">Daily cleaning schedules, door-to-door waste segregation, mosquito fogging, worker attendance & vehicle tracking</p>
        </div>
        {isStaff && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            <PlusCircle size={15} /> Schedule Cleaning Task
          </button>
        )}
      </div>

      <div className="kpi-grid">
        <StatCard label="Cleanliness Score" value={`${avgScore}/100`} sub="Swachh Bharat ODF+ Grade A" icon={Award} color="#15803d" bg="#dcfce7" />
        <StatCard label="Wet Waste Collected" value={`${totalWet.toFixed(1)} kg`} sub="Routed to Vermicompost SWPC" icon={Sparkles} color="#0284c7" bg="#e0f2fe" />
        <StatCard label="Dry Waste Segregated" value={`${totalDry.toFixed(1)} kg`} sub="Recyclable recovery" icon={Truck} color="#0284c7" bg="#e0f2fe" />
        <StatCard label="Active Schedules" value={rows.length} sub="Street, Drainage, Fogging & Toilets" icon={Sparkles} color="#d97706" bg="#fef3c7" />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Task Type</th>
                <th>Ward / Area</th>
                <th>Schedule</th>
                <th>Worker & Attendance</th>
                <th>Vehicle No</th>
                <th>Wet / Dry Waste (kg)</th>
                <th>Cleanliness</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.task_type}</strong></td>
                  <td>{r.ward_area}</td>
                  <td>{r.schedule_time}</td>
                  <td>{r.assigned_worker}<br /><StatusBadge status={r.worker_attendance} /></td>
                  <td><code>{r.vehicle_no}</code></td>
                  <td>{r.wet_waste_kg} kg / {r.dry_waste_kg} kg</td>
                  <td><strong>{r.cleanliness_score}%</strong></td>
                  <td><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Add Sanitation / Cleaning Schedule" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Task Type</label>
              <select className="form-control" value={form.task_type} onChange={(e) => setForm({ ...form, task_type: e.target.value })}>
                {['Street Cleaning', 'Drainage Cleaning', 'Garbage Collection', 'Door-to-Door Waste', 'Waste Segregation', 'Public Toilet Maintenance', 'Mosquito Fogging', 'Sanitation Inspection', 'Swachh Bharat'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Ward / Street</label>
              <input className="form-control" required value={form.ward_area} onChange={(e) => setForm({ ...form, ward_area: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Assigned Worker</label>
              <input className="form-control" required value={form.assigned_worker} onChange={(e) => setForm({ ...form, assigned_worker: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Schedule Time</label>
              <input className="form-control" value={form.schedule_time} onChange={(e) => setForm({ ...form, schedule_time: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Save Schedule</button>
        </form>
      </Modal>
    </div>
  );
}
