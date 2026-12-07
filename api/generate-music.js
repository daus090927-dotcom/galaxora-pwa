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
    throw new Error(`Hugging Face (${hfRes.status}): ${errText.slice(0, 100)}`);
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
      instrumental = false,
      customLyrics = '',
      userFalKey,
      userHfKey,
      taskId,
    } = req.body || {};

    if (userFalKey && userFalKey.trim()) {
      const falRes = await fetch('https://fal.run/fal-ai/ace-step', {
        method: 'POST',
        headers: {
          Authorization: `Key ${userFalKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tags: genre,
          lyrics: instrumental ? '[inst]' : (customLyrics || prompt),
          duration: 60,
        }),
      });
      const falData = await falRes.json();
      const audioUrl = falData?.audio?.url || falData?.audio_file?.url;
      if (!falRes.ok || !audioUrl) {
        return res.status(falRes.status || 500).json({
          error: falData?.detail || falData?.error || 'Generate musik fal.ai gagal.',
        });
      }
      return res.status(200).json({
        success: true,
        audioUrl,
        title: (prompt || 'Galaxora AI Track').slice(0, 36),
      });
    }

    const cleanPrompt = (prompt || '').trim();
    const kieApiKey = (process.env.KIE_API_KEY || '').trim();
    const hfToken = (userHfKey || process.env.HF_TOKEN || '').trim();

    if (taskId) {
      if (!kieApiKey) {
        return res.status(400).json({ error: 'KIE_API_KEY belum terpasang.' });
      }
      const statusRes = await fetch(
        `https://api.kie.ai/api/v1/generate/record-info?taskId=${encodeURIComponent(taskId)}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${kieApiKey}` },
        }
      );
      const statusJson = await statusRes.json();
      const info = statusJson?.data || {};
      const status = (info.status || '').toUpperCase();
      const tracks = info?.response?.sunoData || info?.sunoData || [];

      if ((status === 'SUCCESS' || status === 'FIRST_SUCCESS') && tracks.length > 0) {
        const track = tracks[0];
        const audioUrl = track.audioUrl || track.streamAudioUrl || track.audio_url;
        const imageUrl = track.imageUrl || track.imageLargeUrl || track.image_url || '';
        if (audioUrl) {
          return res.status(200).json({
            success: true,
            audioUrl,
            imageUrl,
            title: track.title || 'Galaxora AI Music',
            taskId,
          });
        }
      }

      if (status.includes('FAIL') || status.includes('ERROR')) {
        return res.status(500).json({
          error: info.errorMessage || 'Generate musik gagal di server Kie.ai.',
        });
      }

      return res.status(200).json({
        success: false,
        status: status || 'PROCESSING',
        taskId,
      });
    }

    if (!cleanPrompt) {
      return res.status(400).json({ error: 'Isi tema atau ide lagu terlebih dahulu.' });
    }

    // 1. PRIORITAS UTAMA: KIE.AI SUNO V4 (Jika KIE_API_KEY punya saldo)
    if (kieApiKey) {
      try {
        const hasCustomLyrics = Boolean(customLyrics && customLyrics.trim() && !instrumental);
        const payload = {
          customMode: hasCustomLyrics,
          instrumental: Boolean(instrumental),
          model: 'V4',
          prompt: hasCustomLyrics ? customLyrics.trim() : `${cleanPrompt}. Style: ${genre}`,
          style: genre,
          title: cleanPrompt.slice(0, 40),
          callBackUrl: 'https://galaxora-pwa.vercel.app/api/generate-music',
        };

        const createRes = await fetch('https://api.kie.ai/api/v1/generate', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${kieApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        const createJson = await createRes.json();

        if (createRes.ok && createJson?.code === 200 && createJson?.data?.taskId) {
          return res.status(200).json({
            success: false,
            status: 'QUEUING',
            taskId: createJson.data.taskId,
          });
        }
      } catch {
        // Otomatis lanjut ke HF_TOKEN jika Kie.ai saldo kosong
      }
    }

    // 2. CADANGAN OTOMATIS GRATIS: HF_TOKEN
    if (hfToken) {
      const audioUrl = await generateWithHuggingFace(hfToken, `${cleanPrompt}, ${genre}`);
      return res.status(200).json({
        success: true,
        audioUrl,
        title: cleanPrompt.slice(0, 36),
      });
    }

    return res.status(400).json({
      error: 'Saldo Kie.ai kosong dan HF_TOKEN belum diisi. Pasang HF_TOKEN di Vercel atau Server & API.',
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Terjadi kesalahan internal server musik.',
    });
  }
}