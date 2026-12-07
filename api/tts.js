// api/tts.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { text, lang = 'id', proxyUrl } = req.query || {};

    // Proxy media agar penggabungan video & audio di browser bebas blokir CORS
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

    // Generator Suara AI (Text-to-Speech)
    const cleanText = (text || '').trim();
    if (!cleanText) {
      return res.status(400).json({ error: 'Teks dialog suara kosong.' });
    }

    // Pecah kalimat panjang per maksimal 180 karakter agar suara mulus
    const chunks = cleanText.match(/.{1,180}(\s|$)|.{1,180}/g) || [cleanText];
    const audioBuffers = [];

    for (const part of chunks) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(trimmed)}&tl=${encodeURIComponent(lang)}&client=tw-ob`;
      const ttsRes = await fetch(ttsUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      if (!ttsRes.ok) {
        throw new Error('Server suara AI sedang sibuk.');
      }
      const buf = Buffer.from(await ttsRes.arrayBuffer());
      audioBuffers.push(buf);
    }

    const mergedMp3 = Buffer.concat(audioBuffers);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(mergedMp3);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Gagal membuat suara AI.' });
  }
}