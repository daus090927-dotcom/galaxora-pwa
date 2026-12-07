// api/tts.js
async function synthesizeHuggingFaceIndo(hfToken, text) {
  const endpoint = 'https://router.huggingface.co/hf-inference/models/facebook/mms-tts-ind';
  const callHf = () =>
    fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${hfToken.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: text }),
    });

  let hfRes = await callHf();
  if (hfRes.status === 503) {
    await new Promise((r) => setTimeout(r, 6000));
    hfRes = await callHf();
  }

  if (!hfRes.ok) {
    const errText = await hfRes.text();
    throw new Error(`HuggingFace TTS (${hfRes.status}): ${errText.slice(0, 120)}`);
  }

  return {
    buffer: Buffer.from(await hfRes.arrayBuffer()),
    contentType: hfRes.headers.get('content-type') || 'audio/flac',
    engine: 'huggingface-mms-ind',
  };
}

async function synthesizeGoogleFallback(text, lang = 'id') {
  const chunks = text.match(/.{1,180}(\s|$)|.{1,180}/g) || [text];
  const buffers = [];
  for (const part of chunks) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(trimmed)}&tl=${encodeURIComponent(lang)}&client=tw-ob`;
    const ttsRes = await fetch(ttsUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    });
    if (!ttsRes.ok) throw new Error('Server suara sedang sibuk.');
    buffers.push(Buffer.from(await ttsRes.arrayBuffer()));
  }
  return {
    buffer: Buffer.concat(buffers),
    contentType: 'audio/mpeg',
    engine: 'google-fallback',
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Expose-Headers', 'X-Voice-Engine');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const {
      text,
      lang = 'id',
      userHfKey = '',
      proxyUrl,
    } = req.query || {};

    if (proxyUrl) {
      const target = decodeURIComponent(proxyUrl);
      if (!target.startsWith('http://') && !target.startsWith('https://')) {
        return res.status(400).json({ error: 'URL media tidak valid.' });
      }
      const mediaRes = await fetch(target);
      if (!mediaRes.ok) {
        return res.status(mediaRes.status).json({ error: 'Gagal mengambil file media.' });
      }
      const contentType = mediaRes.headers.get('content-type') || 'application/octet-stream';
      const arrayBuf = await mediaRes.arrayBuffer();
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).send(Buffer.from(arrayBuf));
    }

    const cleanText = (text || '').trim();
    if (!cleanText) {
      return res.status(400).json({ error: 'Teks dialog suara kosong.' });
    }

    const hfToken = (userHfKey || process.env.HF_TOKEN || '').trim();
    let result = null;

    // Prioritas Utama: Model Suara Cowok Indonesia Gratis Hugging Face
    if (hfToken) {
      try {
        result = await synthesizeHuggingFaceIndo(hfToken, cleanText);
      } catch {
        result = null;
      }
    }

    if (!result) {
      result = await synthesizeGoogleFallback(cleanText, lang);
    }

    res.setHeader('X-Voice-Engine', result.engine);
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(result.buffer);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Gagal membuat suara karakter.' });
  }
}