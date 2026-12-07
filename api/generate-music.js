// api/generate-music.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method tidak diizinkan. Gunakan POST.' });
  }

  try {
    const {
      prompt,
      genre = 'Pop Modern',
      instrumental = false,
      customLyrics = '',
      userFalKey,
      taskId,
    } = req.body || {};

    // =========================================================================
    // JALUR 1: BYOK (Jika pengguna mengisi Personal API Key fal.ai sendiri)
    // =========================================================================
    if (userFalKey && userFalKey.trim()) {
      if (!prompt || !prompt.trim()) {
        return res.status(400).json({ error: 'Deskripsi musik tidak boleh kosong.' });
      }

      const falRes = await fetch('https://fal.run/fal-ai/stable-audio', {
        method: 'POST',
        headers: {
          Authorization: `Key ${userFalKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `${genre}, ${prompt.trim()}`,
          seconds_total: 30,
        }),
      });

      const falData = await falRes.json();
      const audioUrl = falData?.audio_file?.url || falData?.audio?.url;
      if (!falRes.ok || !audioUrl) {
        return res.status(falRes.status || 500).json({
          error: falData?.detail || falData?.error || 'Generate musik fal.ai pribadi gagal.',
        });
      }

      return res.status(200).json({
        success: true,
        audioUrl,
        title: prompt.trim().slice(0, 40),
        provider: 'fal-byok',
      });
    }

    // =========================================================================
    // JALUR 2: SERVER KIE.AI (Suno Music Generation)
    // =========================================================================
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

    const checkMusicStatus = async (id) => {
      const statusRes = await fetch(
        `https://api.kie.ai/api/v1/generate/record-info?taskId=${encodeURIComponent(id)}`,
        { method: 'GET', headers }
      );
      const statusJson = await statusRes.json();
      const info = statusJson?.data || {};
      const state = (info.status || info.state || '').toUpperCase();

      if (state === 'SUCCESS' || state === 'FIRST_SUCCESS') {
        const tracks = info?.response?.sunoData || info?.sunoData || [];
        const firstTrack = tracks[0] || {};
        const audioUrl = firstTrack.audioUrl || firstTrack.streamAudioUrl || firstTrack.url;

        if (!audioUrl) {
          return { done: true, error: 'Lagu selesai diproses tetapi URL audio kosong.' };
        }

        return {
          done: true,
          audioUrl,
          title: firstTrack.title || 'GALAXORA AI Track',
          coverUrl: firstTrack.imageUrl || '',
        };
      }

      if (
        state === 'CREATE_TASK_FAILED' ||
        state === 'GENERATE_AUDIO_FAILED' ||
        state === 'CALLBACK_EXCEPTION' ||
        state === 'SENSITIVE_WORD_ERROR' ||
        state === 'FAILED'
      ) {
        return {
          done: true,
          error: info.errorMessage || info.failMsg || 'Generate musik gagal di server Kie.ai.',
        };
      }

      return { done: false };
    };

    // A. Polling status jika taskId sudah ada
    if (taskId) {
      const check = await checkMusicStatus(taskId);
      if (check.error) {
        return res.status(500).json({ error: check.error });
      }
      if (check.done && check.audioUrl) {
        return res.status(200).json({
          success: true,
          audioUrl: check.audioUrl,
          title: check.title,
          coverUrl: check.coverUrl,
          taskId,
        });
      }
      return res.status(200).json({
        success: false,
        status: 'processing',
        taskId,
      });
    }

    // B. Buat tugas musik baru di Kie.ai
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: 'Ide atau deskripsi lagu wajib diisi.' });
    }

    const hasCustomLyrics = !instrumental && customLyrics && customLyrics.trim().length > 0;
    const payload = hasCustomLyrics
      ? {
          customMode: true,
          instrumental: false,
          model: 'V3_5',
          style: genre,
          title: prompt.trim().slice(0, 60),
          prompt: customLyrics.trim(),
          callBackUrl: 'https://galaxora-pwa.vercel.app/api/generate-music',
        }
      : {
          customMode: false,
          instrumental: Boolean(instrumental),
          model: 'V3_5',
          prompt: `${genre} style song: ${prompt.trim()}`.slice(0, 480),
          callBackUrl: 'https://galaxora-pwa.vercel.app/api/generate-music',
        };

    const createRes = await fetch('https://api.kie.ai/api/v1/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    const createJson = await createRes.json();
    const newTaskId = createJson?.data?.taskId;

    if (!createRes.ok || createJson?.code !== 200 || !newTaskId) {
      return res.status(createRes.status || 400).json({
        error: createJson?.msg || createJson?.message || 'Gagal memulai generate musik di Kie.ai.',
      });
    }

    // Cek cepat selama ~30 detik sebelum mengembalikan taskId ke polling frontend
    for (let i = 0; i < 6; i++) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      const check = await checkMusicStatus(newTaskId);
      if (check.error) {
        return res.status(500).json({ error: check.error });
      }
      if (check.done && check.audioUrl) {
        return res.status(200).json({
          success: true,
          audioUrl: check.audioUrl,
          title: check.title,
          coverUrl: check.coverUrl,
          taskId: newTaskId,
        });
      }
    }

    return res.status(200).json({
      success: false,
      status: 'processing',
      taskId: newTaskId,
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Terjadi kesalahan internal pada server musik Vercel.',
    });
  }
}