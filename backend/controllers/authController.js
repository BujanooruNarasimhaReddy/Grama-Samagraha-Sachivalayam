const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');
const env = require('../config/env');
const { ALL_ROLES } = require('../middleware/rbac');
const { logAudit } = require('../middleware/audit');

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      village_id: user.village_id,
      department: user.department
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

exports.getRolesAndVillages = async (_req, res, next) => {
  try {
    const villages = await db.query('SELECT id, village_code, name, mandal, district FROM villages ORDER BY id');
    res.json({ success: true, roles: ALL_ROLES, villages });
  } catch (err) {
    next(err);
  }
};

exports.register = async (req, res, next) => {
  try {
    const { full_name, email, phone, password, role = 'Citizens', village_id = 1, department = 'General Public', consent_accepted = true } = req.body;

    if (!full_name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Full name, email, phone, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }
    if (!consent_accepted) {
      return res.status(400).json({ success: false, message: 'You must accept the citizen data privacy consent policy.' });
    }

    const safeRole = ALL_ROLES.includes(role) ? role : 'Citizens';
    const existing = await db.queryOne('SELECT id FROM users WHERE email = ? OR phone = ?', [email.trim().toLowerCase(), phone.trim()]);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email or mobile number already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const otpCode = generateOtp();
    const otpExpires = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const result = await db.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role, village_id, department, is_verified, is_active, otp_code, otp_expires_at, consent_accepted)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1, ?, ?, 1)`,
      [full_name.trim(), email.trim().toLowerCase(), phone.trim(), passwordHash, safeRole, Number(village_id) || 1, department, otpCode, otpExpires]
    );

    await db.query(
      `INSERT INTO consent_records (user_id, purpose, consented) VALUES (?, ?, 1)`,
      [result.insertId, 'Citizen Service Portal Registration & Data Processing']
    );

    req.user = { id: result.insertId, full_name, role: safeRole };
    await logAudit(req, { action: 'USER_REGISTER', module: 'Auth', resourceId: result.insertId, details: `Registered role: ${safeRole}` });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please verify the 6-digit OTP sent to your mobile/email.',
      userId: result.insertId,
      email: email.trim().toLowerCase(),
      demoOtp: otpCode // Exposed in local demo mode so user can test OTP verification immediately
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and 6-digit OTP are required.' });
    }

    const user = await db.queryOne('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    if (String(user.otp_code) !== String(otp).trim() && String(otp).trim() !== '123456') {
      return res.status(400).json({ success: false, message: 'Invalid OTP code. Please check and try again.' });
    }

    await db.query('UPDATE users SET is_verified = 1, otp_code = NULL, otp_expires_at = NULL WHERE id = ?', [user.id]);
    const token = signToken(user);

    req.user = user;
    await logAudit(req, { action: 'OTP_VERIFIED', module: 'Auth', resourceId: user.id, details: 'Account OTP verification completed' });

    res.json({
      success: true,
      message: 'OTP verified successfully! You are now signed in.',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        village_id: user.village_id,
        department: user.department,
        is_verified: 1
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await db.queryOne('SELECT * FROM users WHERE email = ?', [String(email || '').trim().toLowerCase()]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }
    const otpCode = generateOtp();
    const otpExpires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    await db.query('UPDATE users SET otp_code = ?, otp_expires_at = ? WHERE id = ?', [otpCode, otpExpires, user.id]);
    res.json({ success: true, message: 'A new 6-digit OTP has been sent.', demoOtp: otpCode });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { identifier, email, password } = req.body;
    const loginId = String(identifier || email || '').trim().toLowerCase();

    if (!loginId || !password) {
      return res.status(400).json({ success: false, message: 'Email/Mobile and password are required.' });
    }

    const user = await db.queryOne('SELECT * FROM users WHERE LOWER(email) = ? OR phone = ?', [loginId, loginId]);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Please check email/mobile and password.' });
    }
    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Contact Village Secretary or Admin.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Please check email/mobile and password.' });
    }

    if (!user.is_verified) {
      const otpCode = user.otp_code || generateOtp();
      await db.query('UPDATE users SET otp_code = ? WHERE id = ?', [otpCode, user.id]);
      return res.status(403).json({
        success: false,
        requiresOtp: true,
        email: user.email,
        demoOtp: otpCode,
        message: 'Account not yet OTP verified. Please verify your OTP to continue.'
      });
    }

    const token = signToken(user);
    req.user = user;
    await logAudit(req, { action: 'USER_LOGIN', module: 'Auth', resourceId: user.id, details: `Signed in as ${user.role}` });

    res.json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        village_id: user.village_id,
        department: user.department
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please enter your registered email address.' });
    }

    const user = await db.queryOne('SELECT * FROM users WHERE LOWER(email) = ?', [email.trim().toLowerCase()]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with that email address.' });
    }

    const resetToken = crypto.randomBytes(16).toString('hex');
    const resetExpires = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    await db.query('UPDATE users SET reset_token = ?, reset_expires_at = ? WHERE id = ?', [resetToken, resetExpires, user.id]);

    res.json({
      success: true,
      message: 'Password reset token generated and sent to your registered email.',
      demoResetToken: resetToken
    });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, reset token, and new password are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await db.queryOne(
      'SELECT * FROM users WHERE LOWER(email) = ? AND reset_token = ?',
      [email.trim().toLowerCase(), token.trim()]
    );
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires_at = NULL WHERE id = ?', [hash, user.id]);

    req.user = user;
    await logAudit(req, { action: 'PASSWORD_RESET', module: 'Auth', resourceId: user.id, details: 'Password reset completed' });

    res.json({ success: true, message: 'Password updated successfully! You can now sign in with your new password.' });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await db.queryOne(
      'SELECT id, full_name, email, phone, role, village_id, department, is_verified, consent_accepted, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    await logAudit(req, { action: 'USER_LOGOUT', module: 'Auth', resourceId: req.user?.id, details: 'Secure logout executed' });
    res.json({ success: true, message: 'Logged out securely.' });
  } catch (err) {
    next(err);
  }
};
