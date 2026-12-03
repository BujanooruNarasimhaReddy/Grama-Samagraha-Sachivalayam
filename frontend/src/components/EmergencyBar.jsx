import React from 'react';
import { PhoneCall, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export default function EmergencyBar() {
  const { t } = useLanguage();
  return (
    <div className="emergency-bar" role="banner" aria-label="Emergency Helplines">
      <div className="emergency-items">
        <span className="emergency-title-desktop">
          <AlertTriangle size={13} /> {t('emergencyTitle')}
        </span>
        <span className="emergency-title-mobile">
          <AlertTriangle size={12} /> SOS
        </span>

        <a href="tel:108" className="emergency-pill" title={t('ambulance')}>
          <PhoneCall size={11} />
          <span className="emg-num">108</span>
          <span className="emg-desc">{t('ambulance').replace(/^108\s*/, '')}</span>
        </a>
        <a href="tel:104" className="emergency-pill" title={t('healthHelp')}>
          <PhoneCall size={11} />
          <span className="emg-num">104</span>
          <span className="emg-desc">{t('healthHelp').replace(/^104\s*/, '')}</span>
        </a>
        <a href="tel:112" className="emergency-pill" title={t('policeHelp')}>
          <ShieldAlert size={11} />
          <span className="emg-num">112</span>
          <span className="emg-desc">{t('policeHelp').replace(/^112\s*/, '')}</span>
        </a>
        <a href="tel:1098" className="emergency-pill" title={t('childHelp')}>
          <PhoneCall size={11} />
          <span className="emg-num">1098</span>
          <span className="emg-desc">{t('childHelp').replace(/^1098\s*/, '')}</span>
        </a>
        <a href="tel:101" className="emergency-pill" title={t('fireHelp')}>
          <PhoneCall size={11} />
          <span className="emg-num">101</span>
          <span className="emg-desc">{t('fireHelp').replace(/^101\s*/, '')}</span>
        </a>
      </div>
      <div className="emergency-helpline-right">
        {t('citizenHelp')}: <strong>1902</strong>
      </div>
    </div>
  );
}
