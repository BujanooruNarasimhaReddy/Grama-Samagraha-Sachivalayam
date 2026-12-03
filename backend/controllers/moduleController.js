const db = require('../config/db');
const { dispatchNotification } = require('../services/notificationService');
const { logAudit } = require('../middleware/audit');
const { sanitizeAadhaarLast4 } = require('../services/cryptoService');

// Generic helper for safe filtered table listing
async function fetchTable(table, req, orderBy = 'id DESC', extraFilters = []) {
  let sql = `SELECT * FROM ${table} WHERE 1=1`;
  const params = [];
  if (req.query.village_id) {
    sql += ' AND village_id = ?';
    params.push(Number(req.query.village_id));
  }
  for (const col of extraFilters) {
    if (req.query[col]) {
      sql += ` AND ${col} = ?`;
      params.push(req.query[col]);
    }
  }
  sql += ` ORDER BY ${orderBy}`;
  return db.query(sql, params);
}

// --- Villages & Citizens ---
exports.listVillages = async (_req, res, next) => {
  try {
    const data = await db.query('SELECT * FROM villages ORDER BY id');
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.listCitizens = async (req, res, next) => {
  try {
    const data = await fetchTable('citizens', req);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createCitizen = async (req, res, next) => {
  try {
    const { household_id, full_name, gender, date_of_birth, age_group = 'Adult', phone, address, village_id = 1, aadhaar_last4 = '', is_farmer = 0, is_govt_employee = 0, welfare_beneficiary = 0 } = req.body;
    const code = `CIT-${Math.floor(10000 + Math.random() * 90000)}`;
    const maskedLast4 = sanitizeAadhaarLast4(aadhaar_last4);
    const result = await db.query(
      `INSERT INTO citizens (citizen_code, household_id, full_name, gender, date_of_birth, age_group, phone, address, village_id, aadhaar_last4, is_farmer, is_govt_employee, welfare_beneficiary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, household_id || 'HH-NEW', full_name, gender || 'Male', date_of_birth || null, age_group, phone, address, Number(village_id), maskedLast4, is_farmer ? 1 : 0, is_govt_employee ? 1 : 0, welfare_beneficiary ? 1 : 0]
    );
    await logAudit(req, { action: 'CREATE_CITIZEN', module: 'Citizens', resourceId: code, details: `Registered ${full_name} (Aadhaar minimized)` });
    res.status(201).json({ success: true, id: result.insertId, citizen_code: code });
  } catch (err) { next(err); }
};

// --- Aadhaar Centres ---
exports.listAadhaarCentres = async (req, res, next) => {
  try {
    const data = await fetchTable('aadhaar_centres', req, 'id ASC');
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// --- Fair Price Shops & Ration ---
exports.listFairPriceShops = async (req, res, next) => {
  try {
    const data = await fetchTable('fair_price_shops', req, 'id ASC');
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.updateFairPriceShop = async (req, res, next) => {
  try {
    const { rice_stock_kg, sugar_stock_kg, dal_stock_kg, wheat_stock_kg, distributed_beneficiaries, status } = req.body;
    const fps = await db.queryOne('SELECT * FROM fair_price_shops WHERE id = ?', [req.params.id]);
    if (!fps) return res.status(404).json({ success: false, message: 'Fair Price Shop not found' });
    await db.query(
      `UPDATE fair_price_shops SET rice_stock_kg = ?, sugar_stock_kg = ?, dal_stock_kg = ?, wheat_stock_kg = ?, distributed_beneficiaries = ?, status = ? WHERE id = ?`,
      [
        rice_stock_kg ?? fps.rice_stock_kg,
        sugar_stock_kg ?? fps.sugar_stock_kg,
        dal_stock_kg ?? fps.dal_stock_kg,
        wheat_stock_kg ?? fps.wheat_stock_kg,
        distributed_beneficiaries ?? fps.distributed_beneficiaries,
        status ?? fps.status,
        req.params.id
      ]
    );
    await logAudit(req, { action: 'UPDATE_FPS_STOCK', module: 'Ration', resourceId: fps.shop_code, details: 'Updated ration stock & distribution' });
    res.json({ success: true, message: 'Fair Price Shop stock updated.' });
  } catch (err) { next(err); }
};

// --- Agriculture: Farmers, Crop Insurance, Agri Services ---
exports.getAgricultureOverview = async (req, res, next) => {
  try {
    const farmers = await fetchTable('farmers', req);
    const insurance = await fetchTable('crop_insurance', req);
    const services = await fetchTable('agri_services', req, 'id ASC');
    res.json({ success: true, farmers, insurance, services });
  } catch (err) { next(err); }
};

exports.createFarmer = async (req, res, next) => {
  try {
    const { full_name, phone, village_id = 1, land_acres = 0, survey_numbers, primary_crop, secondary_crop, irrigation_facility, passbook_no, soil_health_card, rythu_bharosa_status = 'Under Verification' } = req.body;
    if (!full_name) return res.status(400).json({ success: false, message: 'Farmer name is required.' });
    const code = `FRM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await db.query(
      `INSERT INTO farmers (farmer_code, user_id, village_id, full_name, phone, land_acres, survey_numbers, primary_crop, secondary_crop, irrigation_facility, passbook_no, soil_health_card, rythu_bharosa_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, req.user?.id || null, Number(village_id), full_name, phone, Number(land_acres), survey_numbers, primary_crop, secondary_crop, irrigation_facility, passbook_no, soil_health_card, rythu_bharosa_status]
    );
    await logAudit(req, { action: 'REGISTER_FARMER', module: 'Agriculture', resourceId: code, details: `Farmer ${full_name} registered` });
    res.status(201).json({ success: true, id: result.insertId, farmer_code: code });
  } catch (err) { next(err); }
};

exports.createCropInsurance = async (req, res, next) => {
  try {
    const { farmer_name, village_id = 1, crop_name, survey_no, insured_acres = 1, sum_insured = 50000, damage_reported = 0, disaster_type = null, claim_status = 'Active Policy' } = req.body;
    const policyNo = `PMFBY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await db.query(
      `INSERT INTO crop_insurance (policy_no, farmer_name, village_id, crop_name, survey_no, insured_acres, sum_insured, damage_reported, disaster_type, claim_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [policyNo, farmer_name, Number(village_id), crop_name, survey_no, Number(insured_acres), Number(sum_insured), damage_reported ? 1 : 0, disaster_type, damage_reported ? 'Damage Reported' : claim_status]
    );
    await logAudit(req, { action: 'CREATE_CROP_INSURANCE', module: 'Agriculture', resourceId: policyNo, details: `Crop: ${crop_name}` });
    res.status(201).json({ success: true, id: result.insertId, policy_no: policyNo });
  } catch (err) { next(err); }
};

exports.createAgriService = async (req, res, next) => {
  try {
    const { service_category, title, description, rate_or_subsidy, stock_or_availability, village_id = 1, status = 'Available' } = req.body;
    const result = await db.query(
      `INSERT INTO agri_services (service_category, title, description, rate_or_subsidy, stock_or_availability, village_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [service_category, title, description, rate_or_subsidy, stock_or_availability, Number(village_id), status]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

// --- Land & Revenue ---
exports.listLandRecords = async (req, res, next) => {
  try {
    const data = await fetchTable('land_records', req);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createLandRecord = async (req, res, next) => {
  try {
    const { survey_no, village_id = 1, pattadar_name, passbook_no, extent_acres = 1, land_classification = 'Wet Irrigated', mutation_status = 'Updated', property_tax_annual = 500, tax_paid_status = 'Pending', dispute_notes = null } = req.body;
    const result = await db.query(
      `INSERT INTO land_records (survey_no, village_id, pattadar_name, passbook_no, extent_acres, land_classification, mutation_status, property_tax_annual, tax_paid_status, dispute_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [survey_no, Number(village_id), pattadar_name, passbook_no || `PB-${Date.now().toString().slice(-6)}`, Number(extent_acres), land_classification, mutation_status, Number(property_tax_annual), tax_paid_status, dispute_notes]
    );
    await logAudit(req, { action: 'CREATE_LAND_RECORD', module: 'LandRevenue', resourceId: survey_no, details: pattadar_name });
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

// --- Health & Emergency Services ---
exports.getHealthOverview = async (req, res, next) => {
  try {
    const facilities = await fetchTable('health_facilities', req, 'id ASC');
    const records = await fetchTable('health_records', req);
    const emergencies = await fetchTable('emergency_requests', req);
    res.json({
      success: true,
      emergencyContacts: {
        ambulance: '108',
        healthHelpline: '104',
        police: '100 / 112',
        fire: '101',
        womenHelpline: '181 / Disha 112',
        childHelpline: '1098'
      },
      facilities,
      records,
      emergencies
    });
  } catch (err) { next(err); }
};

exports.createHealthRecord = async (req, res, next) => {
  try {
    const { category, beneficiary_or_title, village_id = 1, details, scheduled_date, assigned_staff, status = 'Active' } = req.body;
    const result = await db.query(
      `INSERT INTO health_records (category, beneficiary_or_title, village_id, details, scheduled_date, assigned_staff, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category, beneficiary_or_title, Number(village_id), details, scheduled_date || null, assigned_staff || req.user?.full_name, status]
    );
    await logAudit(req, { action: 'CREATE_HEALTH_RECORD', module: 'Health', resourceId: result.insertId, details: `${category}: ${beneficiary_or_title}` });
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

exports.createEmergencyRequest = async (req, res, next) => {
  try {
    const { service_type = '108 Ambulance', caller_name, caller_phone, village_id = 1, location_text, emergency_type, nearest_hospital = 'Uyyalawada PHC / Nandyal GGH' } = req.body;
    if (!caller_name || !caller_phone || !location_text || !emergency_type) {
      return res.status(400).json({ success: false, message: 'Caller name, phone, location, and emergency description are required.' });
    }
    const reqNo = `EMG-${service_type.startsWith('108') ? '108' : '104'}-${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await db.query(
      `INSERT INTO emergency_requests (request_no, service_type, caller_name, caller_phone, village_id, location_text, emergency_type, nearest_hospital, response_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Logged - Call 108/104 Confirmed')`,
      [reqNo, service_type, caller_name, caller_phone, Number(village_id), location_text, emergency_type, nearest_hospital]
    );
    await dispatchNotification({
      title: `EMERGENCY LOGGED: ${service_type} (${reqNo})`,
      message: `${emergency_type} reported at ${location_text}. Caller: ${caller_name} (${caller_phone}). Please ensure direct call to 108/104.`,
      category: 'Emergency Alert',
      channel: 'All Channels',
      target_audience: 'Health Staff & Volunteers',
      village_id: Number(village_id),
      sent_by: caller_name
    });
    await logAudit(req, { action: 'LOG_EMERGENCY_REQUEST', module: 'Health', resourceId: reqNo, details: `${service_type} - ${emergency_type}` });
    res.status(201).json({ success: true, id: result.insertId, request_no: reqNo, message: 'Emergency request logged. IMPORTANT: Also dial 108 / 104 directly for immediate dispatch.' });
  } catch (err) { next(err); }
};

// --- Infrastructure ---
exports.listInfrastructure = async (req, res, next) => {
  try {
    const data = await fetchTable('infrastructure_assets', req, 'id DESC', ['category', 'condition_status']);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createInfrastructure = async (req, res, next) => {
  try {
    const { category, sub_type, name, village_id = 1, location_text, latitude = 15.1078, longitude = 78.4045, condition_status = 'Good', availability = 'Operational', maintenance_history = '', responsible_dept = 'Panchayat Raj', development_status = 'Completed' } = req.body;
    const code = `INF-${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await db.query(
      `INSERT INTO infrastructure_assets (asset_code, category, sub_type, name, village_id, location_text, latitude, longitude, condition_status, availability, maintenance_history, responsible_dept, development_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, category, sub_type, name, Number(village_id), location_text, Number(latitude), Number(longitude), condition_status, availability, maintenance_history, responsible_dept, development_status]
    );
    await logAudit(req, { action: 'CREATE_INFRASTRUCTURE', module: 'Infrastructure', resourceId: code, details: name });
    res.status(201).json({ success: true, id: result.insertId, asset_code: code });
  } catch (err) { next(err); }
};

// --- Green Village & Environment ---
exports.getEnvironmentOverview = async (req, res, next) => {
  try {
    const trees = await fetchTable('green_village_trees', req);
    const initiatives = await fetchTable('environment_initiatives', req);
    const summary = trees.reduce(
      (acc, t) => {
        acc.total_planted += Number(t.planted_count || 0);
        acc.total_surviving += Number(t.surviving_count || 0);
        acc.total_damaged += Number(t.damaged_count || 0);
        return acc;
      },
      { total_planted: 0, total_surviving: 0, total_damaged: 0 }
    );
    summary.survival_rate = summary.total_planted ? Number(((summary.total_surviving / summary.total_planted) * 100).toFixed(1)) : 0;
    res.json({ success: true, summary, trees, initiatives });
  } catch (err) { next(err); }
};

exports.createTreePlantation = async (req, res, next) => {
  try {
    const { programme_name, plantation_type, species, location_text, village_id = 1, latitude = 15.109, longitude = 78.405, planted_count = 100, surviving_count = 100, damaged_count = 0, watering_schedule = 'Alternate Days', caretaker = 'Village Volunteers', status = 'Healthy' } = req.body;
    const result = await db.query(
      `INSERT INTO green_village_trees (programme_name, plantation_type, species, location_text, village_id, latitude, longitude, planted_count, surviving_count, damaged_count, watering_schedule, caretaker, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [programme_name, plantation_type, species, location_text, Number(village_id), Number(latitude), Number(longitude), Number(planted_count), Number(surviving_count), Number(damaged_count), watering_schedule, caretaker, status]
    );
    // Also mirror to GIS locations
    await db.query(
      `INSERT INTO gis_locations (name, layer_type, village_id, latitude, longitude, status, description, responsible_dept, updated_by)
       VALUES (?, 'Tree Plantation', ?, ?, ?, ?, ?, 'Green Village Team', ?)`,
      [`${programme_name} (${planted_count} Trees)`, Number(village_id), Number(latitude), Number(longitude), status, `Species: ${species} | Surviving: ${surviving_count}`, req.user?.full_name || 'Staff']
    );
    await logAudit(req, { action: 'REGISTER_PLANTATION', module: 'GreenVillage', resourceId: result.insertId, details: `${programme_name} (${planted_count} trees)` });
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

exports.createEnvInitiative = async (req, res, next) => {
  try {
    const { category, title, village_id = 1, location_text, progress_pct = 50, status = 'In Progress', details } = req.body;
    const result = await db.query(
      `INSERT INTO environment_initiatives (category, title, village_id, location_text, progress_pct, status, details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category, title, Number(village_id), location_text, Number(progress_pct), status, details]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

// --- Sanitation ---
exports.listSanitation = async (req, res, next) => {
  try {
    const data = await fetchTable('sanitation_schedules', req);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createSanitation = async (req, res, next) => {
  try {
    const { task_type, ward_area, village_id = 1, schedule_time, assigned_worker, worker_attendance = 'Present', vehicle_no = 'N/A', wet_waste_kg = 0, dry_waste_kg = 0, status = 'Scheduled', cleanliness_score = 90 } = req.body;
    const result = await db.query(
      `INSERT INTO sanitation_schedules (task_type, ward_area, village_id, schedule_time, assigned_worker, worker_attendance, vehicle_no, wet_waste_kg, dry_waste_kg, status, cleanliness_score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [task_type, ward_area, Number(village_id), schedule_time, assigned_worker, worker_attendance, vehicle_no, Number(wet_waste_kg), Number(dry_waste_kg), status, Number(cleanliness_score)]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

// --- Welfare Schemes ---
exports.listSchemes = async (req, res, next) => {
  try {
    let sql = 'SELECT * FROM welfare_schemes WHERE 1=1';
    const params = [];
    if (req.query.category) {
      sql += ' AND category = ?';
      params.push(req.query.category);
    }
    sql += ' ORDER BY id ASC';
    const data = await db.query(sql, params);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createScheme = async (req, res, next) => {
  try {
    const { name, category, description, eligibility, required_documents, application_procedure, benefit_amount, active_beneficiaries = 0, official_portal_url = 'https://vswsonline.ap.gov.in/' } = req.body;
    const code = `SCH-${Math.floor(100 + Math.random() * 900)}`;
    const result = await db.query(
      `INSERT INTO welfare_schemes (scheme_code, name, category, description, eligibility, required_documents, application_procedure, benefit_amount, active_beneficiaries, official_portal_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [code, name, category, description, eligibility, required_documents, application_procedure, benefit_amount, Number(active_beneficiaries), official_portal_url]
    );
    await logAudit(req, { action: 'CREATE_SCHEME', module: 'Welfare', resourceId: code, details: name });
    res.status(201).json({ success: true, id: result.insertId, scheme_code: code });
  } catch (err) { next(err); }
};

// --- Housing & Employment ---
exports.listHousingEmployment = async (req, res, next) => {
  try {
    const data = await fetchTable('housing_employment', req);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createHousingEmployment = async (req, res, next) => {
  try {
    const { record_type, beneficiary_name, village_id = 1, project_or_work, progress_pct = 10, days_worked = 0, daily_wage = 300, payment_status = 'Processing', status = 'Active' } = req.body;
    const refNo = `HE-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await db.query(
      `INSERT INTO housing_employment (record_type, reference_no, beneficiary_name, village_id, project_or_work, progress_pct, days_worked, daily_wage, payment_status, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [record_type, refNo, beneficiary_name, Number(village_id), project_or_work, Number(progress_pct), Number(days_worked), Number(daily_wage), payment_status, status]
    );
    res.status(201).json({ success: true, id: result.insertId, reference_no: refNo });
  } catch (err) { next(err); }
};

// --- Women & Child ---
exports.listWomenChild = async (req, res, next) => {
  try {
    const data = await fetchTable('women_child_records', req);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createWomenChild = async (req, res, next) => {
  try {
    const { record_type, center_or_group, beneficiary_name, village_id = 1, details, next_due_date, status = 'Active' } = req.body;
    const result = await db.query(
      `INSERT INTO women_child_records (record_type, center_or_group, beneficiary_name, village_id, details, next_due_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [record_type, center_or_group, beneficiary_name, Number(village_id), details, next_due_date || null, status]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

// --- Education ---
exports.listEducation = async (req, res, next) => {
  try {
    const data = await fetchTable('education_records', req);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createEducation = async (req, res, next) => {
  try {
    const { record_type, institution_name, title_or_student, village_id = 1, details, attendance_pct = 92, status = 'Active' } = req.body;
    const result = await db.query(
      `INSERT INTO education_records (record_type, institution_name, title_or_student, village_id, details, attendance_pct, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [record_type, institution_name, title_or_student, Number(village_id), details, Number(attendance_pct), status]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

// --- Panchayat Administration ---
exports.listPanchayat = async (req, res, next) => {
  try {
    const data = await fetchTable('panchayat_records', req);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createPanchayat = async (req, res, next) => {
  try {
    const { record_type, title, village_id = 1, amount = 0, event_date, status = 'Published', details } = req.body;
    const refNo = `PN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const result = await db.query(
      `INSERT INTO panchayat_records (record_type, reference_no, title, village_id, amount, event_date, status, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [record_type, refNo, title, Number(village_id), Number(amount), event_date || null, status, details]
    );
    await logAudit(req, { action: 'CREATE_PANCHAYAT_RECORD', module: 'Panchayat', resourceId: refNo, details: title });
    res.status(201).json({ success: true, id: result.insertId, reference_no: refNo });
  } catch (err) { next(err); }
};

// --- Employees ---
exports.listEmployees = async (req, res, next) => {
  try {
    const data = await fetchTable('employees', req, 'id ASC');
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createEmployee = async (req, res, next) => {
  try {
    const { full_name, role_title, department, village_id = 1, phone, email, duty_schedule = '09:30 AM - 05:30 PM', attendance_today = 'Present', assigned_tasks = 10, completed_tasks = 0 } = req.body;
    const code = `EMP-GS-${Math.floor(100 + Math.random() * 900)}`;
    const result = await db.query(
      `INSERT INTO employees (emp_code, full_name, role_title, department, village_id, phone, email, duty_schedule, attendance_today, assigned_tasks, completed_tasks, performance_score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 90)`,
      [code, full_name, role_title, department, Number(village_id), phone, email, duty_schedule, attendance_today, Number(assigned_tasks), Number(completed_tasks)]
    );
    await logAudit(req, { action: 'CREATE_EMPLOYEE', module: 'Employees', resourceId: code, details: `${full_name} (${role_title})` });
    res.status(201).json({ success: true, id: result.insertId, emp_code: code });
  } catch (err) { next(err); }
};

exports.updateEmployee = async (req, res, next) => {
  try {
    const emp = await db.queryOne('SELECT * FROM employees WHERE id = ?', [req.params.id]);
    if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });
    const { attendance_today, leave_status, completed_tasks, assigned_tasks, performance_score } = req.body;
    await db.query(
      `UPDATE employees SET attendance_today = ?, leave_status = ?, completed_tasks = ?, assigned_tasks = ?, performance_score = ? WHERE id = ?`,
      [
        attendance_today ?? emp.attendance_today,
        leave_status ?? emp.leave_status,
        completed_tasks ?? emp.completed_tasks,
        assigned_tasks ?? emp.assigned_tasks,
        performance_score ?? emp.performance_score,
        req.params.id
      ]
    );
    res.json({ success: true, message: 'Employee record updated.' });
  } catch (err) { next(err); }
};

// --- GIS Locations ---
exports.listGisLocations = async (req, res, next) => {
  try {
    const data = await fetchTable('gis_locations', req, 'id DESC', ['layer_type']);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createGisLocation = async (req, res, next) => {
  try {
    const { name, layer_type, village_id = 1, latitude, longitude, status = 'Operational', description = '', responsible_dept = 'Grama Sachivalayam' } = req.body;
    if (!name || !layer_type || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ success: false, message: 'Name, layer type, latitude, and longitude are required.' });
    }
    const result = await db.query(
      `INSERT INTO gis_locations (name, layer_type, village_id, latitude, longitude, status, description, responsible_dept, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, layer_type, Number(village_id), Number(latitude), Number(longitude), status, description, responsible_dept, req.user?.full_name || 'Staff']
    );
    await logAudit(req, { action: 'ADD_GIS_LOCATION', module: 'GIS', resourceId: result.insertId, details: `${name} (${layer_type})` });
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

// --- Notifications ---
exports.listNotifications = async (req, res, next) => {
  try {
    const data = await fetchTable('notifications', req);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createNotification = async (req, res, next) => {
  try {
    const { title, message, category = 'Scheme Announcement', channel = 'All Channels', target_audience = 'All Citizens', village_id = 1 } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required.' });
    }
    const dispatched = await dispatchNotification({
      title,
      message,
      category,
      channel,
      target_audience,
      village_id: Number(village_id),
      sent_by: req.user?.full_name || 'Administrator'
    });
    await logAudit(req, { action: 'DISPATCH_NOTIFICATION', module: 'Notifications', resourceId: dispatched.id, details: `${channel}: ${title}` });
    res.status(201).json({ success: true, data: dispatched });
  } catch (err) { next(err); }
};

// --- Village Leadership, Elected Representatives, Police & Revenue Officials ---
exports.listLeadership = async (req, res, next) => {
  try {
    const { village_id, category, designation, search } = req.query;
    let sql = 'SELECT * FROM village_leadership WHERE 1=1';
    const params = [];

    if (village_id) {
      // Include village-specific leaders PLUS mandal/district-level leaders (MLA, MLC, Collector, DSP, CI, SI, ZPTC, MRO, MPDO)
      sql += " AND (village_id = ? OR village_name = 'All Villages' OR designation IN ('MLA','MLC','ZPTC','District Collector','SP (District Police)','DSP','CI','SI','Tahsildar (MRO)','MPDO'))";
      params.push(Number(village_id));
    }
    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (designation && designation !== 'All') {
      sql += ' AND designation = ?';
      params.push(designation);
    }
    if (search) {
      sql += ' AND (full_name LIKE ? OR designation LIKE ? OR party_won LIKE ? OR constituency_or_ward LIKE ? OR village_name LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q, q, q);
    }

    sql += ' ORDER BY id ASC';
    const data = await db.query(sql, params);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createLeadership = async (req, res, next) => {
  try {
    const {
      village_id = 1,
      state = 'Andhra Pradesh',
      district = 'Nandyal',
      mandal = 'Uyyalawada Mandal',
      village_name = 'Uyyalawada',
      category = 'Panchayat & Ward',
      designation,
      full_name,
      party_won = 'Govt Official',
      constituency_or_ward = '',
      phone = '',
      office_address = '',
      term_period = '2024 - 2029',
      status = 'Active'
    } = req.body;

    if (!designation || !full_name) {
      return res.status(400).json({ success: false, message: 'Designation and full name are required.' });
    }

    const result = await db.query(
      `INSERT INTO village_leadership (village_id, state, district, mandal, village_name, category, designation, full_name, party_won, constituency_or_ward, phone, office_address, term_period, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [Number(village_id) || 1, state, district, mandal, village_name, category, designation, full_name, party_won, constituency_or_ward, phone, office_address, term_period, status]
    );
    await logAudit(req, { action: 'ADD_LEADERSHIP', module: 'Leadership', resourceId: result.insertId, details: `${designation}: ${full_name} (${party_won})` });
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { next(err); }
};

exports.updateLeadership = async (req, res, next) => {
  try {
    const existing = await db.queryOne('SELECT * FROM village_leadership WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Record not found.' });

    const {
      village_id, state, district, mandal, village_name, category, designation,
      full_name, party_won, constituency_or_ward, phone, office_address, term_period, status
    } = req.body;

    await db.query(
      `UPDATE village_leadership
       SET village_id = ?, state = ?, district = ?, mandal = ?, village_name = ?, category = ?, designation = ?, full_name = ?, party_won = ?, constituency_or_ward = ?, phone = ?, office_address = ?, term_period = ?, status = ?
       WHERE id = ?`,
      [
        village_id !== undefined ? Number(village_id) : existing.village_id,
        state ?? existing.state,
        district ?? existing.district,
        mandal ?? existing.mandal,
        village_name ?? existing.village_name,
        category ?? existing.category,
        designation ?? existing.designation,
        full_name ?? existing.full_name,
        party_won ?? existing.party_won,
        constituency_or_ward ?? existing.constituency_or_ward,
        phone ?? existing.phone,
        office_address ?? existing.office_address,
        term_period ?? existing.term_period,
        status ?? existing.status,
        req.params.id
      ]
    );
    await logAudit(req, { action: 'UPDATE_LEADERSHIP', module: 'Leadership', resourceId: req.params.id, details: `${designation || existing.designation}: ${full_name || existing.full_name}` });
    res.json({ success: true, message: 'Leadership record updated.' });
  } catch (err) { next(err); }
};

exports.deleteLeadership = async (req, res, next) => {
  try {
    await db.query('DELETE FROM village_leadership WHERE id = ?', [req.params.id]);
    await logAudit(req, { action: 'DELETE_LEADERSHIP', module: 'Leadership', resourceId: req.params.id, details: 'Deleted leadership entry' });
    res.json({ success: true, message: 'Record deleted.' });
  } catch (err) { next(err); }
};
