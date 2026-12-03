# Architecture & Future Enhancement Roadmap

## 1. System Architecture
```
[React.js + Vite SPA (Mobile / Tablet / Desktop)]
   ├── Auth & RBAC Context (14 Roles, JWT)
   ├── English / Telugu Multilingual Engine
   ├── Recharts Analytics & PDF/Excel Exporters
   ├── Interactive GIS Map (Leaflet OSM + Offline Vector Schematic)
   └── QR Code Generator & Verification Lookup
                │ HTTPS / REST JSON + Multipart Uploads
[Node.js + Express.js REST API]
   ├── Security Layer (Helmet, CORS, Rate Limiting, JWT, RBAC)
   ├── Privacy Engine (AES-256-GCM + Aadhaar Data Minimization)
   ├── Audit Trail & Consent Management
   ├── Notification Dispatcher (SMS / Email / WhatsApp Adapter)
   └── Unified SQL Adapter (MySQL 8.0 primary via mysql2 + Dev SQLite fallback)
                │
[MySQL 8.0 Relational Database (28 Normalized Tables)]
```

## 2. Future Enhancements Blueprint (Section 26)
1. **AI-Based Village Development Analytics**: Pluggable Python/ML microservice consuming `/api/reports/*` to forecast village infrastructure gaps, water demand, and budget allocation priorities.
2. **AI Crop Recommendation & Smart Agriculture**: Integrate soil health card NPK readings (`farmers.soil_health_card`) with IMD weather feeds to generate crop advisories per survey number.
3. **IoT Drinking Water & Smart Street Lighting**: MQTT ingestion endpoint updating `infrastructure_assets` tank water levels, chlorination sensors, and LED street-light fault telemetry in real time.
4. **Smart Waste Collection & GPS Vehicle Tracking**: Extend `sanitation_schedules.vehicle_no` with live GPS telemetry pushed to `gis_locations`.
5. **Emergency 108/104 Official API Bridge**: Ready adapter pattern in `createEmergencyRequest` to connect with authorized state 108/104 CAD systems once API keys are issued.
6. **Multilingual Expansion (English & Telugu+)**: Built-in `LanguageProvider` ready for full JSON locale packs and Telugu/English voice-assisted citizen kiosk mode (Web Speech API).
7. **Native Mobile Companion App**: React Native / Flutter mobile app reusing the exact same `/api/*` JWT REST endpoints.
