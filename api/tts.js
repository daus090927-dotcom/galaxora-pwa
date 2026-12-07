// api/tts.js
const ELEVEN_VOICES = {
  male_hero: 'TxGEqnHWrfWFTfGW9XjX',    // Josh (Cowok remaja heroik & energik)
  male_villain: 'VR6AewLTigWG4xSOukaG', // Arnold (Cowok suara berat / antagonis)
  male_comic: 'ErXwobaYiN019PkySvjV',   // Antoni (Cowok ekspresif / komedi)
  female_cheer: 'EXAVITQu4vr4xnSDxMaL', // Bella (Cewek remaja ceria)
  female_calm: '21m00Tcm4TlvDq8ikWAM',  // Rachel (Cewek lembut / narator)
};

async function synthesizeElevenLabs(apiKey, text, role = 'male_hero') {
  const voiceId = ELEVEN_VOICES[role] || ELEVEN_VOICES.male_hero;
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey.trim(),
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.4,
        similarity_boost: 0.78,
        style: 0.5,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`ElevenLabs (${response.status}): ${errText.slice(0, 120)}`);
  }

  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    contentType: 'audio/mpeg',
  };
}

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
    await new Promise((r) => setTimeout(r, 5000));
    hfRes = await callHf();
  }

  if (!hfRes.ok) {
    const errText = await hfRes.text();
    throw new Error(`HuggingFace TTS (${hfRes.status}): ${errText.slice(0, 120)}`);
  }

  return {
    buffer: Buffer.from(await hfRes.arrayBuffer()),
    contentType: hfRes.headers.get('content-type') || 'audio/flac',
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
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const {
      text,
      lang = 'id',
      role = 'male_hero',
      userElevenKey = '',
      proxyUrl,
    } = req.query || {};

    // Proxy media agar penggabungan video, suara & BGM bebas blokir CORS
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

    const elevenKey = (userElevenKey || process.env.ELEVENLABS_API_KEY || '').trim();
    const hfToken = (process.env.HF_TOKEN || '').trim();

    let result = null;

    // 1. Prioritas Utama: ElevenLabs (Suara anime ekspresif multi-karakter)
    if (elevenKey) {
      try {
        result = await synthesizeElevenLabs(elevenKey, cleanText, role);
      } catch {
        result = null;
      }
    }

    // 2. Prioritas Kedua: Hugging Face facebook/mms-tts-ind (Suara Cowok Indonesia Gratis)
    if (!result && hfToken) {
      try {
        result = await synthesizeHuggingFaceIndo(hfToken, cleanText);
      } catch {
        result = null;
      }
    }

    // 3. Cadangan Terakhir jika API Key belum dipasang
    if (!result) {
      result = await synthesizeGoogleFallback(cleanText, lang);
    }

    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(result.buffer);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Gagal membuat suara karakter.' });
  }
}