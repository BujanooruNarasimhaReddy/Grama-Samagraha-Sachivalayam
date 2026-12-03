# GRAMA SAMAGRAHA SACHIVALAYAM APP — REST API Documentation

Base URL: `http://localhost:5000/api`
Authentication: `Authorization: Bearer <JWT_TOKEN>`

## 1. Health & System
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health-check` | Public | Server health and active DB mode (`mysql` or `sqlite`) |

## 2. Authentication & Accounts (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/auth/meta` | Public | Lists all 14 supported roles and registered villages |
| POST | `/api/auth/register` | Public | Registers citizen/staff, records consent, generates 6-digit OTP |
| POST | `/api/auth/verify-otp` | Public | Verifies OTP and issues JWT session token |
| POST | `/api/auth/resend-otp` | Public | Regenerates a fresh 6-digit OTP |
| POST | `/api/auth/login` | Public | Authenticates via email or mobile + password |
| POST | `/api/auth/forgot-password` | Public | Generates password reset token |
| POST | `/api/auth/reset-password` | Public | Resets password using reset token |
| GET | `/api/auth/me` | Authenticated | Returns current logged-in user profile |
| POST | `/api/auth/logout` | Authenticated | Logs secure logout audit entry |

## 3. Village Development Dashboard & Citizens
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/dashboard` | Authenticated | Complete 17-KPI village analytics, charts, facilities, GIS & recent activity |
| GET | `/api/villages` | Authenticated | List all villages with demographic stats |
| GET | `/api/citizens` | Authenticated | List citizen registry (Aadhaar last-4 minimized) |
| POST | `/api/citizens` | Staff | Register citizen profile |

## 4. Citizen Service Applications & QR Verification
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/applications/verify/:code` | Public | Verifies application number or QR token and returns QR DataURL |
| GET | `/api/applications` | Authenticated | Filter applications by `module`, `status`, `search`, `village_id` |
| POST | `/api/applications` | Authenticated | Submit assisted application (Aadhaar, Ration, LandRevenue, Welfare, Housing, Education) with optional file upload |
| PUT | `/api/applications/:id` | Staff | Update application status, pending documents, officer & remarks |

## 5. Domain Modules
- **Aadhaar Assistance**: `GET /api/aadhaar/centres`
- **Ration & Civil Supplies**: `GET /api/ration/shops`, `PUT /api/ration/shops/:id` (Staff)
- **Farmer & Agriculture**: `GET /api/agriculture`, `POST /api/agriculture/farmers`, `POST /api/agriculture/insurance`, `POST /api/agriculture/services` (Staff)
- **Land & Revenue**: `GET /api/land-records`, `POST /api/land-records` (Staff)
- **Health & Emergency**: `GET /api/health`, `POST /api/health/records` (Staff), `POST /api/health/emergency`
- **Infrastructure**: `GET /api/infrastructure`, `POST /api/infrastructure` (Staff)
- **Green Village & Trees**: `GET /api/environment`, `POST /api/environment/trees`, `POST /api/environment/initiatives` (Staff)
- **Sanitation**: `GET /api/sanitation`, `POST /api/sanitation` (Staff)
- **Welfare Schemes**: `GET /api/welfare/schemes`, `POST /api/welfare/schemes` (Admin)
- **Housing & MGNREGA**: `GET /api/housing-employment`, `POST /api/housing-employment` (Staff)
- **Women & Child**: `GET /api/women-child`, `POST /api/women-child` (Staff)
- **Education**: `GET /api/education`, `POST /api/education` (Staff)
- **Panchayat Admin**: `GET /api/panchayat`, `POST /api/panchayat` (Staff)
- **Public Complaints**: `GET /api/complaints`, `POST /api/complaints` (multipart upload), `PUT /api/complaints/:id`
- **Employees**: `GET /api/employees`, `POST /api/employees` (Staff), `PUT /api/employees/:id` (Staff)
- **GIS Map**: `GET /api/gis`, `POST /api/gis` (Staff)
- **Notifications**: `GET /api/notifications`, `POST /api/notifications` (Staff)
- **Reports & Analytics**: `GET /api/reports`, `GET /api/reports/:reportKey` (18 report categories)
- **Security & Audit**: `GET /api/security/audit`
