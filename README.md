# GRAMA SAMAGRAHA SACHIVALAYAM APP

A complete, modern, responsive, role-based **Village Development & Grama Sachivalayam Management Application** built with **React.js + Vite** (Frontend), **Node.js + Express.js** (Backend), and **MySQL** (Database, with automatic zero-config SQLite fallback for local development when MySQL is stopped).

---

## Key Modules Included
1. **Authentication & 14-Role RBAC**: Sign In, Citizen Registration, 6-Digit OTP Verification, Forgot Password, Reset Password, Secure Logout, Consent Management.
2. **Village Development Dashboard**: All 17 demographic, farmer, welfare, complaint, application, infrastructure & green-village KPIs, Recharts visualizations, village progress bars, and GIS map preview.
3. **Aadhaar Assistance**: UIDAI-compliant assisted appointments, application tracking, authorized Aadhaar Seva Kendra directory, strict data minimization (no biometrics or full 12-digit numbers).
4. **Ration Card & Civil Supplies**: Assisted ration card requests, Fair Price Shop live rice/sugar/dal/wheat stock & monthly distribution tracking.
5. **Farmer & Agriculture Services (RBK)**: Farmer profiles, Rythu Bharosa status & payments, Crop Insurance & disaster claims, seeds, fertilizers, soil health cards, machinery rental, mandi prices & weather alerts.
6. **Land & Revenue Services (VRO)**: Pattadar passbooks, survey & mutation records, property tax, and assisted revenue certificates (Income, Caste, Residence, Birth, Death, Legal Heir, EC).
7. **Health & Emergency Services**: Always-visible **108 Ambulance** & **104 Health** helpline strip, emergency dispatch logging, Aarogyasri, PHC/Sub-Centre doctor/ANM/ASHA availability, medical camps, maternal/child immunization & NCD screening.
8. **Village Infrastructure**: Roads & drainage, drinking water OHSR tanks & RO plants, electricity & solar street lights, and public buildings with maintenance history.
9. **Green Village & Environment**: Tree plantation & survival rate analytics, interactive plantation map, watering schedules, rainwater harvesting, pond restoration & plastic-free campaigns.
10. **Village Cleaning & Sanitation**: Daily schedules, door-to-door wet/dry waste tracking, fogging, worker attendance, vehicle tracking & Swachh Bharat cleanliness scores.
11. **Government Welfare Schemes Portal**: Pensions, Farmer, Housing, Education, Women/SHG, Employment, Food Security, Health & SC/ST/BC/Minority schemes with official portal links & assisted applications.
12. **Housing (PMAY) & Employment (MGNREGA)**: House construction progress, job cards, work allocations, daily wages & payment status.
13. **Women & Child Development**: Anganwadi centres, pregnant women care, immunization, Poshan/THR, Women SHGs & Stree Nidhi loans.
14. **Education & Student Welfare**: Government schools, mid-day meal monitoring, scholarships, attendance & digital literacy.
15. **Panchayat Administration**: Gram Sabha meetings, resolutions, budgets, house/water taxes, work orders, public notices & audits.
16. **Public Complaints & Grievance Cell**: Online registration with photo/doc upload, GPS coordinates, auto department routing, escalation & citizen feedback.
17. **Centralized Application Tracker & QR Verification**: QR code generation, live verification lookup, status updates & PDF receipt download.
18. **Village Staff Management**: Attendance, duty schedules, tasks & performance scores.
19. **Interactive Village GIS Map**: Leaflet + Offline Village Schematic dual-mode map with 16 asset layers & staff geo-tagging.
20. **Notifications & Multi-Channel Alerts**: SMS, Email, WhatsApp & In-App broadcasts.
21. **Reports & Analytics**: 18 report categories with real **PDF** and **Excel (.xlsx)** export.
22. **Security & Audit Logs**: Privacy compliance monitor, RBAC roles & immutable audit logs.
23. **English / తెలుగు (Telugu) Toggle**: Built-in bilingual header toggle.

---

## Folder Structure
```
GRAMA SAMAGRAHA SACHIVALAYAM APP/
├── frontend/          # React.js + Vite SPA
├── backend/           # Node.js + Express.js REST API
├── database/          # MySQL schema.sql, seed.sql, init-mysql.js
├── documentation/     # API Docs, Architecture, Security & Compliance
├── uploads/           # Uploaded complaint photos & citizen documents
└── README.md
```

---

## Installation & Running Instructions

### 1. MySQL Database Setup (Recommended for Production)
Ensure MySQL 8.0 is running, update `backend/.env` with your MySQL credentials (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`), and run:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
# OR using the Node helper:
cd backend && npm run db:init
```
> **Zero-Config Local Development:** If MySQL is not currently started on your machine, the backend automatically initializes an embedded SQLite database (`database/grama_sachivalayam.sqlite`) with all 28 tables and seed data when `DB_FALLBACK_SQLITE=true` in `backend/.env`.

### 2. Start Backend API Server (Port 5000)
```bash
cd backend
npm install
npm run dev
```

### 3. Start Frontend Application (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Demo Login Credentials (Password for all: `Admin@123`)
| Role | Email |
|---|---|
| **Super Admin** | `admin@gramasachivalayam.gov.in` |
| **District Administrator** | `district@gramasachivalayam.gov.in` |
| **Village Secretary** | `secretary@gramasachivalayam.gov.in` |
| **Village Revenue Officer** | `vro@gramasachivalayam.gov.in` |
| **ANM / Health Assistant** | `anm@gramasachivalayam.gov.in` |
| **Farmer** | `farmer@gramasachivalayam.gov.in` |
| **Citizen** | `citizen@gramasachivalayam.gov.in` |
