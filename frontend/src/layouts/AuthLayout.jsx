import React from 'react';
import EmergencyBar from '../components/EmergencyBar';
import LanguageSelector from '../components/LanguageSelector';
import { ShieldCheck, Sprout, HeartPulse, Building2, Map } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAutoTranslateRef } from '../hooks/useAutoTranslateRef';

export default function AuthLayout({ children }) {
  const { lang, t } = useLanguage();
  const authBodyRef = useAutoTranslateRef(lang);

  return (
    <div className="auth-page-shell">
      <div className="app-fixed-top">
        <EmergencyBar />
      </div>

      <div className="auth-wrapper" ref={authBodyRef}>
        <div className="auth-hero">
          <div className="auth-hero-top">
            <div className="auth-brand-row">
              <img src="/ap-logo.png" alt="Government of Andhra Pradesh Emblem" className="ap-logo-img ap-logo-auth" />
              <div style={{ minWidth: 0 }}>
                <div className="auth-brand-name">{t('appName')}</div>
                <div className="auth-brand-sub">{t('appSub')}</div>
              </div>
            </div>

            <h1 className="auth-hero-headline">
              Transparent, Paperless & Citizen-First Village Governance
            </h1>
            <p className="auth-hero-desc">
              Connecting villagers, farmers, health workers, volunteers, and government secretariat officials on one unified platform for agriculture, welfare schemes, healthcare, infrastructure, sanitation, and grievances.
            </p>

            <div className="auth-hero-features">
              {[
                { icon: Sprout, title: 'Farmer & Rythu Bharosa', desc: 'Crop insurance, soil health, subsidies & weather alerts' },
                { icon: HeartPulse, title: 'Health & 108/104 Care', desc: 'Aarogyasri, PHC doctors, immunization & emergency desk' },
                { icon: Building2, title: 'Infrastructure & Green Village', desc: 'Roads, water tanks, solar lights & tree survival tracking' },
                { icon: Map, title: 'GIS Mapping & QR Tracking', desc: 'Geo-tagged village assets & QR-verified applications' }
              ].map((item) => (
                <div key={item.title} className="auth-feature-item">
                  <item.icon size={19} color="#fcd34d" />
                  <div className="auth-feature-title">{item.title}</div>
                  <div className="auth-feature-desc">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="auth-hero-badge">
            <ShieldCheck size={16} style={{ flexShrink: 0 }} />
            <span>Role-Based Security • Aadhaar Data Minimization Compliant • Official Portal Assisted Workflows</span>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-card">
            <div className="auth-card-lang-row">
              <LanguageSelector />
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
