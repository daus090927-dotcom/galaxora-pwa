// api/render-video.js
async function callHuggingFaceVideoModel(modelId, hfToken, promptText) {
  const endpoint = `https://router.huggingface.co/hf-inference/models/${modelId}`;
  const sendReq = () =>
    fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${hfToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: promptText }),
    });

  let res = await sendReq();
  if (res.status === 503) {
    await new Promise((r) => setTimeout(r, 8000));
    res = await sendReq();
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`${modelId} (${res.status}): ${errText.slice(0, 120)}`);
  }

  const contentType = res.headers.get('content-type') || 'video/mp4';
  if (!contentType.includes('video') && !contentType.includes('octet-stream')) {
    const txt = await res.text();
    throw new Error(`Respon bukan video: ${txt.slice(0, 120)}`);
  }

  const arrayBuf = await res.arrayBuffer();
  const base64Video = Buffer.from(arrayBuf).toString('base64');
  return `data:video/mp4;base64,${base64Video}`;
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
      aspectRatio = '16:9',
      storyboardImage,
      userHfKey,
    } = req.body || {};

    const hfToken = (userHfKey || process.env.HF_TOKEN || '').trim();
    if (!hfToken) {
      return res.status(400).json({
        error: 'HF_TOKEN belum diisi. Pasang di Environment Variables Vercel atau menu Server & API.',
      });
    }

    const cleanPrompt = (prompt || 'Anime character speaking expressively, dramatic lighting').trim();
    const fullPrompt = `${cleanPrompt}, aspect ratio ${aspectRatio}, high quality animation`;

    // Coba model video gratis Hugging Face secara berurutan
    const models = ['Lightricks/LTX-Video', 'Wan-AI/Wan2.1-T2V-1.3B'];
    let lastErr = '';

    for (const model of models) {
      try {
        const videoUrl = await callHuggingFaceVideoModel(model, hfToken, fullPrompt);
        return res.status(200).json({
          success: true,
          videoUrl,
          engine: model,
        });
      } catch (err) {
        lastErr = err.message;
      }
    }

    // Jika GPU gratis HF sedang penuh dan pengguna mengunggah gambar karakter,
    // aktifkan mode animasi storyboard otomatis agar proses tetap selesai 1-klik
    if (storyboardImage) {
      return res.status(200).json({
        success: true,
        useStoryboardMotion: true,
        engine: 'storyboard-anime-motion',
      });
    }

    return res.status(503).json({
      error: `Server GPU gratis Hugging Face sedang penuh (${lastErr}). Unggah foto karakter atau coba beberapa detik lagi.`,
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Terjadi kesalahan saat membuat video.',
    });
  }
}