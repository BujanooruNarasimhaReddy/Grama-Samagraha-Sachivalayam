const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { stripFullAadhaarFromObject } = require('../services/cryptoService');
const { generateApplicationQR } = require('../services/qrService');
const { dispatchNotification } = require('../services/notificationService');
const { logAudit } = require('../middleware/audit');

const OFFICIAL_PORTALS = {
  Aadhaar: 'https://myaadhaar.uidai.gov.in/',
  Ration: 'https://nfsa.gov.in/',
  LandRevenue: 'https://ap.meeseva.gov.in/',
  Agriculture: 'https://www.myscheme.gov.in/schemes/pm-kisan',
  Health: 'https://beneficiary.nha.gov.in/',
  Welfare: 'https://sspensions.ap.gov.in/',
  Housing: 'https://pmayg.dord.gov.in/',
  Education: 'https://jnanabhumi.ap.gov.in/',
  Panchayat: 'https://egramswaraj.gov.in/'
};

exports.listApplications = async (req, res, next) => {
  try {
    const { module, status, search, village_id } = req.query;
    let sql = 'SELECT * FROM service_applications WHERE 1=1';
    const params = [];

    if (module) {
      sql += ' AND module = ?';
      params.push(module);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (village_id) {
      sql += ' AND village_id = ?';
      params.push(Number(village_id));
    }
    if (search) {
      sql += ' AND (application_no LIKE ? OR applicant_name LIKE ? OR service_type LIKE ? OR qr_verification_code LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }

    sql += ' ORDER BY id DESC';
    const rows = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.createApplication = async (req, res, next) => {
  try {
    const {
      module = 'Welfare',
      service_type,
      applicant_name,
      applicant_phone,
      village_id = 1,
      details = {},
      pending_documents = 'None',
      official_portal_url
    } = req.body;

    if (!service_type || !applicant_name || !applicant_phone) {
      return res.status(400).json({ success: false, message: 'Service type, applicant name, and phone number are required.' });
    }

    // Enforce Aadhaar data minimization: strip biometrics and full 12-digit Aadhaar numbers
    let parsedDetails = details;
    if (typeof details === 'string') {
      try { parsedDetails = JSON.parse(details); } catch { parsedDetails = { notes: details }; }
    }
    const sanitizedDetails = stripFullAadhaarFromObject(parsedDetails);

    const prefix = String(module).slice(0, 3).toUpperCase();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const applicationNo = `GSS-${prefix}-${new Date().getFullYear()}-${rand}`;
    const qrCodeToken = `QR-${applicationNo}-${uuidv4().slice(0, 6).toUpperCase()}`;
    const portalUrl = official_portal_url || OFFICIAL_PORTALS[module] || 'https://vswsonline.ap.gov.in/';
    const attachmentPath = req.file ? `/uploads/${req.file.filename}` : null;

    const initialRemarks =
      module === 'Aadhaar'
        ? 'Assisted request logged. Official biometric/demographic updates must be completed only at authorized UIDAI Seva Kendra.'
        : 'Assisted application registered at Grama Sachivalayam. Subject to official department portal verification.';

    const result = await db.query(
      `INSERT INTO service_applications (application_no, module, service_type, applicant_name, applicant_phone, user_id, village_id, status, details_json, pending_documents, attachment_path, qr_verification_code, official_portal_url, assigned_officer, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Submitted', ?, ?, ?, ?, ?, ?, ?)`,
      [
        applicationNo,
        module,
        service_type,
        applicant_name,
        applicant_phone,
        req.user?.id || null,
        Number(village_id) || 1,
        JSON.stringify(sanitizedDetails),
        pending_documents,
        attachmentPath,
        qrCodeToken,
        portalUrl,
        'Digital Assistant Desk',
        initialRemarks
      ]
    );

    const qrDataUrl = await generateApplicationQR(applicationNo, qrCodeToken);

    await dispatchNotification({
      title: `Application Submitted: ${applicationNo}`,
      message: `Your assisted request for "${service_type}" has been logged. Track with ID ${applicationNo}.`,
      category: 'Application Update',
      channel: 'SMS',
      target_audience: applicant_name,
      village_id: Number(village_id) || 1,
      sent_by: req.user?.full_name || 'Citizen Portal'
    });

    await logAudit(req, {
      action: 'CREATE_APPLICATION',
      module,
      resourceId: applicationNo,
      details: `Service: ${service_type}`
    });

    const created = await db.queryOne('SELECT * FROM service_applications WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Assisted service application submitted.', data: created, qrDataUrl });
  } catch (err) {
    next(err);
  }
};

exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, pending_documents, remarks, assigned_officer } = req.body;

    const existing = await db.queryOne('SELECT * FROM service_applications WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    await db.query(
      `UPDATE service_applications
       SET status = ?, pending_documents = ?, remarks = ?, assigned_officer = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        status || existing.status,
        pending_documents !== undefined ? pending_documents : existing.pending_documents,
        remarks !== undefined ? remarks : existing.remarks,
        assigned_officer || req.user?.full_name || existing.assigned_officer,
        id
      ]
    );

    await logAudit(req, {
      action: 'UPDATE_APPLICATION_STATUS',
      module: existing.module,
      resourceId: existing.application_no,
      details: `Status changed to ${status || existing.status}`
    });

    const updated = await db.queryOne('SELECT * FROM service_applications WHERE id = ?', [id]);
    res.json({ success: true, message: 'Application status updated.', data: updated });
  } catch (err) {
    next(err);
  }
};

exports.verifyApplicationQR = async (req, res, next) => {
  try {
    const { code } = req.params;
    const app = await db.queryOne(
      'SELECT * FROM service_applications WHERE application_no = ? OR qr_verification_code = ?',
      [code, code]
    );
    if (!app) {
      return res.status(404).json({ success: false, message: 'No matching application found for this application number or QR code.' });
    }
    const qrDataUrl = await generateApplicationQR(app.application_no, app.qr_verification_code);
    res.json({ success: true, verified: true, data: app, qrDataUrl });
  } catch (err) {
    next(err);
  }
};
