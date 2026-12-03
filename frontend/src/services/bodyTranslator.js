import api from './api';

// Instant offline dictionary + fast backend batch translation proxy (/api/translate)
// Translates ALL JSX page bodies (headings, subtitles, tables, forms, buttons, badges, modals, placeholders)
// across Telugu, Hindi, Kannada, Tamil, Malayalam, Marathi, Bengali, Gujarati, Odia, Punjabi, Urdu, and English!

const OFFLINE_PHRASES = {
  te: {
    'Status': 'స్థితి', 'Category': 'వర్గం', 'Actions': 'చర్యలు', 'Approved': 'ఆమోదించబడింది',
    'Rejected': 'తిరస్కరించబడింది', 'Submitted': 'సమర్పించబడింది', 'Under Review': 'పరిశీలనలో ఉంది',
    'In Progress': 'ప్రగతిలో ఉంది', 'Completed': 'పూర్తయింది', 'Operational': 'పనిచేస్తోంది',
    'Active': 'సక్రియం', 'Resolved': 'పరిష్కరించబడింది', 'Open': 'తెరిచి ఉంది', 'Paid': 'చెల్లించబడింది'
  },
  hi: {
    'Status': 'स्थिति', 'Category': 'श्रेणी', 'Actions': 'कार्रवाई', 'Approved': 'स्वीकृत',
    'Rejected': 'अस्वीकृत', 'Submitted': 'जमा किया गया', 'Under Review': 'समीक्षाधीन',
    'In Progress': 'प्रगति पर', 'Completed': 'पूर्ण', 'Operational': 'कार्यशील',
    'Active': 'सक्रिय', 'Resolved': 'हल किया गया', 'Open': 'खुला', 'Paid': 'भुगतान किया गया'
  },
  kn: {
    'Status': 'ಸ್ಥಿತಿ', 'Category': 'ವರ್ಗ', 'Actions': 'ಕ್ರಿಯೆಗಳು', 'Approved': 'ಅನುಮೋದಿತ',
    'Rejected': 'ತಿರಸ್ಕೃತ', 'Submitted': 'ಸಲ್ಲಿಸಲಾಗಿದೆ', 'Completed': 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    'Operational': 'ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿದೆ', 'Active': 'ಸಕ್ರಿಯ', 'Open': 'ತೆರೆದಿದೆ'
  },
  ta: {
    'Status': 'நிலை', 'Category': 'வகை', 'Actions': 'நடவடிக்கைகள்', 'Approved': 'ஒப்புதல்',
    'Rejected': 'நிராகரிக்கப்பட்டது', 'Submitted': 'சமர்ப்பிக்கப்பட்டது', 'Completed': 'நிறைவடைந்தது',
    'Operational': 'செயல்பாட்டில்', 'Active': 'செயலில்', 'Open': 'திறந்துள்ளது'
  },
  ml: {
    'Status': 'നില', 'Category': 'വിഭാഗം', 'Actions': 'നടപടികൾ', 'Approved': 'അംഗീകരിച്ചു',
    'Rejected': 'നിരസിച്ചു', 'Submitted': 'സമർപ്പിച്ചു', 'Completed': 'പൂർത്തിയായി',
    'Operational': 'പ്രവർത്തനക്ഷമം', 'Active': 'സജീവം', 'Open': 'തുറന്നിരിക്കുന്നു'
  }
};

const memCache = new Map();

function getCacheKey(lang, text) {
  return `${lang}::${text}`;
}

function getCached(lang, text) {
  const key = getCacheKey(lang, text);
  if (memCache.has(key)) return memCache.get(key);
  try {
    const val = sessionStorage.getItem(`gss_t2_${key}`);
    if (val) {
      memCache.set(key, val);
      return val;
    }
  } catch (_) {}
  return null;
}

function setCached(lang, text, translated) {
  const key = getCacheKey(lang, text);
  memCache.set(key, translated);
  try {
    sessionStorage.setItem(`gss_t2_${key}`, translated);
  } catch (_) {}
}

function shouldSkipText(raw) {
  const s = raw.trim();
  if (!s || s.length < 2) return true;
  // Must contain at least two English letters to need translation
  if (!/[A-Za-z]{2,}/.test(s)) return true;
  // Skip URLs, emails, and strict alphanumeric IDs (GSS-AAD-2026-001, FPS-522001-A, PMFBY-2026-8801)
  if (/^(https?:\/\/|mailto:|tel:)/i.test(s)) return true;
  if (/^\S+@\S+\.\S+$/.test(s)) return true;
  if (/^[A-Z]{2,6}[-_][A-Z0-9-]+$/.test(s)) return true;
  // Skip text that is ALREADY in an Indian/Arabic script
  if (/[\u0600-\u06FF\u0900-\u0D7F]/.test(s)) return true;
  return false;
}

function isIgnoredElement(el) {
  if (!el) return true;
  const tag = el.tagName;
  if (['SCRIPT', 'STYLE', 'CODE', 'PRE', 'NOSCRIPT'].includes(tag)) return true;
  if (el.closest && el.closest('[data-no-translate="true"], .lang-select-wrap, .leaflet-container')) {
    return true;
  }
  return false;
}

export async function translateContainerDOM(container, lang) {
  if (!container) return;

  // 1. Collect all eligible text nodes
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let n;
  while ((n = walker.nextNode())) {
    if (!isIgnoredElement(n.parentElement)) {
      textNodes.push(n);
    }
  }

  // 2. Collect input/textarea placeholders
  const inputs = Array.from(container.querySelectorAll('input[placeholder], textarea[placeholder]')).filter(
    (el) => !isIgnoredElement(el)
  );

  // Restore exact original English text when switching back to 'en'
  if (lang === 'en') {
    for (const node of textNodes) {
      if (node.__gssOrig !== undefined && node.nodeValue !== node.__gssOrig) {
        node.nodeValue = node.__gssOrig;
      }
      node.__gssAppliedLang = 'en';
      node.__gssAppliedValue = node.nodeValue;
    }
    for (const inp of inputs) {
      if (inp.__gssOrigPh !== undefined && inp.placeholder !== inp.__gssOrigPh) {
        inp.placeholder = inp.__gssOrigPh;
      }
      inp.__gssAppliedLang = 'en';
    }
    return;
  }

  const dict = OFFLINE_PHRASES[lang] || {};
  const pendingNodes = [];
  const pendingInputs = [];
  const textsToFetch = new Set();

  for (const node of textNodes) {
    if (node.__gssOrig === undefined) {
      node.__gssOrig = node.nodeValue;
    } else if (node.__gssAppliedValue !== node.nodeValue) {
      // React rendered brand new text into this text node
      node.__gssOrig = node.nodeValue;
    }

    const orig = node.__gssOrig;
    const trimmed = orig.trim();
    if (shouldSkipText(trimmed)) continue;

    const lead = orig.slice(0, orig.indexOf(trimmed));
    const trail = orig.slice(orig.indexOf(trimmed) + trimmed.length);

    const immediate = dict[trimmed] || getCached(lang, trimmed);
    if (immediate) {
      const nextVal = `${lead}${immediate}${trail}`;
      if (node.nodeValue !== nextVal) {
        node.nodeValue = nextVal;
      }
      node.__gssAppliedLang = lang;
      node.__gssAppliedValue = nextVal;
    } else {
      pendingNodes.push({ node, trimmed, lead, trail });
      textsToFetch.add(trimmed);
    }
  }

  for (const inp of inputs) {
    if (inp.__gssOrigPh === undefined) {
      inp.__gssOrigPh = inp.placeholder;
    }
    const trimmed = (inp.__gssOrigPh || '').trim();
    if (shouldSkipText(trimmed)) continue;

    const immediate = dict[trimmed] || getCached(lang, trimmed);
    if (immediate) {
      inp.placeholder = immediate;
      inp.__gssAppliedLang = lang;
    } else {
      pendingInputs.push({ inp, trimmed });
      textsToFetch.add(trimmed);
    }
  }

  if (textsToFetch.size === 0) return;

  // 3. Single fast backend batch translation call (zero browser CORS issues!)
  try {
    const res = await api.post('/translate', {
      targetLang: lang,
      texts: Array.from(textsToFetch)
    });
    const map = res.data?.translations || {};
    for (const [orig, tr] of Object.entries(map)) {
      if (tr) setCached(lang, orig, tr);
    }

    for (const item of pendingNodes) {
      const tr = map[item.trimmed] || getCached(lang, item.trimmed);
      if (tr && item.node.isConnected) {
        const nextVal = `${item.lead}${tr}${item.trail}`;
        if (item.node.nodeValue !== nextVal) {
          item.node.nodeValue = nextVal;
        }
        item.node.__gssAppliedLang = lang;
        item.node.__gssAppliedValue = nextVal;
      }
    }

    for (const item of pendingInputs) {
      const tr = map[item.trimmed] || getCached(lang, item.trimmed);
      if (tr && item.inp.isConnected) {
        item.inp.placeholder = tr;
        item.inp.__gssAppliedLang = lang;
      }
    }
  } catch (err) {
    console.warn('[BodyTranslator] Translation batch failed:', err.message);
  }
}
