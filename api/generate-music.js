// api/generate-music.js
async function generateWithHuggingFace(hfToken, promptText) {
  const endpoint = 'https://router.huggingface.co/hf-inference/models/facebook/musicgen-small';
  const fetchAudio = () =>
    fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${hfToken.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: promptText }),
    });

  let hfRes = await fetchAudio();
  if (hfRes.status === 503) {
    await new Promise((r) => setTimeout(r, 6000));
    hfRes = await fetchAudio();
  }

  if (!hfRes.ok) {
    const errText = await hfRes.text();
    throw new Error(`Hugging Face Musik (${hfRes.status}): ${errText.slice(0, 120)}`);
  }

  const contentType = hfRes.headers.get('content-type') || 'audio/wav';
  const arrayBuf = await hfRes.arrayBuffer();
  const base64Audio = Buffer.from(arrayBuf).toString('base64');
  return `data:${contentType};base64,${base64Audio}`;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method tidak diizinkan.' });
  }

  try {
    const {
      prompt,
      genre = 'Modern Pop, catchy melody',
      userHfKey,
    } = req.body || {};

    const cleanPrompt = (prompt || '').trim();
    if (!cleanPrompt) {
      return res.status(400).json({ error: 'Isi tema atau ide lagu terlebih dahulu.' });
    }

    const hfToken = (userHfKey || process.env.HF_TOKEN || '').trim();
    if (!hfToken) {
      return res.status(400).json({
        error: 'HF_TOKEN belum diisi. Pasang di Environment Variables Vercel atau menu Server & API.',
      });
    }

    const audioUrl = await generateWithHuggingFace(hfToken, `${cleanPrompt}, ${genre}`);
    return res.status(200).json({
      success: true,
      audioUrl,
      title: cleanPrompt.slice(0, 36),
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Gagal membuat musik AI.',
    });
  }
}