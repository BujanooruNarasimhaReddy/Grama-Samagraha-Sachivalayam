import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export default function LanguageSelector() {
  const { lang, setLang, languages } = useLanguage();

  return (
    <div className="lang-select-wrap" title="Select Language (Telugu, Hindi, English, Kannada, Tamil, Malayalam & more)">
      <Globe size={14} className="lang-select-icon" />
      <select
        className="lang-select"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        aria-label="Select Language"
      >
        {languages.map((l) => (
          <option key={l.code} value={l.code}>
            {l.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}
