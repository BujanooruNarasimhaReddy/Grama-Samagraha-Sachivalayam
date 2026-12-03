-- ============================================================================
-- GRAMA SAMAGRAHA SACHIVALAYAM APP - MySQL 8.0 Database Schema
-- ============================================================================
CREATE DATABASE IF NOT EXISTS grama_samagra_sachivalayam
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE grama_samagra_sachivalayam;

-- 1. Villages Master
CREATE TABLE IF NOT EXISTS villages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  village_code VARCHAR(32) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  mandal VARCHAR(120) NOT NULL,
  district VARCHAR(120) NOT NULL,
  state VARCHAR(80) DEFAULT 'Andhra Pradesh',
  pincode VARCHAR(10),
  total_households INT DEFAULT 0,
  total_population INT DEFAULT 0,
  male_population INT DEFAULT 0,
  female_population INT DEFAULT 0,
  children_count INT DEFAULT 0,
  senior_citizens_count INT DEFAULT 0,
  farmers_count INT DEFAULT 0,
  govt_employees_count INT DEFAULT 0,
  development_progress DECIMAL(5,2) DEFAULT 0.00,
  cleanliness_rank INT DEFAULT 1,
  latitude DECIMAL(10,6),
  longitude DECIMAL(10,6),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Users (Role-Based Access Control across all 14 Roles)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM(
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
  ) NOT NULL DEFAULT 'Citizens',
  village_id INT,
  department VARCHAR(100),
  is_verified TINYINT(1) DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  otp_code VARCHAR(10),
  otp_expires_at DATETIME,
  reset_token VARCHAR(128),
  reset_expires_at DATETIME,
  consent_accepted TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 3. Citizens Registry (Aadhaar Data Minimization: last 4 digits only, NO biometrics)
CREATE TABLE IF NOT EXISTS citizens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  citizen_code VARCHAR(32) UNIQUE NOT NULL,
  household_id VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  date_of_birth DATE,
  age_group ENUM('Child', 'Adult', 'Senior') DEFAULT 'Adult',
  phone VARCHAR(20),
  address TEXT,
  village_id INT,
  aadhaar_last4 VARCHAR(4),
  is_farmer TINYINT(1) DEFAULT 0,
  is_govt_employee TINYINT(1) DEFAULT 0,
  welfare_beneficiary TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 4. Centralized Citizen Service Applications (Aadhaar, Ration, Revenue, Welfare, Housing, Education)
CREATE TABLE IF NOT EXISTS service_applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  application_no VARCHAR(40) UNIQUE NOT NULL,
  module ENUM('Aadhaar', 'Ration', 'LandRevenue', 'Agriculture', 'Health', 'Welfare', 'Housing', 'Education', 'Panchayat') NOT NULL,
  service_type VARCHAR(150) NOT NULL,
  applicant_name VARCHAR(120) NOT NULL,
  applicant_phone VARCHAR(20) NOT NULL,
  user_id INT,
  village_id INT,
  status ENUM('Submitted', 'Under Review', 'Pending Documents', 'Forwarded to Official Portal', 'Approved', 'Rejected') DEFAULT 'Submitted',
  details_json TEXT,
  pending_documents VARCHAR(255),
  attachment_path VARCHAR(255),
  qr_verification_code VARCHAR(100) UNIQUE NOT NULL,
  official_portal_url VARCHAR(255),
  assigned_officer VARCHAR(120),
  remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 5. Authorized Aadhaar Seva Centres
CREATE TABLE IF NOT EXISTS aadhaar_centres (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centre_name VARCHAR(150) NOT NULL,
  centre_code VARCHAR(40) UNIQUE NOT NULL,
  village_id INT,
  address TEXT NOT NULL,
  operator_name VARCHAR(120),
  working_hours VARCHAR(100) DEFAULT '09:30 AM - 05:30 PM (Mon-Sat)',
  services_offered TEXT,
  contact_phone VARCHAR(20),
  status ENUM('Operational', 'Maintenance', 'Closed') DEFAULT 'Operational',
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 6. Fair Price Shops & Ration Distribution
CREATE TABLE IF NOT EXISTS fair_price_shops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shop_code VARCHAR(32) UNIQUE NOT NULL,
  shop_name VARCHAR(150) NOT NULL,
  dealer_name VARCHAR(120) NOT NULL,
  village_id INT,
  phone VARCHAR(20),
  total_cards INT DEFAULT 0,
  rice_stock_kg DECIMAL(10,2) DEFAULT 0,
  sugar_stock_kg DECIMAL(10,2) DEFAULT 0,
  dal_stock_kg DECIMAL(10,2) DEFAULT 0,
  wheat_stock_kg DECIMAL(10,2) DEFAULT 0,
  distribution_month VARCHAR(30),
  distributed_beneficiaries INT DEFAULT 0,
  status ENUM('Open', 'Closed', 'Restocking') DEFAULT 'Open',
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 7. Farmers & Rythu Bharosa
CREATE TABLE IF NOT EXISTS farmers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_code VARCHAR(32) UNIQUE NOT NULL,
  user_id INT,
  village_id INT,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20),
  land_acres DECIMAL(8,2) DEFAULT 0,
  survey_numbers VARCHAR(150),
  primary_crop VARCHAR(100),
  secondary_crop VARCHAR(100),
  irrigation_facility VARCHAR(100),
  passbook_no VARCHAR(60),
  soil_health_card VARCHAR(60),
  rythu_bharosa_status ENUM('Eligible', 'Active Beneficiary', 'Under Verification', 'Rejected') DEFAULT 'Active Beneficiary',
  last_payment_amount DECIMAL(10,2) DEFAULT 0,
  last_payment_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 8. Crop Insurance
CREATE TABLE IF NOT EXISTS crop_insurance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  policy_no VARCHAR(50) UNIQUE NOT NULL,
  farmer_id INT,
  farmer_name VARCHAR(120) NOT NULL,
  village_id INT,
  crop_name VARCHAR(100) NOT NULL,
  survey_no VARCHAR(60),
  insured_acres DECIMAL(8,2),
  sum_insured DECIMAL(12,2),
  damage_reported TINYINT(1) DEFAULT 0,
  disaster_type VARCHAR(100),
  claim_status ENUM('Active Policy', 'Damage Reported', 'Survey In Progress', 'Claim Approved', 'Compensated', 'Rejected') DEFAULT 'Active Policy',
  compensation_amount DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE SET NULL,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 9. Additional Agriculture Services (Seeds, Fertilizers, Market Prices, Weather, Machinery, Advisory)
CREATE TABLE IF NOT EXISTS agri_services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_category ENUM('Crop Loan', 'Subsidy', 'Seeds', 'Fertilizers', 'Pesticides', 'Soil Testing', 'Drip Irrigation', 'Equipment Subsidy', 'Machinery Rental', 'Agri Electricity', 'Irrigation Water', 'Weather Alert', 'Crop Advisory', 'Market Price', 'Training', 'Notification') NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT,
  rate_or_subsidy VARCHAR(100),
  stock_or_availability VARCHAR(100),
  village_id INT,
  status VARCHAR(60) DEFAULT 'Available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 10. Land & Revenue Records
CREATE TABLE IF NOT EXISTS land_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  survey_no VARCHAR(50) NOT NULL,
  village_id INT,
  pattadar_name VARCHAR(120) NOT NULL,
  passbook_no VARCHAR(60) UNIQUE,
  extent_acres DECIMAL(8,2),
  land_classification VARCHAR(80),
  mutation_status ENUM('Updated', 'Mutation Pending', 'Under Survey', 'Disputed') DEFAULT 'Updated',
  property_tax_annual DECIMAL(10,2) DEFAULT 0,
  tax_paid_status ENUM('Paid', 'Pending', 'Overdue') DEFAULT 'Paid',
  dispute_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 11. Health Facilities (PHC, Sub-Centre, Govt Hospital, Aarogyasri Network)
CREATE TABLE IF NOT EXISTS health_facilities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  facility_type ENUM('Primary Health Centre', 'Health Sub-Centre', 'Government Hospital', 'Aarogyasri Network Hospital') NOT NULL,
  village_id INT,
  doctor_name VARCHAR(120),
  doctor_available TINYINT(1) DEFAULT 1,
  anm_name VARCHAR(120),
  asha_worker VARCHAR(120),
  beds_count INT DEFAULT 0,
  contact_phone VARCHAR(20),
  latitude DECIMAL(10,6),
  longitude DECIMAL(10,6),
  services TEXT,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 12. Health Records & Programmes (Aarogyasri, Camps, Pregnancy, Immunization, NCD, Medicines)
CREATE TABLE IF NOT EXISTS health_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category ENUM('Aarogyasri', 'Medical Camp', 'Pregnancy Care', 'Child Immunization', 'Maternal Health', 'Senior Citizen Health', 'Diabetes & BP Screening', 'Communicable Disease', 'Health Awareness', 'Medicine Distribution', 'Public Health Sanitation') NOT NULL,
  beneficiary_or_title VARCHAR(150) NOT NULL,
  village_id INT,
  details TEXT,
  scheduled_date DATE,
  assigned_staff VARCHAR(120),
  status VARCHAR(60) DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 13. Emergency Medical Requests (108 Ambulance / 104 Health)
CREATE TABLE IF NOT EXISTS emergency_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_no VARCHAR(40) UNIQUE NOT NULL,
  service_type ENUM('108 Ambulance', '104 Health Service') NOT NULL,
  caller_name VARCHAR(120) NOT NULL,
  caller_phone VARCHAR(20) NOT NULL,
  village_id INT,
  location_text VARCHAR(255) NOT NULL,
  emergency_type VARCHAR(120) NOT NULL,
  nearest_hospital VARCHAR(150),
  response_status ENUM('Logged - Call 108/104 Confirmed', 'Dispatched (Ref)', 'In Transit', 'Resolved') DEFAULT 'Logged - Call 108/104 Confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 14. Village Infrastructure Assets
CREATE TABLE IF NOT EXISTS infrastructure_assets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_code VARCHAR(40) UNIQUE NOT NULL,
  category ENUM('Roads & Transportation', 'Drinking Water', 'Electricity', 'Public Buildings') NOT NULL,
  sub_type VARCHAR(100) NOT NULL,
  name VARCHAR(160) NOT NULL,
  village_id INT,
  location_text VARCHAR(200),
  latitude DECIMAL(10,6),
  longitude DECIMAL(10,6),
  condition_status ENUM('Good', 'Fair', 'Needs Repair', 'Under Construction', 'Critical') DEFAULT 'Good',
  availability VARCHAR(80) DEFAULT 'Operational',
  maintenance_history TEXT,
  responsible_dept VARCHAR(120),
  development_status ENUM('Completed', 'In Progress', 'Planned', 'Maintenance Scheduled') DEFAULT 'Completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 15. Green Village - Tree Plantations
CREATE TABLE IF NOT EXISTS green_village_trees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  programme_name VARCHAR(150) NOT NULL,
  plantation_type ENUM('Roadside Plantation', 'School Plantation', 'Forest Development', 'Community Garden', 'Park Development', 'Tree Distribution') NOT NULL,
  species VARCHAR(120) NOT NULL,
  location_text VARCHAR(200),
  village_id INT,
  latitude DECIMAL(10,6),
  longitude DECIMAL(10,6),
  planted_count INT DEFAULT 0,
  surviving_count INT DEFAULT 0,
  damaged_count INT DEFAULT 0,
  watering_schedule VARCHAR(120),
  caretaker VARCHAR(120),
  status ENUM('Healthy', 'Needs Watering', 'Attention Required') DEFAULT 'Healthy',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 16. Environmental Initiatives
CREATE TABLE IF NOT EXISTS environment_initiatives (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category ENUM('Rainwater Harvesting', 'Groundwater Conservation', 'Pond Restoration', 'Lake Cleaning', 'Plastic-Free Campaign', 'Waste Segregation', 'Environmental Awareness') NOT NULL,
  title VARCHAR(180) NOT NULL,
  village_id INT,
  location_text VARCHAR(200),
  progress_pct INT DEFAULT 0,
  status ENUM('Completed', 'In Progress', 'Planned') DEFAULT 'In Progress',
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 17. Village Cleaning & Sanitation
CREATE TABLE IF NOT EXISTS sanitation_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task_type ENUM('Street Cleaning', 'Drainage Cleaning', 'Garbage Collection', 'Door-to-Door Waste', 'Waste Segregation', 'Public Toilet Maintenance', 'Mosquito Fogging', 'Sanitation Inspection', 'Swachh Bharat') NOT NULL,
  ward_area VARCHAR(120) NOT NULL,
  village_id INT,
  schedule_time VARCHAR(100),
  assigned_worker VARCHAR(120),
  worker_attendance ENUM('Present', 'Absent', 'On Leave') DEFAULT 'Present',
  vehicle_no VARCHAR(40),
  wet_waste_kg DECIMAL(8,2) DEFAULT 0,
  dry_waste_kg DECIMAL(8,2) DEFAULT 0,
  status ENUM('Completed', 'In Progress', 'Scheduled', 'Issue Reported') DEFAULT 'Scheduled',
  cleanliness_score INT DEFAULT 85,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 18. Government Welfare Schemes Catalog
CREATE TABLE IF NOT EXISTS welfare_schemes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  scheme_code VARCHAR(40) UNIQUE NOT NULL,
  name VARCHAR(180) NOT NULL,
  category ENUM('Pension', 'Farmer Welfare', 'Housing', 'Education & Scholarship', 'Girl Child & Women', 'SHG & Empowerment', 'Employment & Skill', 'Food Security', 'Health Insurance', 'SC/ST/BC/Minority Welfare', 'Social Welfare') NOT NULL,
  description TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  required_documents TEXT NOT NULL,
  application_procedure TEXT NOT NULL,
  benefit_amount VARCHAR(100),
  active_beneficiaries INT DEFAULT 0,
  official_portal_url VARCHAR(255) NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 19. Housing (PMAY) & Rural Employment (MGNREGA)
CREATE TABLE IF NOT EXISTS housing_employment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  record_type ENUM('PMAY Housing', 'MGNREGA Job Card', 'Work Allocation', 'Village Development Work', 'Labour Welfare') NOT NULL,
  reference_no VARCHAR(50) UNIQUE NOT NULL,
  beneficiary_name VARCHAR(120) NOT NULL,
  village_id INT,
  project_or_work VARCHAR(180) NOT NULL,
  progress_pct INT DEFAULT 0,
  days_worked INT DEFAULT 0,
  daily_wage DECIMAL(8,2) DEFAULT 300.00,
  payment_status ENUM('Paid', 'Processing', 'Pending', 'Not Applicable') DEFAULT 'Processing',
  status VARCHAR(80) DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 20. Women & Child Development
CREATE TABLE IF NOT EXISTS women_child_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  record_type ENUM('Anganwadi Centre', 'Pregnant Woman Care', 'Child Health & Immunization', 'Nutrition & THR', 'Poshan Programme', 'Women SHG', 'SHG Loan', 'Girl Child Education', 'Child Protection') NOT NULL,
  center_or_group VARCHAR(150) NOT NULL,
  beneficiary_name VARCHAR(120),
  village_id INT,
  details TEXT,
  next_due_date DATE,
  status VARCHAR(60) DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 21. Education & Student Welfare
CREATE TABLE IF NOT EXISTS education_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  record_type ENUM('Government School', 'Student Scholarship', 'Mid-Day Meal', 'School Infrastructure', 'Teacher Directory', 'Adult Education', 'Digital Literacy') NOT NULL,
  institution_name VARCHAR(160) NOT NULL,
  title_or_student VARCHAR(150),
  village_id INT,
  details TEXT,
  attendance_pct DECIMAL(5,2) DEFAULT 92.00,
  status VARCHAR(60) DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 22. Panchayat & Village Administration
CREATE TABLE IF NOT EXISTS panchayat_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  record_type ENUM('Gram Sabha Meeting', 'Panchayat Resolution', 'Budget & Funds', 'Income & Expenditure', 'House & Water Tax', 'Building Permission', 'Public Notice', 'Government Circular', 'Work Order', 'Audit Report') NOT NULL,
  reference_no VARCHAR(50),
  title VARCHAR(180) NOT NULL,
  village_id INT,
  amount DECIMAL(14,2) DEFAULT 0,
  event_date DATE,
  status VARCHAR(60) DEFAULT 'Published',
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 23. Public Complaints & Grievance Management
CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  complaint_id VARCHAR(40) UNIQUE NOT NULL,
  category ENUM('Road Damage', 'Drinking Water', 'Electricity', 'Drainage', 'Garbage & Sanitation', 'Ration Distribution', 'Pension', 'Agriculture', 'Government Scheme', 'Health Service', 'Land & Revenue', 'Street Light', 'Public Safety', 'Environment', 'Women Safety', 'Other') NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  citizen_name VARCHAR(120) NOT NULL,
  citizen_phone VARCHAR(20) NOT NULL,
  user_id INT,
  village_id INT,
  location_text VARCHAR(200),
  latitude DECIMAL(10,6),
  longitude DECIMAL(10,6),
  attachment_path VARCHAR(255),
  department VARCHAR(120),
  assigned_officer VARCHAR(120),
  priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
  status ENUM('Registered', 'Assigned', 'In Progress', 'Escalated', 'Resolved', 'Closed') DEFAULT 'Registered',
  escalation_level INT DEFAULT 0,
  resolution_notes TEXT,
  citizen_feedback TEXT,
  feedback_rating INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 24. Village Employees & Staff Management
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  emp_code VARCHAR(40) UNIQUE NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  role_title VARCHAR(100) NOT NULL,
  department VARCHAR(100) NOT NULL,
  village_id INT,
  phone VARCHAR(20),
  email VARCHAR(150),
  duty_schedule VARCHAR(120) DEFAULT '09:30 AM - 05:30 PM',
  attendance_today ENUM('Present', 'Absent', 'On Leave', 'Field Duty') DEFAULT 'Present',
  leave_status VARCHAR(80) DEFAULT 'None',
  assigned_tasks INT DEFAULT 10,
  completed_tasks INT DEFAULT 8,
  performance_score INT DEFAULT 88,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 25. Village GIS Locations
CREATE TABLE IF NOT EXISTS gis_locations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  layer_type ENUM('Village Boundary', 'Household Cluster', 'Road', 'Water Tank', 'Borewell', 'Tree Plantation', 'School', 'Hospital / PHC', 'Anganwadi Centre', 'Government Building', 'Street Light', 'Public Toilet', 'Agricultural Land', 'Pond / Lake', 'Drainage System', 'Public Facility') NOT NULL,
  village_id INT,
  latitude DECIMAL(10,6) NOT NULL,
  longitude DECIMAL(10,6) NOT NULL,
  status VARCHAR(80) DEFAULT 'Operational',
  description TEXT,
  responsible_dept VARCHAR(120),
  updated_by VARCHAR(120),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 26. Notifications & Alerts (SMS, Email, WhatsApp, In-App)
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  category ENUM('Scheme Announcement', 'Application Update', 'Pension Update', 'Farmer Payment', 'Crop Insurance', 'Weather Alert', 'Health Camp', 'Vaccination', 'Water Supply', 'Cleaning Schedule', 'Village Meeting', 'Emergency Alert') NOT NULL,
  channel ENUM('SMS', 'Email', 'WhatsApp', 'All Channels', 'In-App') DEFAULT 'All Channels',
  target_audience VARCHAR(120) DEFAULT 'All Citizens',
  village_id INT,
  delivery_status VARCHAR(60) DEFAULT 'Dispatched',
  sent_by VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);

-- 27. Security Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  user_name VARCHAR(120),
  user_role VARCHAR(80),
  action VARCHAR(120) NOT NULL,
  module VARCHAR(80) NOT NULL,
  resource_id VARCHAR(80),
  ip_address VARCHAR(60),
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 28. Citizen Consent Records
CREATE TABLE IF NOT EXISTS consent_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  purpose VARCHAR(180) NOT NULL,
  consented TINYINT(1) DEFAULT 1,
  consented_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 29. Elected Representatives, Village Leadership, Ward Members, Police & Revenue Officials
CREATE TABLE IF NOT EXISTS village_leadership (
  id INT AUTO_INCREMENT PRIMARY KEY,
  village_id INT,
  state VARCHAR(80) DEFAULT 'Andhra Pradesh',
  district VARCHAR(100) DEFAULT 'Nandyal',
  mandal VARCHAR(120) DEFAULT 'Uyyalawada Mandal',
  village_name VARCHAR(120) DEFAULT 'Uyyalawada',
  category ENUM('Elected Representative', 'Panchayat & Ward', 'District & Revenue Admin', 'Police Department') NOT NULL,
  designation VARCHAR(100) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  party_won VARCHAR(80) DEFAULT 'Govt Official',
  constituency_or_ward VARCHAR(120),
  phone VARCHAR(30),
  office_address VARCHAR(200),
  term_period VARCHAR(60) DEFAULT '2024 - 2029',
  status VARCHAR(40) DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES villages(id) ON DELETE SET NULL
);
