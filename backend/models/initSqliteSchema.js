const bcrypt = require('bcryptjs');

async function initializeSqliteSchema(db) {
  const sqlite = db.getRawSqlite();

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS villages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      village_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      mandal TEXT NOT NULL,
      district TEXT NOT NULL,
      state TEXT DEFAULT 'Andhra Pradesh',
      pincode TEXT,
      total_households INTEGER DEFAULT 0,
      total_population INTEGER DEFAULT 0,
      male_population INTEGER DEFAULT 0,
      female_population INTEGER DEFAULT 0,
      children_count INTEGER DEFAULT 0,
      senior_citizens_count INTEGER DEFAULT 0,
      farmers_count INTEGER DEFAULT 0,
      govt_employees_count INTEGER DEFAULT 0,
      development_progress REAL DEFAULT 0,
      cleanliness_rank INTEGER DEFAULT 1,
      latitude REAL,
      longitude REAL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Citizens',
      village_id INTEGER,
      department TEXT,
      is_verified INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      otp_code TEXT,
      otp_expires_at TEXT,
      reset_token TEXT,
      reset_expires_at TEXT,
      consent_accepted INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS citizens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      citizen_code TEXT UNIQUE NOT NULL,
      household_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      gender TEXT NOT NULL,
      date_of_birth TEXT,
      age_group TEXT DEFAULT 'Adult',
      phone TEXT,
      address TEXT,
      village_id INTEGER,
      aadhaar_last4 TEXT,
      is_farmer INTEGER DEFAULT 0,
      is_govt_employee INTEGER DEFAULT 0,
      welfare_beneficiary INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS service_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      application_no TEXT UNIQUE NOT NULL,
      module TEXT NOT NULL,
      service_type TEXT NOT NULL,
      applicant_name TEXT NOT NULL,
      applicant_phone TEXT NOT NULL,
      user_id INTEGER,
      village_id INTEGER,
      status TEXT DEFAULT 'Submitted',
      details_json TEXT,
      pending_documents TEXT,
      attachment_path TEXT,
      qr_verification_code TEXT UNIQUE NOT NULL,
      official_portal_url TEXT,
      assigned_officer TEXT,
      remarks TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aadhaar_centres (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      centre_name TEXT NOT NULL,
      centre_code TEXT UNIQUE NOT NULL,
      village_id INTEGER,
      address TEXT NOT NULL,
      operator_name TEXT,
      working_hours TEXT,
      services_offered TEXT,
      contact_phone TEXT,
      status TEXT DEFAULT 'Operational'
    );

    CREATE TABLE IF NOT EXISTS fair_price_shops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shop_code TEXT UNIQUE NOT NULL,
      shop_name TEXT NOT NULL,
      dealer_name TEXT NOT NULL,
      village_id INTEGER,
      phone TEXT,
      total_cards INTEGER DEFAULT 0,
      rice_stock_kg REAL DEFAULT 0,
      sugar_stock_kg REAL DEFAULT 0,
      dal_stock_kg REAL DEFAULT 0,
      wheat_stock_kg REAL DEFAULT 0,
      distribution_month TEXT,
      distributed_beneficiaries INTEGER DEFAULT 0,
      status TEXT DEFAULT 'Open'
    );

    CREATE TABLE IF NOT EXISTS farmers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_code TEXT UNIQUE NOT NULL,
      user_id INTEGER,
      village_id INTEGER,
      full_name TEXT NOT NULL,
      phone TEXT,
      land_acres REAL DEFAULT 0,
      survey_numbers TEXT,
      primary_crop TEXT,
      secondary_crop TEXT,
      irrigation_facility TEXT,
      passbook_no TEXT,
      soil_health_card TEXT,
      rythu_bharosa_status TEXT DEFAULT 'Active Beneficiary',
      last_payment_amount REAL DEFAULT 0,
      last_payment_date TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS crop_insurance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      policy_no TEXT UNIQUE NOT NULL,
      farmer_id INTEGER,
      farmer_name TEXT NOT NULL,
      village_id INTEGER,
      crop_name TEXT NOT NULL,
      survey_no TEXT,
      insured_acres REAL,
      sum_insured REAL,
      damage_reported INTEGER DEFAULT 0,
      disaster_type TEXT,
      claim_status TEXT DEFAULT 'Active Policy',
      compensation_amount REAL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS agri_services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      rate_or_subsidy TEXT,
      stock_or_availability TEXT,
      village_id INTEGER,
      status TEXT DEFAULT 'Available',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS land_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      survey_no TEXT NOT NULL,
      village_id INTEGER,
      pattadar_name TEXT NOT NULL,
      passbook_no TEXT UNIQUE,
      extent_acres REAL,
      land_classification TEXT,
      mutation_status TEXT DEFAULT 'Updated',
      property_tax_annual REAL DEFAULT 0,
      tax_paid_status TEXT DEFAULT 'Paid',
      dispute_notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS health_facilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      facility_type TEXT NOT NULL,
      village_id INTEGER,
      doctor_name TEXT,
      doctor_available INTEGER DEFAULT 1,
      anm_name TEXT,
      asha_worker TEXT,
      beds_count INTEGER DEFAULT 0,
      contact_phone TEXT,
      latitude REAL,
      longitude REAL,
      services TEXT
    );

    CREATE TABLE IF NOT EXISTS health_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      beneficiary_or_title TEXT NOT NULL,
      village_id INTEGER,
      details TEXT,
      scheduled_date TEXT,
      assigned_staff TEXT,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS emergency_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_no TEXT UNIQUE NOT NULL,
      service_type TEXT NOT NULL,
      caller_name TEXT NOT NULL,
      caller_phone TEXT NOT NULL,
      village_id INTEGER,
      location_text TEXT NOT NULL,
      emergency_type TEXT NOT NULL,
      nearest_hospital TEXT,
      response_status TEXT DEFAULT 'Logged - Call 108/104 Confirmed',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS infrastructure_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asset_code TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      sub_type TEXT NOT NULL,
      name TEXT NOT NULL,
      village_id INTEGER,
      location_text TEXT,
      latitude REAL,
      longitude REAL,
      condition_status TEXT DEFAULT 'Good',
      availability TEXT DEFAULT 'Operational',
      maintenance_history TEXT,
      responsible_dept TEXT,
      development_status TEXT DEFAULT 'Completed',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS green_village_trees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      programme_name TEXT NOT NULL,
      plantation_type TEXT NOT NULL,
      species TEXT NOT NULL,
      location_text TEXT,
      village_id INTEGER,
      latitude REAL,
      longitude REAL,
      planted_count INTEGER DEFAULT 0,
      surviving_count INTEGER DEFAULT 0,
      damaged_count INTEGER DEFAULT 0,
      watering_schedule TEXT,
      caretaker TEXT,
      status TEXT DEFAULT 'Healthy',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS environment_initiatives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      village_id INTEGER,
      location_text TEXT,
      progress_pct INTEGER DEFAULT 0,
      status TEXT DEFAULT 'In Progress',
      details TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sanitation_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_type TEXT NOT NULL,
      ward_area TEXT NOT NULL,
      village_id INTEGER,
      schedule_time TEXT,
      assigned_worker TEXT,
      worker_attendance TEXT DEFAULT 'Present',
      vehicle_no TEXT,
      wet_waste_kg REAL DEFAULT 0,
      dry_waste_kg REAL DEFAULT 0,
      status TEXT DEFAULT 'Scheduled',
      cleanliness_score INTEGER DEFAULT 85,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS welfare_schemes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scheme_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      eligibility TEXT NOT NULL,
      required_documents TEXT NOT NULL,
      application_procedure TEXT NOT NULL,
      benefit_amount TEXT,
      active_beneficiaries INTEGER DEFAULT 0,
      official_portal_url TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS housing_employment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_type TEXT NOT NULL,
      reference_no TEXT UNIQUE NOT NULL,
      beneficiary_name TEXT NOT NULL,
      village_id INTEGER,
      project_or_work TEXT NOT NULL,
      progress_pct INTEGER DEFAULT 0,
      days_worked INTEGER DEFAULT 0,
      daily_wage REAL DEFAULT 300,
      payment_status TEXT DEFAULT 'Processing',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS women_child_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_type TEXT NOT NULL,
      center_or_group TEXT NOT NULL,
      beneficiary_name TEXT,
      village_id INTEGER,
      details TEXT,
      next_due_date TEXT,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS education_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_type TEXT NOT NULL,
      institution_name TEXT NOT NULL,
      title_or_student TEXT,
      village_id INTEGER,
      details TEXT,
      attendance_pct REAL DEFAULT 92,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS panchayat_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_type TEXT NOT NULL,
      reference_no TEXT,
      title TEXT NOT NULL,
      village_id INTEGER,
      amount REAL DEFAULT 0,
      event_date TEXT,
      status TEXT DEFAULT 'Published',
      details TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      citizen_name TEXT NOT NULL,
      citizen_phone TEXT NOT NULL,
      user_id INTEGER,
      village_id INTEGER,
      location_text TEXT,
      latitude REAL,
      longitude REAL,
      attachment_path TEXT,
      department TEXT,
      assigned_officer TEXT,
      priority TEXT DEFAULT 'Medium',
      status TEXT DEFAULT 'Registered',
      escalation_level INTEGER DEFAULT 0,
      resolution_notes TEXT,
      citizen_feedback TEXT,
      feedback_rating INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      emp_code TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      department TEXT NOT NULL,
      village_id INTEGER,
      phone TEXT,
      email TEXT,
      duty_schedule TEXT DEFAULT '09:30 AM - 05:30 PM',
      attendance_today TEXT DEFAULT 'Present',
      leave_status TEXT DEFAULT 'None',
      assigned_tasks INTEGER DEFAULT 10,
      completed_tasks INTEGER DEFAULT 8,
      performance_score INTEGER DEFAULT 88,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gis_locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      layer_type TEXT NOT NULL,
      village_id INTEGER,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      status TEXT DEFAULT 'Operational',
      description TEXT,
      responsible_dept TEXT,
      updated_by TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      category TEXT NOT NULL,
      channel TEXT DEFAULT 'All Channels',
      target_audience TEXT DEFAULT 'All Citizens',
      village_id INTEGER,
      delivery_status TEXT DEFAULT 'Dispatched',
      sent_by TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_name TEXT,
      user_role TEXT,
      action TEXT NOT NULL,
      module TEXT NOT NULL,
      resource_id TEXT,
      ip_address TEXT,
      details TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS consent_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      purpose TEXT NOT NULL,
      consented INTEGER DEFAULT 1,
      consented_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS village_leadership (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      village_id INTEGER,
      state TEXT DEFAULT 'Andhra Pradesh',
      district TEXT DEFAULT 'Nandyal',
      mandal TEXT DEFAULT 'Uyyalawada Mandal',
      village_name TEXT DEFAULT 'Uyyalawada',
      category TEXT NOT NULL,
      designation TEXT NOT NULL,
      full_name TEXT NOT NULL,
      party_won TEXT DEFAULT 'Govt Official',
      constituency_or_ward TEXT,
      phone TEXT,
      office_address TEXT,
      term_period TEXT DEFAULT '2024 - 2029',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  const existing = await db.queryOne('SELECT COUNT(*) as cnt FROM villages');
  if (existing && existing.cnt > 0) {
    // Keep official portal URLs up-to-date on existing local databases
    await migrateOfficialPortalUrls(db);
    await ensureLeadershipSeeded(db);
    return;
  }

  await seedAllData(db);
  await ensureLeadershipSeeded(db);
}

async function ensureLeadershipSeeded(db) {
  const verifiedCheck = await db.queryOne(
    "SELECT COUNT(*) as cnt FROM village_leadership WHERE full_name = 'Smt. Rajakumari Ganiya, IAS'"
  );
  if (verifiedCheck && verifiedCheck.cnt > 0) return;

  // Replace any unverified placeholder personal names with verified officials + clean editable slots
  await db.query('DELETE FROM village_leadership');

  const leaders = [
    // Verified Public Officials & Elected Representatives (Nandyal District & Allagadda Constituency)
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'Elected Representative', 'MLA', 'Smt. Bhuma Akhila Priya', 'TDP', 'Allagadda Assembly Constituency', 'Official MLA Office', 'Allagadda, Nandyal District', '2024 - 2029', 'Verified'],
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'Elected Representative', 'MLC', 'Dr. A. Madhusudhan', 'YSRCP', 'Kurnool-Nandyal Local Authorities MLC', 'Official MLC Office', 'Nandyal District HQ', '2023 - 2029', 'Verified'],
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'District & Revenue Admin', 'District Collector', 'Smt. Rajakumari Ganiya, IAS', 'Govt Official', 'Nandyal District Collectorate', 'nandyal.ap.gov.in', 'Collectorate Complex, Nandyal', 'Current Posting', 'Verified'],
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'Police Department', 'SP (District Police)', 'Sri Adhiraj Singh Rana, IPS', 'Govt Official', 'Nandyal District Police HQ', '100 / 112', 'District Police Office, Nandyal', 'Current Posting', 'Verified'],
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'Police Department', 'DSP', 'Sri K. Pramod', 'Govt Official', 'Allagadda Sub-Division (SDPO)', '100 / 112', 'SDPO Office, Allagadda, Nandyal Dist.', 'Current Posting', 'Verified'],

    // Mandal-Level Posts (Editable via Admin/Staff Desk once verified locally)
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'Elected Representative', 'ZPTC', 'Uyyalawada ZPTC (Click Edit to Enter Name)', 'Update Party', 'Uyyalawada Mandal ZPTC', 'Update Phone', 'Mandal Parishad Complex, Uyyalawada', '2021 - 2026', 'Pending Local Entry'],
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'District & Revenue Admin', 'Tahsildar (MRO)', 'Mandal Tahsildar, Uyyalawada (Click Edit)', 'Govt Official', 'Uyyalawada Mandal Revenue Office', 'uyy.tahsildar@gmail.com', 'MRO Office, Uyyalawada', 'Current Posting', 'Pending Local Entry'],
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'District & Revenue Admin', 'MPDO', 'MPDO, Uyyalawada Mandal (Click Edit)', 'Govt Official', 'Uyyalawada Mandal Parishad', 'Update Phone', 'MPDO Office, Uyyalawada', 'Current Posting', 'Pending Local Entry'],
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'Police Department', 'CI', 'Circle Inspector — Koilkuntla Circle (Click Edit)', 'Govt Official', 'Koilkuntla Circle (Allagadda SDPO)', '9121101174', 'Circle Inspector Office, Koilkuntla', 'Current Posting', 'Pending Local Entry'],
    [1, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', 'All Villages', 'Police Department', 'SI', 'Sub-Inspector (SHO) — Uyyalawada PS (Click Edit)', 'Govt Official', 'Uyyalawada Police Station', '100 / 112', 'Uyyalawada Police Station, Nandyal Dist.', 'Current Posting', 'Pending Local Entry']
  ];

  // All 20 Official Revenue Villages of Uyyalawada Mandal — Clean Editable Slots (Zero Fake Names)
  const villageNames = [
    [1, 'Uyyalawada'], [2, 'Allur'], [3, 'Bodemmanur'], [4, 'Govindapalle'], [5, 'Harivaram'],
    [6, 'Injedu'], [7, 'Kakarawada'], [8, 'Kondupalle'], [9, 'Mayalur'], [10, 'Narsepalle'],
    [11, 'Padigepad'], [12, 'Pedda Emmanur'], [13, 'R. Papampalle'], [14, 'Reddivari Jambuladinne'],
    [15, 'Rupanagudi'], [16, 'S. Kothapalle'], [17, 'Sarvaipalle'], [18, 'Suddamalla'],
    [19, 'Thudumuladinne'], [20, 'Vengampalle']
  ];

  for (const [id, name] of villageNames) {
    leaders.push([id, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', name, 'Panchayat & Ward', 'Sarpanch', `${name} Sarpanch (Click Edit to Enter Exact Name)`, 'Update Party', `${name} Gram Panchayat`, 'Update Phone', `Gram Panchayat Office, ${name}`, '2021 - 2026', 'Pending Local Entry']);
    leaders.push([id, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', name, 'Panchayat & Ward', 'Vice Sarpanch', `${name} Vice Sarpanch (Click Edit to Enter Exact Name)`, 'Update Party', `${name} Gram Panchayat`, 'Update Phone', `Gram Panchayat Office, ${name}`, '2021 - 2026', 'Pending Local Entry']);
    leaders.push([id, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', name, 'Elected Representative', 'MPTC', `${name} MPTC (Click Edit to Enter Exact Name)`, 'Update Party', `${name} MPTC Segment`, 'Update Phone', `Mandal Parishad Desk, ${name}`, '2021 - 2026', 'Pending Local Entry']);
    leaders.push([id, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', name, 'District & Revenue Admin', 'VRO', `${name} VRO (Click Edit to Enter Exact Name)`, 'Govt Official', `${name} Revenue Village`, 'Update Phone', `Grama Sachivalayam, ${name}`, 'Current Posting', 'Pending Local Entry']);

    const wardCount = id === 1 ? 10 : 8;
    for (let w = 1; w <= wardCount; w++) {
      leaders.push([id, 'Andhra Pradesh', 'Nandyal', 'Uyyalawada Mandal', name, 'Panchayat & Ward', 'Ward Member', `Ward ${w} Member — ${name} (Click Edit)`, 'Update Party', `Ward ${w}`, 'Update Phone', `Ward ${w}, ${name}`, '2021 - 2026', 'Pending Local Entry']);
    }
  }

  for (const row of leaders) {
    await db.query(
      `INSERT INTO village_leadership (village_id, state, district, mandal, village_name, category, designation, full_name, party_won, constituency_or_ward, phone, office_address, term_period, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      row
    );
  }
}

async function migrateOfficialPortalUrls(db) {
  const replacements = [
    ['https://epds1.ap.gov.in/', 'https://nfsa.gov.in/'],
    ['https://aepos.ap.gov.in/', 'https://nfsa.gov.in/'],
    ['https://www.ysraarogyasri.ap.gov.in/', 'https://beneficiary.nha.gov.in/'],
    ['https://drntrvaidyaseva.ap.gov.in/', 'https://beneficiary.nha.gov.in/'],
    ['https://pmkisan.gov.in/', 'https://www.myscheme.gov.in/schemes/pm-kisan'],
    ['https://pmayg.nic.in/', 'https://pmayg.dord.gov.in/'],
    ['https://nrega.nic.in/', 'https://nrega.dord.gov.in/'],
    ['https://www.nsiindia.gov.in/', 'https://www.myscheme.gov.in/'],
    ['https://vsws.ap.gov.in/', 'https://vswsonline.ap.gov.in/']
  ];
  for (const [oldUrl, newUrl] of replacements) {
    await db.query('UPDATE welfare_schemes SET official_portal_url = ? WHERE official_portal_url = ?', [newUrl, oldUrl]);
    await db.query('UPDATE service_applications SET official_portal_url = ? WHERE official_portal_url = ?', [newUrl, oldUrl]);
  }
}

async function seedAllData(db) {
  const demoHash = bcrypt.hashSync('Admin@123', 10);

  // 1. All 20 Official Revenue Villages of Uyyalawada Mandal, Nandyal District, Andhra Pradesh
  const villages = [
    ['NDL-UYW-01', 'Uyyalawada', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 1420, 5640, 2860, 2780, 940, 580, 1080, 148, 86.5, 1, 15.1078, 78.4045],
    ['NDL-UYW-02', 'Allur', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 980, 3910, 1985, 1925, 670, 410, 790, 82, 81.2, 2, 15.1265, 78.3820],
    ['NDL-UYW-03', 'Bodemmanur', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 620, 2490, 1265, 1225, 420, 260, 510, 46, 75.4, 4, 15.0842, 78.4310],
    ['NDL-UYW-04', 'Govindapalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 540, 2180, 1110, 1070, 375, 225, 465, 39, 77.8, 3, 15.1340, 78.4190],
    ['NDL-UYW-05', 'Harivaram', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 1120, 4480, 2275, 2205, 760, 465, 895, 96, 84.0, 1, 15.1412, 78.3965],
    ['NDL-UYW-06', 'Injedu', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 790, 3150, 1600, 1550, 540, 325, 640, 62, 79.5, 2, 15.0920, 78.3740],
    ['NDL-UYW-07', 'Kakarawada', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 680, 2720, 1380, 1340, 460, 285, 560, 51, 76.0, 3, 15.1185, 78.4380],
    ['NDL-UYW-08', 'Kondupalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 490, 1960, 995, 965, 330, 205, 410, 34, 73.5, 4, 15.0765, 78.3920],
    ['NDL-UYW-09', 'Mayalur', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 1050, 4210, 2140, 2070, 710, 435, 845, 88, 82.8, 2, 15.1150, 78.3590],
    ['NDL-UYW-10', 'Narsepalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 510, 2040, 1035, 1005, 345, 210, 420, 37, 74.2, 4, 15.0985, 78.4450],
    ['NDL-UYW-11', 'Padigepad', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 740, 2960, 1505, 1455, 505, 310, 610, 58, 78.4, 3, 15.1310, 78.4410],
    ['NDL-UYW-12', 'Pedda Emmanur', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 860, 3440, 1745, 1695, 585, 355, 705, 68, 80.1, 2, 15.0790, 78.4180],
    ['NDL-UYW-13', 'R. Papampalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 470, 1880, 955, 925, 320, 195, 390, 32, 72.9, 5, 15.1025, 78.3615],
    ['NDL-UYW-14', 'Reddivari Jambuladinne', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 690, 2760, 1400, 1360, 470, 290, 575, 54, 77.1, 3, 15.0880, 78.4090],
    ['NDL-UYW-15', 'Rupanagudi', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 1180, 4720, 2400, 2320, 805, 490, 940, 102, 85.2, 1, 15.1225, 78.4125],
    ['NDL-UYW-16', 'S. Kothapalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 560, 2240, 1140, 1100, 380, 230, 470, 41, 75.8, 4, 15.1380, 78.3710],
    ['NDL-UYW-17', 'Sarvaipalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 610, 2440, 1240, 1200, 415, 250, 505, 45, 76.9, 3, 15.0715, 78.3785],
    ['NDL-UYW-18', 'Suddamalla', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 920, 3680, 1870, 1810, 625, 385, 755, 74, 83.4, 2, 15.1110, 78.4260],
    ['NDL-UYW-19', 'Thudumuladinne', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 640, 2560, 1300, 1260, 435, 265, 530, 48, 76.3, 3, 15.0955, 78.3895],
    ['NDL-UYW-20', 'Vengampalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 530, 2120, 1075, 1045, 360, 220, 445, 38, 74.6, 4, 15.1290, 78.3990]
  ];
  for (const v of villages) {
    await db.query(
      `INSERT OR IGNORE INTO villages (village_code, name, mandal, district, state, pincode, total_households, total_population, male_population, female_population, children_count, senior_citizens_count, farmers_count, govt_employees_count, development_progress, cleanliness_rank, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      v
    );
  }

  // 2. Demo Users across key roles (Password: Admin@123)
  const users = [
    ['Dr. B. Narasimha Rao', 'admin@gramasachivalayam.gov.in', '9848010001', demoHash, 'Super Admin', 1, 'State Administration', 1, 1],
    ['Smt. K. Padmavathi IAS', 'district@gramasachivalayam.gov.in', '9848010002', demoHash, 'District Administrator', 1, 'District Collectorate', 1, 1],
    ['Sri N. Venkateswara Rao', 'mandal@gramasachivalayam.gov.in', '9848010008', demoHash, 'Mandal Administrator', 1, 'Mandal Parishad Office', 1, 1],
    ['Sri R. Venkata Subbaiah', 'secretary@gramasachivalayam.gov.in', '9848010003', demoHash, 'Village Secretary', 1, 'Grama Sachivalayam', 1, 1],
    ['Kum. M. Divya', 'digital@gramasachivalayam.gov.in', '9848010009', demoHash, 'Digital Assistant', 1, 'Grama Sachivalayam', 1, 1],
    ['Sri M. Srinivas', 'vro@gramasachivalayam.gov.in', '9848010004', demoHash, 'Village Revenue Officer', 1, 'Revenue Department', 1, 1],
    ['Sri Ch. Prasad', 'agri@gramasachivalayam.gov.in', '9848010010', demoHash, 'Agriculture Assistant', 1, 'Agriculture / RBK', 1, 1],
    ['Smt. P. Lakshmi Devi', 'anm@gramasachivalayam.gov.in', '9848010005', demoHash, 'ANM / Health Assistant', 1, 'Health & Family Welfare', 1, 1],
    ['Sri K. Satyanarayana', 'panchayat@gramasachivalayam.gov.in', '9848010011', demoHash, 'Panchayat Secretary', 1, 'Panchayat Raj', 1, 1],
    ['Sri S. Kiran Kumar', 'volunteer@gramasachivalayam.gov.in', '9848010012', demoHash, 'Village Volunteers', 1, 'Ward 1 Volunteer', 1, 1],
    ['Sri G. Ramesh Reddy', 'farmer@gramasachivalayam.gov.in', '9848010006', demoHash, 'Farmers', 1, 'Agriculture', 1, 1],
    ['Kum. S. Anitha', 'citizen@gramasachivalayam.gov.in', '9848010007', demoHash, 'Citizens', 1, 'General Public', 1, 1]
  ];
  for (const u of users) {
    await db.query(
      `INSERT OR IGNORE INTO users (full_name, email, phone, password_hash, role, village_id, department, is_verified, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      u
    );
  }

  // 3. Citizens (Aadhaar minimized - last 4 digits only)
  const citizens = [
    ['CIT-1001', 'HH-V1-001', 'Sri G. Ramesh Reddy', 'Male', '1978-05-14', 'Adult', '9848010006', 'D.No 1-45, Main Bazar, Uyyalawada', 1, '4821', 1, 0, 1],
    ['CIT-1002', 'HH-V1-001', 'Smt. G. Padma', 'Female', '1982-09-21', 'Adult', '9848010026', 'D.No 1-45, Main Bazar, Uyyalawada', 1, '7319', 0, 0, 1],
    ['CIT-1003', 'HH-V1-012', 'Sri K. Narasimha Murthy', 'Male', '1954-02-10', 'Senior', '9848010031', 'D.No 2-18, Temple Street, Uyyalawada', 1, '2904', 1, 0, 1],
    ['CIT-1004', 'HH-V2-005', 'Kum. S. Anitha', 'Female', '2001-11-03', 'Adult', '9848010007', 'D.No 3-11, Gandhi Nagar, Allur', 2, '6155', 0, 0, 1],
    ['CIT-1005', 'HH-V3-022', 'Master P. Karthik', 'Male', '2016-07-19', 'Child', '9848010044', 'D.No 4-09, School Road, Rupanagudi', 3, '9042', 0, 0, 1]
  ];
  for (const c of citizens) {
    await db.query(
      `INSERT OR IGNORE INTO citizens (citizen_code, household_id, full_name, gender, date_of_birth, age_group, phone, address, village_id, aadhaar_last4, is_farmer, is_govt_employee, welfare_beneficiary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }

  // 4. Service Applications (across Aadhaar, Ration, LandRevenue, Welfare, Housing, Education)
  const apps = [
    ['GSS-AAD-2026-001', 'Aadhaar', 'Address Update Assistance', 'Kum. S. Anitha', '9848010007', 12, 1, 'Forwarded to Official Portal', '{"masked_last4":"6155","appointment_slot":"2026-11-22 10:30 AM","centre":"UIDAI-AP-4410"}', 'None', 'QR-GSS-AAD-001', 'https://myaadhaar.uidai.gov.in/', 'Kum. M. Divya', 'Appointment assisted for authorized UIDAI Seva Kendra. No biometrics stored locally.'],
    ['GSS-AAD-2026-002', 'Aadhaar', 'Mobile Number Update Assistance', 'Sri K. Narasimha Murthy', '9848010031', 12, 1, 'Under Review', '{"masked_last4":"2904","centre":"UIDAI-AP-4410"}', 'Original Acknowledgement Slip', 'QR-GSS-AAD-002', 'https://myaadhaar.uidai.gov.in/', 'Kum. M. Divya', 'Scheduled for authorized UIDAI operator verification.'],
    ['GSS-RAT-2026-003', 'Ration', 'Ration Card Member Addition', 'Sri G. Ramesh Reddy', '9848010006', 11, 1, 'Approved', '{"rice_card_no":"WAP0712004512","new_member":"Baby G. Sai"}', 'None', 'QR-GSS-RAT-003', 'https://aepos.ap.gov.in/', 'Sri R. Venkata Subbaiah', 'Verified by VRO and forwarded to Civil Supplies AePDS.'],
    ['GSS-RAT-2026-004', 'Ration', 'New Rice Card Application Assistance', 'Smt. B. Sujatha', '9848022341', 12, 2, 'Pending Documents', '{"household_members":3}', 'Marriage Certificate / Income Certificate', 'QR-GSS-RAT-004', 'https://aepos.ap.gov.in/', 'Kum. M. Divya', 'Requested income certificate upload.'],
    ['GSS-REV-2026-005', 'LandRevenue', 'Income Certificate Application', 'Kum. S. Anitha', '9848010007', 12, 1, 'Approved', '{"annual_income":"145000","purpose":"Post-Matric Scholarship"}', 'None', 'QR-GSS-REV-005', 'https://ap.meeseva.gov.in/', 'Sri M. Srinivas', 'Field inquiry completed by VRO.'],
    ['GSS-REV-2026-006', 'LandRevenue', 'Pattadar Passbook Correction Assistance', 'Sri G. Ramesh Reddy', '9848010006', 11, 1, 'Under Review', '{"survey_no":"142/2A","extent":"3.45 acres"}', 'Link Document Copy', 'QR-GSS-REV-006', 'https://meebhoomi.ap.gov.in/', 'Sri M. Srinivas', 'Survey verification scheduled on Meebhoomi portal.'],
    ['GSS-REV-2026-007', 'LandRevenue', 'Caste Certificate Application', 'Sri T. Mahendra', '9848033112', 12, 3, 'Submitted', '{"community":"BC-B","purpose":"Higher Education"}', 'School Study Certificate', 'QR-GSS-REV-007', 'https://ap.meeseva.gov.in/', 'Sri M. Srinivas', 'Assigned to VRO for verification.'],
    ['GSS-WLF-2026-008', 'Welfare', 'Senior Citizen Pension Assistance', 'Sri K. Narasimha Murthy', '9848010031', 12, 1, 'Approved', '{"scheme_code":"SCH-PEN-01","age":72}', 'None', 'QR-GSS-WLF-008', 'https://sspensions.ap.gov.in/', 'Sri R. Venkata Subbaiah', 'Sanctioned under monthly pension roll.'],
    ['GSS-HSG-2026-009', 'Housing', 'PMAY-G Housing Assistance', 'Smt. V. Mahalakshmi', '9848044119', 12, 2, 'Under Review', '{"plot_area":"1.5 cents","category":"SECC Priority"}', 'Geo-tagged Site Photo', 'QR-GSS-HSG-009', 'https://pmayg.dord.gov.in/', 'Sri K. Satyanarayana', 'Gram Sabha approval recorded.'],
    ['GSS-EDU-2026-010', 'Education', 'Post-Matric Student Scholarship', 'Kum. S. Anitha', '9848010007', 12, 1, 'Rejected', '{"course":"B.Sc Agriculture","year":"3rd Year"}', 'Updated Attendance Certificate (>75%)', 'QR-GSS-EDU-010', 'https://jnanabhumi.ap.gov.in/', 'Kum. M. Divya', 'Rejected due to mismatched college bonafide; please re-apply with corrected document.']
  ];
  for (const a of apps) {
    await db.query(
      `INSERT OR IGNORE INTO service_applications (application_no, module, service_type, applicant_name, applicant_phone, user_id, village_id, status, details_json, pending_documents, qr_verification_code, official_portal_url, assigned_officer, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      a
    );
  }

  // 5. Aadhaar Centres
  const centres = [
    ['Uyyalawada Grama Sachivalayam UIDAI Seva Kendra', 'UIDAI-AP-4410', 1, 'Main Road, Grama Sachivalayam Complex, Uyyalawada', 'Sri T. Rajesh Kumar', '09:30 AM - 05:00 PM (Mon-Sat)', 'New Enrolment, Biometric Update, Address/DOB/Name Correction, Mobile & Email Link', '0863-2245101', 'Operational'],
    ['Uyyalawada Mandal HQ, Nandyal Authorized Aadhaar Seva Kendra', 'UIDAI-AP-4412', 2, 'MRO Office Compound, Uyyalawada Mandal HQ, Nandyal', 'Smt. V. Sireesha', '09:00 AM - 05:30 PM (Mon-Sat)', 'All UIDAI Enrolment, Child Bal Aadhaar, Biometric & Demographic Updates', '0863-2245108', 'Operational'],
    ['Rupanagudi Post Office UIDAI Desk', 'UIDAI-AP-4419', 3, 'Sub Post Office, Rupanagudi', 'Sri P. Suresh', '10:00 AM - 04:00 PM (Mon-Fri)', 'Mobile Link, Address Update, Child Enrolment', '0863-2245125', 'Operational']
  ];
  for (const c of centres) {
    await db.query(
      `INSERT OR IGNORE INTO aadhaar_centres (centre_name, centre_code, village_id, address, operator_name, working_hours, services_offered, contact_phone, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }

  // 6. Fair Price Shops
  const fps = [
    ['FPS-518155-A', 'Uyyalawada FPS Shop #1', 'Sri K. Narayana', 1, '9848112201', 640, 9850, 620, 580, 1200, 'November 2026', 592, 'Open'],
    ['FPS-518155-B', 'Uyyalawada FPS Shop #2 (SC Colony)', 'Smt. D. Sujatha', 1, '9848112202', 520, 7420, 480, 440, 850, 'November 2026', 488, 'Open'],
    ['FPS-518155-A', 'Allur Main FPS', 'Sri P. Venkateswarlu', 2, '9848112203', 890, 12400, 810, 790, 1450, 'November 2026', 845, 'Open'],
    ['FPS-518155-A', 'Rupanagudi Central FPS', 'Sri B. Subba Rao', 3, '9848112204', 1120, 15600, 940, 910, 1800, 'November 2026', 1070, 'Open']
  ];
  for (const f of fps) {
    await db.query(
      `INSERT OR IGNORE INTO fair_price_shops (shop_code, shop_name, dealer_name, village_id, phone, total_cards, rice_stock_kg, sugar_stock_kg, dal_stock_kg, wheat_stock_kg, distribution_month, distributed_beneficiaries, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      f
    );
  }

  // 7. Farmers
  const farmers = [
    ['FRM-2026-001', 11, 1, 'Sri G. Ramesh Reddy', '9848010006', 4.5, '142/2A, 143/1B', 'Paddy (Sona Masoori)', 'Black Gram', 'Canal + Drip Irrigation', 'PB-AP-772101', 'SHC-NDL-9012', 'Active Beneficiary', 13500, '2026-10-15'],
    ['FRM-2026-002', null, 1, 'Sri K. Venkata Rao', '9848223102', 3.2, '156/3C', 'Chilli (Teja)', 'Cotton', 'Borewell + Micro Sprinkler', 'PB-AP-772109', 'SHC-NDL-9025', 'Active Beneficiary', 13500, '2026-10-15'],
    ['FRM-2026-003', null, 2, 'Smt. M. Savitri', '9848223108', 2.1, '88/1A', 'Cotton', 'Red Gram', 'Rainfed + Farm Pond', 'PB-AP-772144', 'SHC-NDL-9040', 'Under Verification', 0, null],
    ['FRM-2026-004', null, 3, 'Sri P. Srinivasa Reddy', '9848223115', 6.8, '210/4, 211/1', 'Paddy (BPT-5204)', 'Maize', 'Canal Irrigation', 'PB-AP-772199', 'SHC-NDL-9061', 'Active Beneficiary', 13500, '2026-10-15'],
    ['FRM-2026-005', null, 4, 'Sri N. Subramanyam', '9848223120', 1.8, '45/2B', 'Turmeric', 'Vegetables', 'Drip Irrigation', 'PB-AP-772210', 'SHC-NDL-9072', 'Rejected', 0, null]
  ];
  for (const fr of farmers) {
    await db.query(
      `INSERT OR IGNORE INTO farmers (farmer_code, user_id, village_id, full_name, phone, land_acres, survey_numbers, primary_crop, secondary_crop, irrigation_facility, passbook_no, soil_health_card, rythu_bharosa_status, last_payment_amount, last_payment_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      fr
    );
  }

  // 8. Crop Insurance
  const policies = [
    ['PMFBY-2026-8801', 1, 'Sri G. Ramesh Reddy', 1, 'Paddy (Sona Masoori)', '142/2A', 4.5, 180000, 0, null, 'Active Policy', 0],
    ['PMFBY-2026-8802', 2, 'Sri K. Venkata Rao', 1, 'Chilli (Teja)', '156/3C', 3.2, 240000, 1, 'Unseasonal Heavy Rain', 'Survey In Progress', 0],
    ['PMFBY-2026-8803', 3, 'Smt. M. Savitri', 2, 'Cotton', '88/1A', 2.1, 105000, 1, 'Cyclonic Wind Damage', 'Compensated', 42500],
    ['PMFBY-2026-8804', 4, 'Sri P. Srinivasa Reddy', 3, 'Paddy (BPT-5204)', '210/4', 6.8, 272000, 0, null, 'Active Policy', 0]
  ];
  for (const p of policies) {
    await db.query(
      `INSERT OR IGNORE INTO crop_insurance (policy_no, farmer_id, farmer_name, village_id, crop_name, survey_no, insured_acres, sum_insured, damage_reported, disaster_type, claim_status, compensation_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      p
    );
  }

  // 9. Agriculture Services
  const agriServices = [
    ['Seeds', 'Certified BPT-5204 Paddy Seeds (30kg Bag)', 'High-yield blast-resistant paddy seed distributed via RBK.', '50% Subsidy (Rs. 640/bag)', '420 Bags In Stock', 1, 'Available'],
    ['Fertilizers', 'Neem-Coated Urea & DAP Fertilizer Stock', 'POS-linked fertilizer distribution at Village RBK.', 'Govt Controlled Rate (Rs. 266 Urea / Rs. 1350 DAP)', '18.5 Metric Tons', 1, 'Available'],
    ['Soil Testing', 'Free Soil Health Testing & Micronutrient Card', 'Submit soil samples at RBK lab for pH, NPK, Zinc analysis.', '100% Free for Registered Farmers', 'Testing Open Mon-Fri', 1, 'Available'],
    ['Drip Irrigation', 'APMIP Micro & Drip Irrigation Subsidy', 'Drip & sprinkler kit installation for horticulture & chilli.', '90% Subsidy for SC/ST/Small Farmers', 'Applications Open', 1, 'Open'],
    ['Machinery Rental', 'Custom Hiring Centre - Tractor & Harvester Rental', '55HP Tractor, Rotavator, and Paddy Harvester at subsidized hourly rent.', 'Rs. 650/hr Tractor | Rs. 1,900/hr Harvester', '3 Tractors Available', 1, 'Available'],
    ['Market Price', 'Nandyal Chilli & Cotton & Paddy Daily Mandi Price', 'Teja Chilli: Rs. 18,400/qtl | Paddy BPT: Rs. 2,380/qtl | Cotton: Rs. 7,450/qtl', 'Updated Daily 09:00 AM', 'Live Market Bulletin', 1, 'Active'],
    ['Weather Alert', 'IMD Coastal AP Weather Advisory', 'Light to moderate rainfall expected in next 48 hours; protect harvested paddy stacks.', 'Advisory Level: Yellow', 'Valid Nov 18-20, 2026', 1, 'Active'],
    ['Crop Loan', 'Zero-Interest Khariff/Rabi Crop Loan Assistance', 'Up to Rs. 1,00,000 interest-free loan on timely repayment via PACS/Banks.', '0% Interest up to Rs. 1 Lakh', 'Open at PACS', 1, 'Open'],
    ['Agri Electricity', '9-Hour Free Daytime Agricultural Power Supply', 'Feeder-1 & Feeder-2 daytime free 3-phase power schedule (06:00 AM - 03:00 PM).', '100% Free Subsidy', 'Normal Supply', 1, 'Operational'],
    ['Training', 'Natural Farming & Integrated Pest Management Workshop', 'Hands-on session by Agriculture Scientists at Uyyalawada RBK.', 'Free Registration + Kit', 'Nov 25, 2026 10:00 AM', 1, 'Upcoming']
  ];
  for (const ag of agriServices) {
    await db.query(
      `INSERT OR IGNORE INTO agri_services (service_category, title, description, rate_or_subsidy, stock_or_availability, village_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ag
    );
  }

  // 10. Land & Revenue Records
  const lands = [
    ['142/2A', 1, 'Sri G. Ramesh Reddy', 'PB-AP-772101', 4.5, 'Wet Irrigated', 'Updated', 1250, 'Paid', null],
    ['156/3C', 1, 'Sri K. Venkata Rao', 'PB-AP-772109', 3.2, 'Dry Commercial', 'Mutation Pending', 980, 'Pending', 'Family partition mutation under VRO review'],
    ['88/1A', 2, 'Smt. M. Savitri', 'PB-AP-772144', 2.1, 'Dry Agricultural', 'Updated', 620, 'Paid', null],
    ['210/4', 3, 'Sri P. Srinivasa Reddy', 'PB-AP-772199', 6.8, 'Wet Double Crop', 'Updated', 2100, 'Paid', null],
    ['45/2B', 4, 'Sri N. Subramanyam', 'PB-AP-772210', 1.8, 'Garden Land', 'Disputed', 540, 'Overdue', 'Boundary demarcation survey requested']
  ];
  for (const l of lands) {
    await db.query(
      `INSERT OR IGNORE INTO land_records (survey_no, village_id, pattadar_name, passbook_no, extent_acres, land_classification, mutation_status, property_tax_annual, tax_paid_status, dispute_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      l
    );
  }

  // 11. Health Facilities
  const facilities = [
    ['Uyyalawada Primary Health Centre (PHC)', 'Primary Health Centre', 1, 'Dr. A. Kavitha MBBS', 1, 'Smt. P. Lakshmi Devi', 'Smt. R. Saroja', 12, '0863-2245201', 15.1092, 78.4061, 'OPD, 24x7 Delivery, Immunization, Lab Diagnostics, NCD Clinic, Free Medicines'],
    ['Allur YSR Village Health Clinic (Sub-Centre)', 'Health Sub-Centre', 2, 'Dr. M. Praveen (Visiting)', 1, 'Smt. K. Bharathi', 'Smt. G. Nagamani', 4, '0863-2245215', 15.1265, 78.3820, 'Antenatal Checkups, Immunization, BP & Diabetes Screening, First Aid'],
    ['Nandyal Government General Hospital (GGH)', 'Government Hospital', 1, '24x7 Specialist Duty Team', 1, 'District Referral', 'Aarogya Mitra Desk', 450, '0863-2234615', 15.1020, 78.4110, 'Emergency Trauma, ICU, Cardiology, Pediatrics, Aarogyasri Cashless Surgeries'],
    ['Regional Network Multi-Specialty Hospital', 'Aarogyasri Network Hospital', 3, 'Dr. V. Rajeshwar MD', 1, 'Aarogya Mitra Helpdesk', 'Empaneled', 120, '0863-2245900', 15.1225, 78.4125, 'Aarogyasri Empaneled Cashless Surgery, Dialysis, Orthopedics, Maternity']
  ];
  for (const hf of facilities) {
    await db.query(
      `INSERT OR IGNORE INTO health_facilities (name, facility_type, village_id, doctor_name, doctor_available, anm_name, asha_worker, beds_count, contact_phone, latitude, longitude, services)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      hf
    );
  }

  // 12. Health Records
  const healthRecs = [
    ['Aarogyasri', 'Sri K. Narasimha Murthy - Cataract & Cardiac Screening', 1, 'Aarogyasri Card Verified via Aarogya Mitra; cashless pre-authorization submitted.', '2026-11-24', 'Smt. P. Lakshmi Devi', 'Verified'],
    ['Medical Camp', 'Mega Eye, Dental & NCD Free Health Camp', 1, 'Uyyalawada ZP High School ground; 215 villagers registered.', '2026-11-28', 'Dr. A. Kavitha MBBS', 'Scheduled'],
    ['Pregnancy Care', 'High-Risk Pregnancy Tracking (18 Expectant Mothers)', 1, 'Monthly iron/folic acid supplements, ultrasound referrals, and Janani Suraksha tracking.', '2026-11-20', 'Smt. P. Lakshmi Devi', 'Active'],
    ['Child Immunization', 'Mission Indradhanush Vaccination Drive (0-5 Yrs)', 2, 'BCG, Pentavalent, Polio, Measles-Rubella; 96% target coverage achieved.', '2026-11-21', 'Smt. K. Bharathi', 'In Progress'],
    ['Diabetes & BP Screening', 'Door-to-Door Senior Citizen NCD Screening', 3, '410 residents screened; 62 put on free monthly PHC hypertension/diabetes medication.', '2026-11-18', 'Smt. R. Saroja', 'Completed'],
    ['Medicine Distribution', 'Essential PHC Free Generic Medicines Batch #44', 1, 'Paracetamol, ORS, Iron-Folic, Metformin, Amlodipine, Antibiotics fully stocked.', '2026-11-17', 'PHC Pharmacist', 'In Stock']
  ];
  for (const hr of healthRecs) {
    await db.query(
      `INSERT OR IGNORE INTO health_records (category, beneficiary_or_title, village_id, details, scheduled_date, assigned_staff, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      hr
    );
  }

  // 13. Emergency Medical Requests
  const emergencies = [
    ['EMG-108-2026-01', '108 Ambulance', 'Sri R. Subbaiah', '9848010003', 1, 'Main Road Bus Stand, Uyyalawada', 'Chest Pain / Cardiac Emergency', 'Uyyalawada PHC -> Nandyal GGH', 'Resolved'],
    ['EMG-104-2026-02', '104 Health Service', 'Smt. P. Lakshmi Devi', '9848010005', 2, 'SC Colony Ward 4, Allur', 'Mobile Medical Van Monthly Visit', 'Allur Sub-Centre', 'Dispatched (Ref)']
  ];
  for (const em of emergencies) {
    await db.query(
      `INSERT OR IGNORE INTO emergency_requests (request_no, service_type, caller_name, caller_phone, village_id, location_text, emergency_type, nearest_hospital, response_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      em
    );
  }

  // 14. Infrastructure Assets
  const infra = [
    ['INF-RD-001', 'Roads & Transportation', 'CC Cement Road', 'Uyyalawada Main Bazar to PHC CC Road (2.4 km)', 1, 'Ward 1 - Ward 4 Main Corridor', 15.1085, 78.4050, 'Good', 'Operational', 'Completed under MGNREGA + 15th Finance Grant (Mar 2026)', 'Panchayat Raj Engineering', 'Completed'],
    ['INF-RD-002', 'Roads & Transportation', 'Drainage System', 'East Colony Underground Storm Drain', 1, 'East Colony, Uyyalawada', 15.1060, 78.4080, 'Needs Repair', 'Partial Blockage', 'Desilting done Aug 2026; slab repair sanctioned', 'Panchayat Raj Engineering', 'Maintenance Scheduled'],
    ['INF-DW-003', 'Drinking Water', 'Overhead Water Tank (OHSR)', 'Uyyalawada 1,00,000 Litre OHSR Tank', 1, 'Near Panchayat Office', 15.1081, 78.4032, 'Good', 'Supply 06:00-08:30 AM & 05:00-07:00 PM', 'Chlorination & water quality tested Nov 15, 2026 (Potable)', 'RWS&S Department', 'Completed'],
    ['INF-DW-004', 'Drinking Water', 'RO Water Purification Plant', 'Community Safe Drinking Water RO Plant (2000 LPH)', 2, 'Allur Centre', 15.1258, 78.3835, 'Good', 'Operational 24x7 Smart Card', 'Membrane serviced Oct 2026', 'RWS&S Department', 'Completed'],
    ['INF-EL-005', 'Electricity', 'LED Street Lights & Solar Microgrid', '185 LED Street Lights + 10kW Sachivalayam Solar Plant', 1, 'All Wards, Uyyalawada', 15.1090, 78.4055, 'Good', '96% Operational (7 bulbs pending)', 'Quarterly audit completed Oct 2026', 'APCPDCL & NREDCAP', 'In Progress'],
    ['INF-EL-006', 'Electricity', 'Distribution Transformer', '100 kVA Agricultural & Domestic Transformer #3', 3, 'Rupanagudi South', 15.1210, 78.4140, 'Fair', 'Operational', 'Oil top-up & fuse check Nov 2026', 'APCPDCL', 'Completed'],
    ['INF-PB-007', 'Public Buildings', 'Grama Sachivalayam Building', 'Uyyalawada Model Grama Sachivalayam & Digital Kendra', 1, 'Main Road, Uyyalawada', 15.1078, 78.4045, 'Good', 'Open Mon-Sat 09:30-17:30', 'Fresh painting & fiber internet upgraded Sep 2026', 'Grama Sachivalayam Dept', 'Completed'],
    ['INF-PB-008', 'Public Buildings', 'Government School & Anganwadi', 'ZP High School + Model Anganwadi Block', 1, 'School Road, Uyyalawada', 15.1102, 78.4028, 'Good', 'Operational', 'Nadu-Nedu smart classrooms & RO water installed', 'School Education Dept', 'Completed'],
    ['INF-PB-009', 'Public Buildings', 'Community Hall & Public Library', 'Dr. B.R. Ambedkar Community Hall & Digital Library', 3, 'Rupanagudi Centre', 15.1230, 78.4118, 'Under Construction', '78% Completed', 'Roofing completed; electrical wiring ongoing', 'Panchayat Raj Engineering', 'In Progress']
  ];
  for (const inf of infra) {
    await db.query(
      `INSERT OR IGNORE INTO infrastructure_assets (asset_code, category, sub_type, name, village_id, location_text, latitude, longitude, condition_status, availability, maintenance_history, responsible_dept, development_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      inf
    );
  }

  // 15. Green Village Trees
  const trees = [
    ['Vanamahotsavam 2026 Green Corridor', 'Roadside Plantation', 'Neem, Pongamia & Banyan', 'Uyyalawada to Mandal Approach Road (3 km)', 1, 15.1115, 78.4072, 1200, 1085, 115, 'Alternate Days Tanker Watering', 'MGNREGA Green Mitras', 'Healthy'],
    ['School Eco-Club Fruit Orchard', 'School Plantation', 'Mango, Guava, Jamun & Custard Apple', 'ZP High School Campus, Uyyalawada', 1, 15.1105, 78.4025, 350, 332, 18, 'Daily Drip Irrigation', 'School Eco-Club Students', 'Healthy'],
    ['Allur Miyawaki Mini-Forest', 'Forest Development', 'Native Teak, Amla, Bamboo, Tamarind', 'Panchayat Poramboke 2-Acre Plot, Allur', 2, 15.1275, 78.3845, 2500, 2290, 210, 'Solar Pump Micro-Sprinkler', 'Forest & Panchayat Team', 'Healthy'],
    ['Rupanagudi Community Park', 'Park Development', 'Ashoka, Gulmohar, Flowering Shrubs', 'Tank Bund Park, Rupanagudi', 3, 15.1205, 78.4105, 600, 510, 90, 'Twice Weekly', 'Village Volunteers', 'Needs Watering']
  ];
  for (const t of trees) {
    await db.query(
      `INSERT OR IGNORE INTO green_village_trees (programme_name, plantation_type, species, location_text, village_id, latitude, longitude, planted_count, surviving_count, damaged_count, watering_schedule, caretaker, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      t
    );
  }

  // 16. Environment Initiatives
  const envInits = [
    ['Rainwater Harvesting', 'Roof-Top Rainwater Recharge Pits (120 Households + Govt Buildings)', 1, 'All Wards, Uyyalawada', 88, 'In Progress', '106 pits completed; groundwater table rose by 1.4 meters post-monsoon.'],
    ['Pond Restoration', 'Uyyalawada Cheruvu Desilting & Bund Strengthening', 1, 'North Cheruvu Tank', 100, 'Completed', '14,000 cubic meters silt removed and applied by farmers to agricultural fields.'],
    ['Plastic-Free Campaign', 'Single-Use Plastic Ban & Cloth Bag Distribution Drive', 3, 'Village Market & Kirana Shops', 92, 'In Progress', 'SHG women stitched 1,500 reusable cotton bags distributed across households.'],
    ['Waste Segregation', 'Solid Waste Wealth Centre (SWPC) Vermicompost Unit', 2, 'Allur Outskirts', 80, 'In Progress', 'Converting 420 kg daily wet waste into organic manure sold to farmers.']
  ];
  for (const ei of envInits) {
    await db.query(
      `INSERT OR IGNORE INTO environment_initiatives (category, title, village_id, location_text, progress_pct, status, details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ei
    );
  }

  // 17. Sanitation Schedules
  const sanitation = [
    ['Door-to-Door Waste', 'Ward 1 & Ward 2 (Main Bazar)', 1, 'Daily 06:30 AM - 09:30 AM', 'Sri M. Chinna Rao', 'Present', 'AP-07-CL-101', 185.5, 92.0, 'Completed', 94],
    ['Drainage Cleaning', 'Ward 3 & SC Colony Side Drains', 1, 'Daily 07:00 AM - 10:30 AM', 'Smt. K. Nagamma', 'Present', 'AP-07-CL-102', 64.0, 41.5, 'In Progress', 86],
    ['Mosquito Fogging', 'All Wards & Pond Surroundings', 2, 'Tue & Fri 05:30 PM - 07:30 PM', 'Sri D. Raju', 'Present', 'FOG-UNIT-02', 0, 0, 'Scheduled', 89],
    ['Public Toilet Maintenance', 'Bus Stand & Market Complex Toilets', 3, 'Twice Daily (07:00 AM & 04:00 PM)', 'Smt. B. Lakshmi', 'Present', 'N/A', 0, 0, 'Completed', 91],
    ['Swachh Bharat', 'ODF+ Monthly Sanitation Audit & Ranking', 1, 'Monthly 15th Inspection', 'Panchayat Secretary', 'Present', 'N/A', 240.0, 130.0, 'Completed', 95]
  ];
  for (const s of sanitation) {
    await db.query(
      `INSERT OR IGNORE INTO sanitation_schedules (task_type, ward_area, village_id, schedule_time, assigned_worker, worker_attendance, vehicle_no, wet_waste_kg, dry_waste_kg, status, cleanliness_score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      s
    );
  }

  // 18. Welfare Schemes
  const schemes = [
    ['SCH-PEN-01', 'NTR Bharosa / Social Security Pensions (Old Age, Widow, PwD)', 'Pension', 'Monthly social security pension delivered directly to senior citizens (60+), widows, weavers, toddy tappers, and differently-abled citizens.', 'BPL household; Age >= 60 (Senior), Widow certificate, or >=40% SADAREM disability certificate.', 'Rice Card, Age/Widow/SADAREM Certificate, Bank Passbook, Masked Aadhaar Ref', 'Apply via Grama Sachivalayam Digital Assistant; verified on official SSPensions portal.', 'Rs. 4,000 - Rs. 6,000 / month', 1420, 'https://sspensions.ap.gov.in/', 1],
    ['SCH-FRM-02', 'PM-KISAN & Rythu Bharosa Farmer Investment Support', 'Farmer Welfare', 'Direct cash transfer to farmer families and licensed tenant farmers before Khariff & Rabi sowing seasons.', 'Landholding farmer with Pattadar Passbook or CCRC tenant farmer card.', 'Pattadar Passbook / 1B Adangal, NPCI-linked Bank Account, Farmer ID', 'Verify land & e-KYC with Village Agriculture Assistant at RBK.', 'Rs. 13,500 - Rs. 20,000 / year', 2840, 'https://pmkisan.gov.in/', 1],
    ['SCH-HLT-03', 'Aarogyasri & Ayushman Bharat Cashless Health Insurance', 'Health Insurance', 'Comprehensive cashless medical & surgical coverage up to Rs. 25 Lakhs per family per annum.', 'Annual family income below Rs. 5 Lakhs or valid BPL/Rice Card.', 'Rice Card / Income Certificate, Family Member Certificate', 'Check eligibility & generate health card at PHC / Grama Sachivalayam.', 'Up to Rs. 25,00,000 / year', 3960, 'https://drntrvaidyaseva.ap.gov.in/', 1],
    ['SCH-HSG-04', 'PMAY-G Rural Housing Construction Assistance', 'Housing', 'Financial grant and house-site patta support for building permanent pucca homes with electricity & water.', 'Houseless rural household listed in SECC priority roster.', 'House Site Patta, Income Certificate, Bank Passbook, Geo-tag Site Photo', 'Approved in Gram Sabha and processed on official PMAY-G AwaasSoft portal.', 'Rs. 1,80,000 - Rs. 2,50,000', 485, 'https://pmayg.dord.gov.in/', 1],
    ['SCH-EDU-05', 'Post-Matric Scholarship & Free Education Assistance', 'Education & Scholarship', '100% tuition fee reimbursement and hostel maintenance allowance for college students.', 'SC/ST/BC/EBC/Minority students with >=75% attendance & family income within norms.', 'Caste Certificate, Income Certificate, Bonafide Certificate, Bank Account', 'Submit assisted application on Jnanabhumi / National Scholarship Portal.', 'Full Tuition + Maintenance', 1120, 'https://jnanabhumi.ap.gov.in/', 1],
    ['SCH-WMN-06', 'Stree Nidhi & Women SHG Interest-Free Loan Scheme', 'SHG & Empowerment', 'Zero-interest working capital loans and skill-building grants for rural Women Self-Help Groups.', 'Active member of registered Village Organization (VO) / SERP SHG.', 'SHG Resolution Copy, Group Savings Passbook, Bank Linkage Details', 'Apply via Village Welfare Assistant & SERP Mandal Samakhya.', 'Up to Rs. 5,00,000 per SHG', 1650, 'https://www.serp.ap.gov.in/', 1],
    ['SCH-EMP-07', 'MGNREGA 100-Day Wage Employment & Skill Development', 'Employment & Skill', 'Guaranteed 100 days of unskilled manual employment plus PMKVY rural youth skill training.', 'Adult resident of rural Gram Panchayat willing to do public asset works.', 'MGNREGA Job Card, Residence Proof, Bank/Post Office Account', 'Register at Gram Panchayat Field Assistant counter.', 'Rs. 300 / day minimum wage', 2190, 'https://nrega.dord.gov.in/', 1],
    ['SCH-SOC-08', 'SC / ST / BC / Minority Youth Self-Employment Subsidy', 'SC/ST/BC/Minority Welfare', 'Subsidized credit for dairy, tailoring, agri-processing, and rural micro-enterprises.', 'Valid Community Certificate, age 21-50, unemployed rural youth.', 'Caste Certificate, Income Certificate, Unit Project Report, Bank Consent', 'Assisted registration on official OBMMS Welfare Corporation portal.', '50% - 70% Capital Subsidy', 630, 'https://apobmms.apcfss.in/', 1],
    ['SCH-FDS-09', 'National Food Security & Subsidized Rice Distribution', 'Food Security', 'Monthly subsidized fortified rice, dal, and sugar distribution to eligible BPL households.', 'Valid Rice / Antyodaya Anna Yojana (AAY) Card holder.', 'Rice Card, eKYC verification at Fair Price Shop', 'Verify ration allocation at village Fair Price Shop / AePDS.', '5 kg - 35 kg Rice / month', 4120, 'https://aepos.ap.gov.in/', 1],
    ['SCH-GRL-10', 'Sukanya Samriddhi & Girl Child Welfare Support', 'Girl Child & Women', 'High-interest savings and educational milestone incentives for girl children under 10 years.', 'Parents/guardians of girl child aged 0-10 years.', 'Birth Certificate of Girl Child, Parent ID & Address Proof', 'Assisted enrolment at Village Post Office / Bank CSP.', '8.2% Tax-Free Interest + Incentives', 780, 'https://www.myscheme.gov.in/', 1]
  ];
  for (const sc of schemes) {
    await db.query(
      `INSERT OR IGNORE INTO welfare_schemes (scheme_code, name, category, description, eligibility, required_documents, application_procedure, benefit_amount, active_beneficiaries, official_portal_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      sc
    );
  }

  // 19. Housing & Employment
  const housing = [
    ['PMAY Housing', 'PMAY-AP-2026-101', 'Smt. V. Mahalakshmi', 1, 'Pucca 2-Room House Construction - Phase 2 (Roof Level)', 75, 0, 0, 'Paid', 'Roof Stage Completed'],
    ['PMAY Housing', 'PMAY-AP-2026-102', 'Sri D. Kotayya', 2, 'Pucca House Construction - Foundation Completed', 35, 0, 0, 'Processing', 'Basement Level'],
    ['MGNREGA Job Card', 'JC-AP-07-00142', 'Sri B. Srinu & Family', 1, 'North Cheruvu Feeder Channel Desilting Work', 100, 68, 300, 'Paid', 'Active Job Card'],
    ['Work Allocation', 'MGN-WK-2026-44', 'Ward 3 Shramik Group (28 Workers)', 3, 'Internal Gravel Road & Tree Trench Excavation', 65, 42, 300, 'Processing', 'In Progress'],
    ['Labour Welfare', 'BOCW-2026-089', 'Sri P. Mastan', 1, 'Construction Worker Insurance & Tool Kit Assistance', 100, 0, 0, 'Paid', 'Approved']
  ];
  for (const h of housing) {
    await db.query(
      `INSERT OR IGNORE INTO housing_employment (record_type, reference_no, beneficiary_name, village_id, project_or_work, progress_pct, days_worked, daily_wage, payment_status, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      h
    );
  }

  // 20. Women & Child Development
  const wc = [
    ['Anganwadi Centre', 'Uyyalawada Main Anganwadi #1 (AWC-071)', '42 Children & 14 Pregnant Women', 1, 'Hot cooked nutritious meals, pre-school learning, growth monitoring active.', '2026-11-25', 'Operational'],
    ['Pregnant Woman Care', 'AWC-071 Uyyalawada', 'Smt. K. Bhavani (7th Month)', 1, 'Iron/Calcium tablets, YSR Sampoorna Poshan Take-Home Ration delivered.', '2026-11-22', 'Monitored'],
    ['Child Health & Immunization', 'AWC-074 Allur', 'Baby M. Sahasra (18 Months)', 2, 'DPT Booster & Measles 2nd dose scheduled; weight normal (10.8 kg).', '2026-11-23', 'Due Soon'],
    ['Women SHG', 'Sri Lakshmi Mahila Podupu Sangham (12 Members)', 'Smt. G. Padma (Leader)', 1, 'Total Group Savings: Rs. 2,85,000; 100% timely repayment grade A.', '2026-12-01', 'Active'],
    ['SHG Loan', 'Saraswathi DWCRA Group (10 Members)', 'Smt. R. Jyothi', 3, 'Stree Nidhi Rs. 3,00,000 dairy & tailoring unit loan sanctioned.', '2026-11-30', 'Disbursed']
  ];
  for (const w of wc) {
    await db.query(
      `INSERT OR IGNORE INTO women_child_records (record_type, center_or_group, beneficiary_name, village_id, details, next_due_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      w
    );
  }

  // 21. Education & Student Welfare
  const edu = [
    ['Government School', 'ZP High School, Uyyalawada', '485 Enrolled Students (Classes 6-10)', 1, '18 Qualified Teachers, Smart TVs in 8 classrooms, Science Lab, RO Drinking Water.', 94.2, 'Operational'],
    ['Government School', 'MPUP Primary School, Allur', '210 Enrolled Students (Classes 1-5)', 2, '7 Teachers, Foundational Literacy & Numeracy (FLN) kits active.', 91.5, 'Operational'],
    ['Mid-Day Meal', 'ZP High School, Uyyalawada', 'Daily Nutritious Hot Meal + Egg/Chikki', 1, 'Inspected Nov 17, 2026 — Quality Grade A; 462 meals served.', 95.3, 'Verified'],
    ['Student Scholarship', 'APSWREIS & Post-Matric Batch 2026', '128 Village College Students', 1, '114 verified & disbursed; 14 pending attendance confirmation.', 89.0, 'In Progress'],
    ['Digital Literacy', 'Grama Sachivalayam Youth Digital Hub', '65 Adults & Rural Youth Enrolled', 1, 'Free evening classes on UPI safety, DigiLocker, Online Services, Basics of Computers.', 88.5, 'Active']
  ];
  for (const e of edu) {
    await db.query(
      `INSERT OR IGNORE INTO education_records (record_type, institution_name, title_or_student, village_id, details, attendance_pct, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      e
    );
  }

  // 22. Panchayat & Village Administration
  const panchayat = [
    ['Gram Sabha Meeting', 'GS-2026-11', 'Monthly Village Development & PMAY Social Audit Gram Sabha', 1, 0, '2026-11-26', 'Scheduled', 'Agenda: Ward 2 drainage repair, PMAY beneficiary list verification, water tank solar pump. Attendance target: 250+ citizens.'],
    ['Panchayat Resolution', 'RES-2026-48', 'Resolution for 45 New LED Street Lights & Pond Bund Park', 1, 680000, '2026-11-05', 'Approved', 'Unanimously passed by Sarpanch and 11 Ward Members.'],
    ['Budget & Funds', 'BUD-2026-FY27', '15th Finance Commission & State Grant Annual Village Budget', 1, 4850000, '2026-04-01', 'Active', 'Utilized: Rs. 34,20,000 (70.5%) across Drinking Water, Sanitation, CC Roads & Street Lights.'],
    ['House & Water Tax', 'TAX-2026-Q3', 'Annual House Tax & Tap Connection Collection Summary', 1, 742500, '2026-11-15', '84% Collected', '1,042 of 1,240 households paid online/counter; digital receipts issued.'],
    ['Work Order', 'WO-2026-19', 'East Colony Side Drain Reconstruction (Contractor: Sri Sai Infra)', 1, 420000, '2026-11-12', 'In Progress', 'Completion deadline Dec 20, 2026; Quality Control Engineer assigned.'],
    ['Public Notice', 'NOT-2026-33', 'Mandatory Property Tax Rebate (5%) Before Dec 31, 2026', 1, 0, '2026-11-16', 'Published', 'Citizens paying annual house tax before Dec 31 receive 5% early rebate.'],
    ['Audit Report', 'AUD-2026-H1', 'Half-Yearly Social & Financial Audit Compliance Report', 1, 3420000, '2026-10-30', 'Cleared', 'Zero financial objections; 98% voucher compliance score.']
  ];
  for (const p of panchayat) {
    await db.query(
      `INSERT OR IGNORE INTO panchayat_records (record_type, reference_no, title, village_id, amount, event_date, status, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      p
    );
  }

  // 23. Public Complaints
  const complaints = [
    ['CMP-GSS-2026-001', 'Drinking Water', 'Main Pipeline Leakage near Temple Street', 'Water pipeline joint leaking since yesterday morning causing low pressure in Ward 2.', 'Sri K. Narasimha Murthy', '9848010031', 12, 1, 'Temple Street Junction, Uyyalawada', 15.1072, 78.4038, 'RWS&S Water Supply', 'Sri V. Ramesh (Lineman)', 'High', 'In Progress', 0, 'Replacement coupler ordered; plumber scheduled today 3 PM.', null, null],
    ['CMP-GSS-2026-002', 'Street Light', '4 LED Street Lights Not Working in SC Colony', 'Pole numbers 14 to 17 are dark at night making evening commute unsafe.', 'Kum. S. Anitha', '9848010007', 12, 1, 'SC Colony Crossroad, Uyyalawada', 15.1055, 78.4068, 'Electricity & Panchayat', 'Sri B. Suresh (Energy Asst)', 'Medium', 'Assigned', 0, 'Energy Assistant inspected timer switch; replacing driver unit.', null, null],
    ['CMP-GSS-2026-003', 'Road Damage', 'Potholes on Approach Road to Allur School', 'Heavy tractor movement damaged 50m stretch near school gate.', 'Sri P. Narayana', '9848055120', 12, 2, 'Near MPUP School, Allur', 15.1262, 78.3828, 'Panchayat Raj Engineering', 'Sri K. Satyanarayana', 'High', 'Escalated', 1, 'Escalated to Mandal Engineering Assistant for patch work estimate.', null, null],
    ['CMP-GSS-2026-004', 'Drainage', 'Drainage Blockage & Stagnant Water in Ward 3', 'Silt accumulated near culvert causing mosquito breeding.', 'Smt. G. Padma', '9848010026', 11, 1, 'Ward 3 Culvert, Uyyalawada', 15.1088, 78.4058, 'Sanitation & Panchayat', 'Sri M. Chinna Rao', 'Medium', 'Resolved', 0, 'Culvert desilted, bleaching powder sprayed, and fogging completed.', 'Prompt response within 24 hours!', 5],
    ['CMP-GSS-2026-005', 'Ration Distribution', 'E-POS Biometric Delay at FPS Shop #2', 'Server slowness causing long queues during morning distribution.', 'Smt. D. Lakshmi', '9848066211', 12, 1, 'FPS Shop #2, Uyyalawada', 15.1058, 78.4076, 'Civil Supplies', 'Sri R. Venkata Subbaiah', 'Low', 'Closed', 0, 'Fiber router rebooted & backup SIM activated; queues cleared.', 'Issue resolved quickly.', 4]
  ];
  for (const c of complaints) {
    await db.query(
      `INSERT OR IGNORE INTO complaints (complaint_id, category, title, description, citizen_name, citizen_phone, user_id, village_id, location_text, latitude, longitude, department, assigned_officer, priority, status, escalation_level, resolution_notes, citizen_feedback, feedback_rating)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }

  // 24. Employees
  const employees = [
    ['EMP-GS-001', 'Sri R. Venkata Subbaiah', 'Village Secretary', 'Grama Sachivalayam', 1, '9848010003', 'secretary@gramasachivalayam.gov.in', '09:30 AM - 05:30 PM', 'Present', 'None', 24, 22, 95],
    ['EMP-GS-002', 'Kum. M. Divya', 'Digital Assistant', 'Grama Sachivalayam', 1, '9848010009', 'digital@gramasachivalayam.gov.in', '09:30 AM - 05:30 PM', 'Present', 'None', 38, 36, 96],
    ['EMP-GS-003', 'Sri M. Srinivas', 'Village Revenue Officer', 'Revenue Department', 1, '9848010004', 'vro@gramasachivalayam.gov.in', '09:30 AM - 05:30 PM', 'Field Duty', 'None', 20, 17, 90],
    ['EMP-GS-004', 'Sri Ch. Prasad', 'Agriculture Assistant', 'Agriculture / RBK', 1, '9848010010', 'agri@gramasachivalayam.gov.in', '09:00 AM - 05:00 PM', 'Field Duty', 'None', 18, 16, 92],
    ['EMP-GS-005', 'Smt. P. Lakshmi Devi', 'ANM / Health Assistant', 'Health & Family Welfare', 1, '9848010005', 'anm@gramasachivalayam.gov.in', '09:00 AM - 04:30 PM', 'Present', 'None', 22, 21, 97],
    ['EMP-GS-006', 'Sri K. Satyanarayana', 'Panchayat Secretary', 'Panchayat Raj', 1, '9848010011', 'panchayat@gramasachivalayam.gov.in', '09:30 AM - 05:30 PM', 'Present', 'None', 19, 17, 91],
    ['EMP-GS-007', 'Smt. R. Saroja', 'ASHA Worker', 'Health & Family Welfare', 1, '9848010051', 'asha1@gramasachivalayam.gov.in', '08:30 AM - 02:30 PM', 'Field Duty', 'None', 30, 29, 94],
    ['EMP-GS-008', 'Sri S. Kiran Kumar', 'Village Volunteer', 'Ward 1 Volunteer', 1, '9848010012', 'volunteer@gramasachivalayam.gov.in', 'Flexible Citizen Support', 'Present', 'None', 25, 24, 93],
    ['EMP-GS-009', 'Sri M. Chinna Rao', 'Sanitation Supervisor', 'Sanitation & Swachh Bharat', 1, '9848010055', 'sanitation@gramasachivalayam.gov.in', '06:00 AM - 01:00 PM', 'Present', 'None', 15, 14, 89],
    ['EMP-GS-010', 'Sri B. Suresh', 'Energy Assistant (Lineman)', 'Electricity Department', 1, '9848010058', 'energy@gramasachivalayam.gov.in', '08:00 AM - 05:00 PM', 'Field Duty', 'None', 14, 12, 88]
  ];
  for (const emp of employees) {
    await db.query(
      `INSERT OR IGNORE INTO employees (emp_code, full_name, role_title, department, village_id, phone, email, duty_schedule, attendance_today, leave_status, assigned_tasks, completed_tasks, performance_score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      emp
    );
  }

  // 25. GIS Locations
  const gis = [
    ['Uyyalawada Grama Sachivalayam', 'Government Building', 1, 15.1078, 78.4045, 'Operational', 'Central citizen service hub & digital assistant counters', 'Grama Sachivalayam', 'Super Admin'],
    ['Uyyalawada Primary Health Centre', 'Hospital / PHC', 1, 15.1092, 78.4061, 'Operational', '24x7 PHC with 12 beds, Doctor, ANM & 108 standby', 'Health Department', 'Super Admin'],
    ['ZP High School Uyyalawada', 'School', 1, 15.1102, 78.4028, 'Operational', '485 students, smart classrooms, RO plant', 'School Education', 'Super Admin'],
    ['1,00,000L Overhead Water Tank (OHSR)', 'Water Tank', 1, 15.1081, 78.4032, 'Operational', 'Primary drinking water storage tank for Wards 1-4', 'RWS&S', 'Super Admin'],
    ['Community Borewell #4 (East Colony)', 'Borewell', 1, 15.1060, 78.4080, 'Operational', 'Solar-powered drinking water borewell', 'RWS&S', 'Super Admin'],
    ['Vanamahotsavam Roadside Plantation (1,200 Trees)', 'Tree Plantation', 1, 15.1115, 78.4072, 'Healthy (90% Survival)', 'Neem, Pongamia & Banyan corridor', 'Green Village Team', 'Super Admin'],
    ['Uyyalawada Main Anganwadi #1', 'Anganwadi Centre', 1, 15.1086, 78.4022, 'Operational', 'Nutrition & early childhood centre (42 kids)', 'WCD Department', 'Super Admin'],
    ['Uyyalawada North Cheruvu (Restored Pond)', 'Pond / Lake', 1, 15.1135, 78.4052, 'Restored', 'Desilted irrigation & groundwater recharge pond', 'Minor Irrigation', 'Super Admin'],
    ['Main Bazar CC Road Corridor', 'Road', 1, 15.1085, 78.4050, 'Good', '2.4 km newly laid cement concrete road', 'Panchayat Raj Engg', 'Super Admin'],
    ['Bus Stand Public Toilet Complex', 'Public Toilet', 1, 15.1068, 78.4048, 'Operational', 'Clean ODF+ men & women public sanitation block', 'Sanitation', 'Super Admin'],
    ['Survey 142/2A Model Paddy Block', 'Agricultural Land', 1, 15.1035, 78.4005, 'Active Khariff Crop', 'Canal & drip irrigated demonstration block', 'Agriculture / RBK', 'Super Admin'],
    ['Allur Miyawaki Forest (2,500 Trees)', 'Tree Plantation', 2, 15.1275, 78.3845, 'Healthy', '2-acre native species plantation', 'Forest & Panchayat', 'Super Admin'],
    ['Allur Sub-Centre Health Clinic', 'Hospital / PHC', 2, 15.1265, 78.3820, 'Operational', 'ANM clinic with NCD screening', 'Health Department', 'Super Admin'],
    ['Rupanagudi Community Hall', 'Public Facility', 3, 15.1230, 78.4118, 'Under Construction (78%)', 'Multi-purpose community hall & digital library', 'Panchayat Raj', 'Super Admin']
  ];
  for (const g of gis) {
    await db.query(
      `INSERT OR IGNORE INTO gis_locations (name, layer_type, village_id, latitude, longitude, status, description, responsible_dept, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      g
    );
  }

  // 26. Notifications
  const notifications = [
    ['IMD Rainfall Weather Alert for Farmers', 'Light to moderate rainfall predicted over next 48 hours in Nandyal district. Farmers are advised to cover harvested paddy and chilli stock.', 'Weather Alert', 'All Channels', 'All Farmers', 1, 'Dispatched', 'Agriculture Assistant'],
    ['November Social Security Pension Disbursed', 'Monthly Old Age, Widow, and Disability Pensions have been released through Village Volunteers and DBT.', 'Pension Update', 'SMS', 'Pension Beneficiaries', 1, 'Dispatched', 'Village Secretary'],
    ['Free Mega Eye & NCD Health Camp on Nov 28', 'Free eye checkup, BP/Diabetes screening, and medicines at ZP High School Uyyalawada from 9 AM to 3 PM.', 'Health Camp', 'WhatsApp', 'All Citizens', 1, 'Dispatched', 'ANM / Health Assistant'],
    ['Gram Sabha Meeting Notice - Nov 26', 'All villagers are invited to attend the Monthly Gram Sabha at Grama Sachivalayam at 10:30 AM.', 'Village Meeting', 'All Channels', 'All Citizens', 1, 'Dispatched', 'Panchayat Secretary'],
    ['Water Supply Maintenance Schedule', 'Evening water supply in Ward 2 will start at 5:30 PM today due to Temple Street valve replacement.', 'Water Supply', 'SMS', 'Ward 2 Households', 1, 'Dispatched', 'RWS&S Operator']
  ];
  for (const n of notifications) {
    await db.query(
      `INSERT OR IGNORE INTO notifications (title, message, category, channel, target_audience, village_id, delivery_status, sent_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      n
    );
  }

  // 27. Initial Audit Logs
  const audits = [
    [1, 'Dr. B. Narasimha Rao', 'Super Admin', 'SYSTEM_INIT', 'System', 'INIT-01', '127.0.0.1', 'Initialized Grama Samagraha Sachivalayam database and RBAC policies'],
    [4, 'Sri R. Venkata Subbaiah', 'Village Secretary', 'APPROVE_APPLICATION', 'Welfare', 'GSS-WLF-2026-008', '10.0.0.12', 'Verified eligibility for Senior Citizen Pension assistance'],
    [6, 'Sri M. Srinivas', 'Village Revenue Officer', 'APPROVE_CERTIFICATE', 'LandRevenue', 'GSS-REV-2026-005', '10.0.0.18', 'Completed field inquiry for Income Certificate']
  ];
  for (const al of audits) {
    await db.query(
      `INSERT OR IGNORE INTO audit_logs (user_id, user_name, user_role, action, module, resource_id, ip_address, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      al
    );
  }
}

module.exports = { initializeSqliteSchema, seedAllData };
