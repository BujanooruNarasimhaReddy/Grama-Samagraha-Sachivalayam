const db = require('../config/db');

async function logAudit(req, { action, module, resourceId = '', details = '' }) {
  try {
    const user = req.user || {};
    const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    await db.query(
      `INSERT INTO audit_logs (user_id, user_name, user_role, action, module, resource_id, ip_address, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id || null,
        user.full_name || 'Guest',
        user.role || 'Public',
        action,
        module,
        String(resourceId || ''),
        String(ip),
        String(details || '')
      ]
    );
  } catch (err) {
    console.error('[AuditLog Error]', err.message);
  }
}

module.exports = { logAudit };
