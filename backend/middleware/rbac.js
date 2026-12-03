const ALL_ROLES = [
  'Super Admin',
  'District Administrator',
  'Mandal Administrator',
  'Village Secretary',
  'Digital Assistant',
  'Village Revenue Officer',
  'Agriculture Assistant',
  'ANM / Health Assistant',
  'Panchayat Secretary',
  'Village Volunteers',
  'Citizens',
  'Farmers',
  'Health Workers',
  'Other Government Staff'
];

const ADMIN_ROLES = [
  'Super Admin',
  'District Administrator',
  'Mandal Administrator'
];

const STAFF_ROLES = [
  ...ADMIN_ROLES,
  'Village Secretary',
  'Digital Assistant',
  'Village Revenue Officer',
  'Agriculture Assistant',
  'ANM / Health Assistant',
  'Panchayat Secretary',
  'Village Volunteers',
  'Health Workers',
  'Other Government Staff'
];

function authorizeRoles(...allowedRoles) {
  const flat = allowedRoles.flat();
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthenticated' });
    }
    if (req.user.role === 'Super Admin' || flat.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: `Access denied for role "${req.user.role}". Authorized staff permissions required.`
    });
  };
}

module.exports = {
  ALL_ROLES,
  ADMIN_ROLES,
  STAFF_ROLES,
  authorizeRoles
};
