-- ============================================================================
-- GRAMA SAMAGRAHA SACHIVALAYAM APP - Initial Realistic Seed Data (MySQL)
-- ============================================================================
USE grama_samagra_sachivalayam;

-- 1. All 20 Villages of Uyyalawada Mandal, Nandyal District, Andhra Pradesh
INSERT IGNORE INTO villages (id, village_code, name, mandal, district, state, pincode, total_households, total_population, male_population, female_population, children_count, senior_citizens_count, farmers_count, govt_employees_count, development_progress, cleanliness_rank, latitude, longitude) VALUES
(1, 'NDL-UYW-01', 'Uyyalawada', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 1420, 5640, 2860, 2780, 940, 580, 1080, 148, 86.50, 1, 15.107800, 78.404500),
(2, 'NDL-UYW-02', 'Allur', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 980, 3910, 1985, 1925, 670, 410, 790, 82, 81.20, 2, 15.126500, 78.382000),
(3, 'NDL-UYW-03', 'Bodemmanur', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 620, 2490, 1265, 1225, 420, 260, 510, 46, 75.40, 4, 15.084200, 78.431000),
(4, 'NDL-UYW-04', 'Govindapalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 540, 2180, 1110, 1070, 375, 225, 465, 39, 77.80, 3, 15.134000, 78.419000),
(5, 'NDL-UYW-05', 'Harivaram', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 1120, 4480, 2275, 2205, 760, 465, 895, 96, 84.00, 1, 15.141200, 78.396500),
(6, 'NDL-UYW-06', 'Injedu', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 790, 3150, 1600, 1550, 540, 325, 640, 62, 79.50, 2, 15.092000, 78.374000),
(7, 'NDL-UYW-07', 'Kakarawada', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 680, 2720, 1380, 1340, 460, 285, 560, 51, 76.00, 3, 15.118500, 78.438000),
(8, 'NDL-UYW-08', 'Kondupalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 490, 1960, 995, 965, 330, 205, 410, 34, 73.50, 4, 15.076500, 78.392000),
(9, 'NDL-UYW-09', 'Mayalur', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 1050, 4210, 2140, 2070, 710, 435, 845, 88, 82.80, 2, 15.115000, 78.359000),
(10, 'NDL-UYW-10', 'Narsepalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 510, 2040, 1035, 1005, 345, 210, 420, 37, 74.20, 4, 15.098500, 78.445000),
(11, 'NDL-UYW-11', 'Padigepad', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 740, 2960, 1505, 1455, 505, 310, 610, 58, 78.40, 3, 15.131000, 78.441000),
(12, 'NDL-UYW-12', 'Pedda Emmanur', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 860, 3440, 1745, 1695, 585, 355, 705, 68, 80.10, 2, 15.079000, 78.418000),
(13, 'NDL-UYW-13', 'R. Papampalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 470, 1880, 955, 925, 320, 195, 390, 32, 72.90, 5, 15.102500, 78.361500),
(14, 'NDL-UYW-14', 'Reddivari Jambuladinne', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 690, 2760, 1400, 1360, 470, 290, 575, 54, 77.10, 3, 15.088000, 78.409000),
(15, 'NDL-UYW-15', 'Rupanagudi', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 1180, 4720, 2400, 2320, 805, 490, 940, 102, 85.20, 1, 15.122500, 78.412500),
(16, 'NDL-UYW-16', 'S. Kothapalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 560, 2240, 1140, 1100, 380, 230, 470, 41, 75.80, 4, 15.138000, 78.371000),
(17, 'NDL-UYW-17', 'Sarvaipalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 610, 2440, 1240, 1200, 415, 250, 505, 45, 76.90, 3, 15.071500, 78.378500),
(18, 'NDL-UYW-18', 'Suddamalla', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 920, 3680, 1870, 1810, 625, 385, 755, 74, 83.40, 2, 15.111000, 78.426000),
(19, 'NDL-UYW-19', 'Thudumuladinne', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 640, 2560, 1300, 1260, 435, 265, 530, 48, 76.30, 3, 15.095500, 78.389500),
(20, 'NDL-UYW-20', 'Vengampalle', 'Uyyalawada Mandal', 'Nandyal', 'Andhra Pradesh', '518155', 530, 2120, 1075, 1045, 360, 220, 445, 38, 74.60, 4, 15.129000, 78.399000);

-- 2. Default Demo Users (Password for all demo accounts: Admin@123)
-- bcryptjs hash for "Admin@123" is generated & ensured on server startup as well.
INSERT IGNORE INTO users (id, full_name, email, phone, password_hash, role, village_id, department, is_verified, is_active) VALUES
(1, 'Dr. B. Narasimha Rao', 'admin@gramasachivalayam.gov.in', '9848010001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Super Admin', 1, 'State Administration', 1, 1),
(2, 'Smt. K. Padmavathi IAS', 'district@gramasachivalayam.gov.in', '9848010002', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'District Administrator', 1, 'District Collectorate', 1, 1),
(3, 'Sri R. Venkata Subbaiah', 'secretary@gramasachivalayam.gov.in', '9848010003', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Village Secretary', 1, 'Grama Sachivalayam', 1, 1),
(4, 'Sri M. Srinivas', 'vro@gramasachivalayam.gov.in', '9848010004', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Village Revenue Officer', 1, 'Revenue Department', 1, 1),
(5, 'Smt. P. Lakshmi Devi', 'anm@gramasachivalayam.gov.in', '9848010005', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ANM / Health Assistant', 1, 'Health & Family Welfare', 1, 1),
(6, 'Sri G. Ramesh Reddy', 'farmer@gramasachivalayam.gov.in', '9848010006', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Farmers', 1, 'Agriculture', 1, 1),
(7, 'Kum. S. Anitha', 'citizen@gramasachivalayam.gov.in', '9848010007', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Citizens', 1, 'General Public', 1, 1);

-- 3. Authorized Aadhaar Centres
INSERT IGNORE INTO aadhaar_centres (id, centre_name, centre_code, village_id, address, operator_name, working_hours, services_offered, contact_phone, status) VALUES
(1, 'Uyyalawada Grama Sachivalayam UIDAI Seva Kendra', 'UIDAI-AP-4410', 1, 'Main Road, Grama Sachivalayam Building, Uyyalawada', 'Sri T. Rajesh Kumar', '09:30 AM - 05:00 PM (Mon-Sat)', 'New Enrolment, Biometric Update, Demographic Update, Mobile/Email Link', '0863-2245101', 'Operational'),
(2, 'Mandal Headquarter Authorized Aadhaar Seva Kendra', 'UIDAI-AP-4412', 2, 'MRO Office Complex, Uyyalawada Mandal HQ, Nandyal', 'Smt. V. Sireesha', '09:00 AM - 05:30 PM (Mon-Sat)', 'All UIDAI Enrolment & Update Services, Child Enrolment', '0863-2245108', 'Operational');

-- 4. Fair Price Shops
INSERT IGNORE INTO fair_price_shops (id, shop_code, shop_name, dealer_name, village_id, phone, total_cards, rice_stock_kg, sugar_stock_kg, dal_stock_kg, wheat_stock_kg, distribution_month, distributed_beneficiaries, status) VALUES
(1, 'FPS-518155-A', 'Uyyalawada FPS Shop #1', 'Sri K. Narayana', 1, '9848112201', 640, 9850.00, 620.00, 580.00, 1200.00, 'November 2026', 592, 'Open'),
(2, 'FPS-518155-B', 'Uyyalawada FPS Shop #2 (SC Colony)', 'Smt. D. Sujatha', 1, '9848112202', 520, 7420.00, 480.00, 440.00, 850.00, 'November 2026', 488, 'Open'),
(3, 'FPS-518155-A', 'Allur Main FPS', 'Sri P. Venkateswarlu', 2, '9848112203', 890, 12400.00, 810.00, 790.00, 1450.00, 'November 2026', 845, 'Open');

-- 5. Welfare Schemes
INSERT IGNORE INTO welfare_schemes (id, scheme_code, name, category, description, eligibility, required_documents, application_procedure, benefit_amount, active_beneficiaries, official_portal_url, is_active) VALUES
(1, 'SCH-PEN-01', 'NTR Bharosa / YSR Senior Citizen & Widow Pension', 'Pension', 'Monthly social security financial assistance for senior citizens (60+), widows, and differently-abled citizens.', 'BPL household, age >= 60 for old age, widow certificate for widows, >=40% disability certificate for PwD.', 'Rice Card, Age/Widow/SADAREM Certificate, Bank Passbook, Masked Aadhaar Ref', 'Submit assisted application at Grama Sachivalayam Digital Assistant counter; verified on official SSP portal.', 'Rs. 4,000 - Rs. 6,000 / month', 1420, 'https://sspensions.ap.gov.in/', 1),
(2, 'SCH-FRM-02', 'PM-KISAN & Rythu Bharosa Farmer Assistance', 'Farmer Welfare', 'Direct income support to landholding farmer families and eligible tenant farmers for crop input investment.', 'Registered farmer with valid Pattadar Passbook / CCRC card and e-KYC completed.', 'Pattadar Passbook / 1B Adangal, Bank Account linked to NPCI, Farmer ID', 'Register with Village Agriculture Assistant at RBK / Grama Sachivalayam.', 'Rs. 13,500 - Rs. 20,000 / year', 2840, 'https://pmkisan.gov.in/', 1),
(3, 'SCH-HLT-03', 'Dr. NTR Vaidya Seva / Aarogyasri & Ayushman Bharat', 'Health Insurance', 'Cashless tertiary healthcare coverage up to Rs. 25 Lakhs per family per annum at empaneled network hospitals.', 'Annual family income below Rs. 5 Lakhs or valid Rice/BPL card.', 'Rice Card / Income Certificate, Family Member Certificate, Health Card Ref', 'Verify eligibility via Aarogya Mitra at PHC or Grama Sachivalayam.', 'Up to Rs. 25,00,000 / year', 3960, 'https://drntrvaidyaseva.ap.gov.in/', 1),
(4, 'SCH-HSG-04', 'PMAY-G Rural Housing Assistance', 'Housing', 'Financial grant for constructing pucca houses with basic amenities for houseless and kutcha house families.', 'SECC listed rural family without pucca house.', 'Income Certificate, House Site Patta, Bank Passbook, Geo-tagged Site Photo', 'Apply through Gram Sabha verification and PMAY-G official AwaasSoft portal.', 'Rs. 1,80,000 - Rs. 2,50,000', 485, 'https://pmayg.dord.gov.in/', 1),
(5, 'SCH-EDU-05', 'Jagananna Vidya Deevena / Post-Matric Scholarship', 'Education & Scholarship', 'Full tuition fee reimbursement and hostel maintenance support for SC, ST, BC, EBC, Minority, and Kapu students.', 'Students pursuing ITI, Polytechnic, Degree, PG, or Professional courses with >=75% attendance.', 'Caste Certificate, Income Certificate, Bonafide Study Certificate, Bank Account', 'Apply online via Jnanabhumi / National Scholarship Portal with Digital Assistant help.', 'Full Fee Reimbursement + Maintenance', 1120, 'https://jnanabhumi.ap.gov.in/', 1),
(6, 'SCH-WMN-06', 'Stree Nidhi & DWCRA Women SHG Empowerment', 'SHG & Empowerment', 'Interest-free credit linkage and micro-enterprise support for rural women Self-Help Groups.', 'Active member of registered Village Organization (VO) / SERP SHG for >= 6 months.', 'SHG Resolution, Member Passbook, Bank Linkage Details', 'Submit SHG loan proposal via Village Animator / Welfare Assistant.', 'Up to Rs. 5,00,000 group credit', 1650, 'https://www.serp.ap.gov.in/', 1),
(7, 'SCH-EMP-07', 'MGNREGA 100-Day Guaranteed Rural Employment', 'Employment & Skill', 'Guaranteed 100 days of unskilled manual wage employment per financial year to rural households.', 'Adult members of rural households willing to do unskilled public development work.', 'Job Card Application, Residence Proof, Bank/Post Office Account', 'Apply for Job Card at Gram Panchayat / Field Assistant office.', 'Rs. 300 / day minimum wage', 2190, 'https://nrega.dord.gov.in/', 1),
(8, 'SCH-SOC-08', 'SC/ST/BC/Minority Self-Employment Subsidy Scheme', 'SC/ST/BC/Minority Welfare', 'Subsidized credit for youth and artisans from SC, ST, BC, and Minority communities to start rural enterprises.', 'Valid Caste/Community Certificate, age 21-50, annual income within prescribed limit.', 'Caste Certificate, Income Certificate, Project Report, Bank Consent', 'Register on AP OBMMS / respective welfare corporation portal.', '50% - 70% Unit Subsidy', 630, 'https://apobmms.apcfss.in/', 1);
