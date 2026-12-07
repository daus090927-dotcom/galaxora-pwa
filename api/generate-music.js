// api/generate-music.js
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
      taskId,
    } = req.body || {};

    // JALUR 1: BYOK fal.ai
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
        title: (prompt || 'Galaxora Track').slice(0, 36),
      });
    }

    // JALUR 2: SERVER KIE.AI (SUNO AI)
    const kieApiKey = process.env.KIE_API_KEY;
    if (!kieApiKey) {
      return res.status(500).json({
        error: 'KIE_API_KEY belum diatur di Environment Variables Vercel.',
      });
    }

    const headers = {
      Authorization: `Bearer ${kieApiKey}`,
      'Content-Type': 'application/json',
    };

    if (taskId) {
      const statusRes = await fetch(
        `https://api.kie.ai/api/v1/generate/record-info?taskId=${encodeURIComponent(taskId)}`,
        { method: 'GET', headers }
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

    const cleanPrompt = (prompt || '').trim();
    if (!cleanPrompt) {
      return res.status(400).json({ error: 'Isi tema atau ide lagu terlebih dahulu.' });
    }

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
      headers,
      body: JSON.stringify(payload),
    });
    const createJson = await createRes.json();

    if (!createRes.ok || createJson?.code !== 200 || !createJson?.data?.taskId) {
      return res.status(createRes.status || 400).json({
        error: createJson?.msg || createJson?.message || 'Gagal memulai pembuatan musik AI.',
      });
    }

    return res.status(200).json({
      success: false,
      status: 'QUEUING',
      taskId: createJson.data.taskId,
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Terjadi kesalahan internal server musik.',
    });
  }
}