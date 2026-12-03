const db = require('../config/db');
const { ALL_ROLES } = require('../middleware/rbac');

const REPORT_QUERIES = {
  village_population: {
    title: 'Village Population & Household Demographics Report',
    sql: 'SELECT village_code, name, mandal, district, total_households, total_population, male_population, female_population, children_count, senior_citizens_count, farmers_count, govt_employees_count, development_progress FROM villages ORDER BY id'
  },
  household_citizens: {
    title: 'Household & Citizens Registry Report (Aadhaar Minimized)',
    sql: 'SELECT citizen_code, household_id, full_name, gender, age_group, phone, address, aadhaar_last4, is_farmer, welfare_beneficiary FROM citizens ORDER BY id DESC'
  },
  farmers_agriculture: {
    title: 'Farmer Profiles & Rythu Bharosa Statistics Report',
    sql: 'SELECT farmer_code, full_name, phone, land_acres, survey_numbers, primary_crop, irrigation_facility, rythu_bharosa_status, last_payment_amount FROM farmers ORDER BY id DESC'
  },
  crop_insurance: {
    title: 'Crop Insurance & Disaster Compensation Report',
    sql: 'SELECT policy_no, farmer_name, crop_name, survey_no, insured_acres, sum_insured, damage_reported, disaster_type, claim_status, compensation_amount FROM crop_insurance ORDER BY id DESC'
  },
  welfare_schemes: {
    title: 'Government Welfare Schemes & Pension Beneficiaries Report',
    sql: 'SELECT scheme_code, name, category, benefit_amount, active_beneficiaries, official_portal_url FROM welfare_schemes ORDER BY active_beneficiaries DESC'
  },
  aadhaar_applications: {
    title: 'Aadhaar Assistance Application Status Report',
    sql: "SELECT application_no, service_type, applicant_name, applicant_phone, status, assigned_officer, created_at FROM service_applications WHERE module = 'Aadhaar' ORDER BY id DESC"
  },
  ration_services: {
    title: 'Ration Card & Fair Price Shop Distribution Report',
    sql: 'SELECT shop_code, shop_name, dealer_name, total_cards, rice_stock_kg, sugar_stock_kg, dal_stock_kg, distribution_month, distributed_beneficiaries, status FROM fair_price_shops ORDER BY id'
  },
  land_revenue: {
    title: 'Land Records & Revenue Applications Report',
    sql: 'SELECT survey_no, pattadar_name, passbook_no, extent_acres, land_classification, mutation_status, property_tax_annual, tax_paid_status FROM land_records ORDER BY id DESC'
  },
  health_statistics: {
    title: 'Village Health Services & Aarogyasri Report',
    sql: 'SELECT category, beneficiary_or_title, details, scheduled_date, assigned_staff, status FROM health_records ORDER BY id DESC'
  },
  ambulance_requests: {
    title: '108 Ambulance & 104 Health Emergency Requests Report',
    sql: 'SELECT request_no, service_type, caller_name, caller_phone, location_text, emergency_type, nearest_hospital, response_status, created_at FROM emergency_requests ORDER BY id DESC'
  },
  infrastructure: {
    title: 'Village Infrastructure Assets & Maintenance Report',
    sql: 'SELECT asset_code, category, sub_type, name, location_text, condition_status, availability, responsible_dept, development_status FROM infrastructure_assets ORDER BY id'
  },
  tree_plantation: {
    title: 'Green Village Tree Plantation & Survival Report',
    sql: 'SELECT programme_name, plantation_type, species, location_text, planted_count, surviving_count, damaged_count, watering_schedule, status FROM green_village_trees ORDER BY id'
  },
  sanitation_cleaning: {
    title: 'Village Cleaning, Sanitation & Swachh Bharat Report',
    sql: 'SELECT task_type, ward_area, schedule_time, assigned_worker, worker_attendance, vehicle_no, wet_waste_kg, dry_waste_kg, status, cleanliness_score FROM sanitation_schedules ORDER BY id'
  },
  public_complaints: {
    title: 'Public Complaints & Grievance Resolution Report',
    sql: 'SELECT complaint_id, category, title, citizen_name, department, assigned_officer, priority, status, escalation_level, feedback_rating FROM complaints ORDER BY id DESC'
  },
  panchayat_funds: {
    title: 'Panchayat Funds, Budget, Taxes & Work Orders Report',
    sql: 'SELECT record_type, reference_no, title, amount, event_date, status FROM panchayat_records ORDER BY id DESC'
  },
  employee_attendance: {
    title: 'Village Employee Attendance & Performance Report',
    sql: 'SELECT emp_code, full_name, role_title, department, duty_schedule, attendance_today, assigned_tasks, completed_tasks, performance_score FROM employees ORDER BY id'
  },
  housing_employment: {
    title: 'PMAY Housing & MGNREGA Employment Progress Report',
    sql: 'SELECT record_type, reference_no, beneficiary_name, project_or_work, progress_pct, days_worked, daily_wage, payment_status, status FROM housing_employment ORDER BY id DESC'
  },
  all_applications: {
    title: 'Centralized Citizen Service Applications Report',
    sql: 'SELECT application_no, module, service_type, applicant_name, applicant_phone, status, pending_documents, assigned_officer, created_at FROM service_applications ORDER BY id DESC'
  },
  village_leadership: {
    title: 'Elected Representatives (Sarpanch, Vice Sarpanch, Ward Members, MLA, MLC, ZPTC, MPTC) & Officials (Collector, DSP, CI, SI, VRO) Directory',
    sql: 'SELECT designation, full_name, party_won, constituency_or_ward, village_name, mandal, district, phone, office_address, term_period FROM village_leadership ORDER BY id ASC'
  }
};

exports.listReportTypes = async (_req, res) => {
  const types = Object.entries(REPORT_QUERIES).map(([key, cfg]) => ({ key, title: cfg.title }));
  res.json({ success: true, reportTypes: types });
};

exports.getReportData = async (req, res, next) => {
  try {
    const key = req.params.reportKey || 'village_population';
    const cfg = REPORT_QUERIES[key];
    if (!cfg) {
      return res.status(404).json({ success: false, message: 'Unknown report category.' });
    }
    const rows = await db.query(cfg.sql);
    res.json({
      success: true,
      reportKey: key,
      title: cfg.title,
      generatedAt: new Date().toISOString(),
      count: rows.length,
      data: rows
    });
  } catch (err) { next(err); }
};

exports.getSecurityAuditOverview = async (_req, res, next) => {
  try {
    const auditLogs = await db.query('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100');
    const consents = await db.query(
      `SELECT c.id, c.user_id, u.full_name, u.role, c.purpose, c.consented, c.consented_at
       FROM consent_records c
       LEFT JOIN users u ON u.id = c.user_id
       ORDER BY c.id DESC LIMIT 50`
    );
    const users = await db.query('SELECT id, full_name, email, phone, role, department, is_verified, is_active, created_at FROM users ORDER BY id');

    res.json({
      success: true,
      dbMode: db.getMode(),
      roles: ALL_ROLES,
      privacyControls: {
        aadhaarBiometricsStored: false,
        fullAadhaarNumbersStored: false,
        passwordHashing: 'bcrypt (10 salt rounds)',
        tokenAuth: 'JWT (HS256) with 24h expiry',
        encryption: 'AES-256-GCM field-level crypto service ready',
        uploadValidation: 'MIME & extension whitelist, 5MB limit'
      },
      auditLogs,
      consents,
      users
    });
  } catch (err) { next(err); }
};
