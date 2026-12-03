const SUPPORTED_LANGS = new Set(['te', 'hi', 'kn', 'ta', 'ml', 'mr', 'bn', 'gu', 'or', 'pa', 'ur']);
const serverCache = new Map();

async function translateSingle(text, targetLang) {
  const cacheKey = `${targetLang}::${text}`;
  if (serverCache.has(cacheKey)) return serverCache.get(cacheKey);

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) return text;
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const translated = data[0].map((part) => part[0]).join('');
      if (translated) {
        serverCache.set(cacheKey, translated);
        return translated;
      }
    }
  } catch (_) {}
  return text;
}

async function translateChunk(texts, targetLang) {
  const result = {};
  if (!texts.length) return result;

  const DELIM = '\n§§§\n';
  const joined = texts.join(DELIM);

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const full = data[0].map((part) => part[0]).join('');
        const parts = full.split(/\s*§§§\s*/);
        if (parts.length === texts.length) {
          texts.forEach((orig, idx) => {
            const tr = parts[idx].trim() || orig;
            serverCache.set(`${targetLang}::${orig}`, tr);
            result[orig] = tr;
          });
          return result;
        }
      }
    }
  } catch (_) {}

  // Fallback per-string only if delimiter split mismatched
  await Promise.all(
    texts.map(async (orig) => {
      result[orig] = await translateSingle(orig, targetLang);
    })
  );
  return result;
}

exports.translateBatch = async (req, res) => {
  try {
    const { targetLang, texts } = req.body || {};
    if (!targetLang || targetLang === 'en' || !SUPPORTED_LANGS.has(targetLang)) {
      return res.json({ success: true, translations: {} });
    }
    if (!Array.isArray(texts) || texts.length === 0) {
      return res.json({ success: true, translations: {} });
    }

    const unique = Array.from(new Set(texts.map((t) => String(t || '').trim()).filter(Boolean))).slice(0, 200);
    const translations = {};
    const uncached = [];

    for (const txt of unique) {
      const hit = serverCache.get(`${targetLang}::${txt}`);
      if (hit) {
        translations[txt] = hit;
      } else {
        uncached.push(txt);
      }
    }

    // Batch uncached texts in chunks of 20 (safe URL length & fast parallel execution)
    const chunks = [];
    for (let i = 0; i < uncached.length; i += 20) {
      chunks.push(uncached.slice(i, i + 20));
    }

    const chunkResults = await Promise.all(chunks.map((c) => translateChunk(c, targetLang)));
    for (const cr of chunkResults) {
      Object.assign(translations, cr);
    }

    res.json({ success: true, targetLang, translations });
  } catch (err) {
    res.json({ success: false, translations: {}, message: err.message });
  }
};
