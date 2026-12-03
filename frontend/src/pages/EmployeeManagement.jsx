import React, { useEffect, useState } from 'react';
import { Users, PlusCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import VillageSelect from '../components/VillageSelect';
import { useAuth } from '../hooks/useAuth';

export default function EmployeeManagement() {
  const { isStaff } = useAuth();
  const [staff, setStaff] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    full_name: '', role_title: 'Village Volunteer', department: 'Grama Sachivalayam', phone: '', email: '', duty_schedule: '09:30 AM - 05:30 PM'
  });

  const load = async () => {
    const res = await api.get('/employees');
    setStaff(res.data.data || []);
  };
  useEffect(() => { load(); }, []);

  const toggleAttendance = async (emp) => {
    const next = emp.attendance_today === 'Present' ? 'Field Duty' : emp.attendance_today === 'Field Duty' ? 'On Leave' : 'Present';
    await api.put(`/employees/${emp.id}`, { attendance_today: next });
    load();
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/employees', form);
    setModalOpen(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Users size={24} color="#0284c7" /> Village Employee & Staff Management</h1>
          <p className="page-subtitle">Secretaries, Digital Assistants, VROs, Agriculture Assistants, ANMs, ASHA Workers, Volunteers & Sanitation Staff</p>
        </div>
        {isStaff && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            <PlusCircle size={15} /> Add Village Staff
          </button>
        )}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Emp Code</th>
                <th>Name & Contact</th>
                <th>Role & Department</th>
                <th>Duty Schedule</th>
                <th>Attendance</th>
                <th>Tasks (Done / Assigned)</th>
                <th>Performance</th>
                {isStaff && <th>Update</th>}
              </tr>
            </thead>
            <tbody>
              {staff.map((e) => (
                <tr key={e.id}>
                  <td><strong>{e.emp_code}</strong></td>
                  <td><strong>{e.full_name}</strong><br /><small>{e.phone} • {e.email}</small></td>
                  <td><span className="badge badge-info">{e.role_title}</span><br /><small>{e.department}</small></td>
                  <td>{e.duty_schedule}</td>
                  <td><StatusBadge status={e.attendance_today} /></td>
                  <td><strong>{e.completed_tasks}</strong> / {e.assigned_tasks}</td>
                  <td>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{e.performance_score}%</div>
                    <div className="progress-track" style={{ width: 70 }}><div className="progress-fill" style={{ width: `${e.performance_score}%` }} /></div>
                  </td>
                  {isStaff && (
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleAttendance(e)}>Cycle Status</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Add Village Employee / Staff Member" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd}>
          <VillageSelect value={form.village_id || 1} onChange={(v) => setForm({ ...form, village_id: v || 1 })} />
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-control" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Designation / Role</label>
              <select className="form-control" value={form.role_title} onChange={(e) => setForm({ ...form, role_title: e.target.value })}>
                {['Village Secretary', 'Digital Assistant', 'Village Revenue Officer', 'Agriculture Assistant', 'Panchayat Secretary', 'ANM / Health Assistant', 'ASHA Worker', 'Village Volunteer', 'Sanitation Worker', 'Water Supply Worker', 'Electricity Department Staff', 'Other Government Staff'].map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input className="form-control" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Add Staff Member</button>
        </form>
      </Modal>
    </div>
  );
}
