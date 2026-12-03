const db = require('../config/db');
const { dispatchNotification } = require('../services/notificationService');
const { logAudit } = require('../middleware/audit');

const DEPT_MAP = {
  'Road Damage': 'Panchayat Raj Engineering',
  'Drinking Water': 'RWS&S Water Supply',
  'Electricity': 'APCPDCL / Energy Assistant',
  'Street Light': 'Electricity & Panchayat',
  'Drainage': 'Sanitation & Panchayat',
  'Garbage & Sanitation': 'Sanitation & Swachh Bharat',
  'Ration Distribution': 'Civil Supplies Department',
  'Pension': 'Welfare & Education Assistant',
  'Agriculture': 'Agriculture / RBK',
  'Government Scheme': 'Grama Sachivalayam Desk',
  'Health Service': 'Health & Family Welfare (PHC)',
  'Land & Revenue': 'Revenue Department (VRO)',
  'Public Safety': 'Village Mahila Police / Safety',
  'Women Safety': 'Mahila Police & WCD',
  'Environment': 'Green Village & Forest Team',
  'Other': 'Grama Sachivalayam General'
};

exports.listComplaints = async (req, res, next) => {
  try {
    const { category, status, village_id, search } = req.query;
    let sql = 'SELECT * FROM complaints WHERE 1=1';
    const params = [];

    if (category) { sql += ' AND category = ?'; params.push(category); }
    if (status) { sql += ' AND status = ?'; params.push(status); }
    if (village_id) { sql += ' AND village_id = ?'; params.push(Number(village_id)); }
    if (search) {
      sql += ' AND (complaint_id LIKE ? OR title LIKE ? OR citizen_name LIKE ? OR location_text LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }

    sql += ' ORDER BY id DESC';
    const data = await db.query(sql, params);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createComplaint = async (req, res, next) => {
  try {
    const {
      category = 'Other',
      title,
      description,
      citizen_name,
      citizen_phone,
      village_id = 1,
      location_text = '',
      latitude = 15.1078,
      longitude = 78.4045,
      priority = 'Medium'
    } = req.body;

    if (!title || !description || !citizen_name || !citizen_phone) {
      return res.status(400).json({ success: false, message: 'Title, description, citizen name, and phone are required.' });
    }

    const complaintId = `CMP-GSS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const department = DEPT_MAP[category] || 'Grama Sachivalayam General';
    const attachmentPath = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await db.query(
      `INSERT INTO complaints (complaint_id, category, title, description, citizen_name, citizen_phone, user_id, village_id, location_text, latitude, longitude, attachment_path, department, assigned_officer, priority, status, escalation_level)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Officer Assignment', ?, 'Registered', 0)`,
      [
        complaintId,
        category,
        title,
        description,
        citizen_name,
        citizen_phone,
        req.user?.id || null,
        Number(village_id),
        location_text,
        Number(latitude) || 15.1078,
        Number(longitude) || 78.4045,
        attachmentPath,
        department,
        priority
      ]
    );

    await dispatchNotification({
      title: `Grievance Registered: ${complaintId}`,
      message: `Complaint "${title}" routed to ${department}. Track online with ID ${complaintId}.`,
      category: 'Application Update',
      channel: 'SMS',
      target_audience: citizen_name,
      village_id: Number(village_id),
      sent_by: 'Grievance Cell'
    });

    await logAudit(req, { action: 'REGISTER_COMPLAINT', module: 'Complaints', resourceId: complaintId, details: `${category} - ${title}` });

    const created = await db.queryOne('SELECT * FROM complaints WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Public complaint registered successfully.', data: created });
  } catch (err) { next(err); }
};

exports.updateComplaint = async (req, res, next) => {
  try {
    const existing = await db.queryOne('SELECT * FROM complaints WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Complaint not found.' });

    const { status, assigned_officer, escalation_level, resolution_notes, priority, citizen_feedback, feedback_rating } = req.body;

    await db.query(
      `UPDATE complaints
       SET status = ?, assigned_officer = ?, escalation_level = ?, resolution_notes = ?, priority = ?, citizen_feedback = ?, feedback_rating = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        status ?? existing.status,
        assigned_officer ?? existing.assigned_officer,
        escalation_level !== undefined ? Number(escalation_level) : existing.escalation_level,
        resolution_notes !== undefined ? resolution_notes : existing.resolution_notes,
        priority ?? existing.priority,
        citizen_feedback !== undefined ? citizen_feedback : existing.citizen_feedback,
        feedback_rating !== undefined ? Number(feedback_rating) : existing.feedback_rating,
        req.params.id
      ]
    );

    await logAudit(req, {
      action: 'UPDATE_COMPLAINT',
      module: 'Complaints',
      resourceId: existing.complaint_id,
      details: `Status: ${status ?? existing.status}, Escalation: ${escalation_level ?? existing.escalation_level}`
    });

    const updated = await db.queryOne('SELECT * FROM complaints WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Complaint updated successfully.', data: updated });
  } catch (err) { next(err); }
};
