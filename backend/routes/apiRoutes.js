const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { authorizeRoles, STAFF_ROLES, ADMIN_ROLES } = require('../middleware/rbac');
const upload = require('../config/upload');

const dashboardCtrl = require('../controllers/dashboardController');
const appCtrl = require('../controllers/applicationController');
const modCtrl = require('../controllers/moduleController');
const compCtrl = require('../controllers/complaintController');
const repCtrl = require('../controllers/reportController');
const translateCtrl = require('../controllers/translateController');

// Public QR Verification & Multilingual Batch Translation Proxy
router.get('/applications/verify/:code', appCtrl.verifyApplicationQR);
router.post('/translate', translateCtrl.translateBatch);

// All remaining routes require JWT authentication
router.use(authenticate);

// 3. Village Development Dashboard
router.get('/dashboard', dashboardCtrl.getDashboardOverview);
router.get('/villages', modCtrl.listVillages);
router.get('/citizens', modCtrl.listCitizens);
router.post('/citizens', authorizeRoles(STAFF_ROLES), modCtrl.createCitizen);

// 4. Aadhaar Services (Assisted workflow & UIDAI centres)
router.get('/aadhaar/centres', modCtrl.listAadhaarCentres);

// 5. Ration Card & Fair Price Shops
router.get('/ration/shops', modCtrl.listFairPriceShops);
router.put('/ration/shops/:id', authorizeRoles(STAFF_ROLES), modCtrl.updateFairPriceShop);

// 6. Farmer & Agriculture Services
router.get('/agriculture', modCtrl.getAgricultureOverview);
router.post('/agriculture/farmers', modCtrl.createFarmer);
router.post('/agriculture/insurance', modCtrl.createCropInsurance);
router.post('/agriculture/services', authorizeRoles(STAFF_ROLES), modCtrl.createAgriService);

// 7. Land & Revenue Services
router.get('/land-records', modCtrl.listLandRecords);
router.post('/land-records', authorizeRoles(STAFF_ROLES), modCtrl.createLandRecord);

// 8. Health & Medical + 108/104 Emergency
router.get('/health', modCtrl.getHealthOverview);
router.post('/health/records', authorizeRoles(STAFF_ROLES), modCtrl.createHealthRecord);
router.post('/health/emergency', modCtrl.createEmergencyRequest);

// 9. Village Infrastructure
router.get('/infrastructure', modCtrl.listInfrastructure);
router.post('/infrastructure', authorizeRoles(STAFF_ROLES), modCtrl.createInfrastructure);

// 10. Trees, Environment & Green Village
router.get('/environment', modCtrl.getEnvironmentOverview);
router.post('/environment/trees', modCtrl.createTreePlantation);
router.post('/environment/initiatives', authorizeRoles(STAFF_ROLES), modCtrl.createEnvInitiative);

// 11. Village Cleaning & Sanitation
router.get('/sanitation', modCtrl.listSanitation);
router.post('/sanitation', authorizeRoles(STAFF_ROLES), modCtrl.createSanitation);

// 12. Government Welfare Schemes
router.get('/welfare/schemes', modCtrl.listSchemes);
router.post('/welfare/schemes', authorizeRoles(ADMIN_ROLES), modCtrl.createScheme);

// 13. Housing (PMAY) & Rural Employment (MGNREGA)
router.get('/housing-employment', modCtrl.listHousingEmployment);
router.post('/housing-employment', authorizeRoles(STAFF_ROLES), modCtrl.createHousingEmployment);

// 14. Women & Child Development
router.get('/women-child', modCtrl.listWomenChild);
router.post('/women-child', authorizeRoles(STAFF_ROLES), modCtrl.createWomenChild);

// 15. Education & Student Welfare
router.get('/education', modCtrl.listEducation);
router.post('/education', authorizeRoles(STAFF_ROLES), modCtrl.createEducation);

// 16. Panchayat & Village Administration
router.get('/panchayat', modCtrl.listPanchayat);
router.post('/panchayat', authorizeRoles(STAFF_ROLES), modCtrl.createPanchayat);

// 17. Public Complaints & Grievance Management
router.get('/complaints', compCtrl.listComplaints);
router.post('/complaints', upload.single('attachment'), compCtrl.createComplaint);
router.put('/complaints/:id', compCtrl.updateComplaint);

// 18. Centralized Citizen Service Applications
router.get('/applications', appCtrl.listApplications);
router.post('/applications', upload.single('attachment'), appCtrl.createApplication);
router.put('/applications/:id', authorizeRoles(STAFF_ROLES), appCtrl.updateApplicationStatus);

// 19. Village Employee & Staff Management
router.get('/employees', modCtrl.listEmployees);
router.post('/employees', authorizeRoles(STAFF_ROLES), modCtrl.createEmployee);
router.put('/employees/:id', authorizeRoles(STAFF_ROLES), modCtrl.updateEmployee);

// 19B. Elected Representatives, Sarpanch, Ward Members, Collector, Police (DSP/CI/SI) & VRO Directory
router.get('/leadership', modCtrl.listLeadership);
router.post('/leadership', authorizeRoles(STAFF_ROLES), modCtrl.createLeadership);
router.put('/leadership/:id', authorizeRoles(STAFF_ROLES), modCtrl.updateLeadership);
router.delete('/leadership/:id', authorizeRoles(ADMIN_ROLES), modCtrl.deleteLeadership);

// 20. GIS Map & Locations
router.get('/gis', modCtrl.listGisLocations);
router.post('/gis', authorizeRoles(STAFF_ROLES), modCtrl.createGisLocation);

// 21. Notifications & Alerts
router.get('/notifications', modCtrl.listNotifications);
router.post('/notifications', authorizeRoles(STAFF_ROLES), modCtrl.createNotification);

// 22. Reports & Analytics
router.get('/reports', repCtrl.listReportTypes);
router.get('/reports/:reportKey', repCtrl.getReportData);

// 23. Security, Privacy & Audit Logs
router.get('/security/audit', repCtrl.getSecurityAuditOverview);

module.exports = router;
