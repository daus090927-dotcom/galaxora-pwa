// api/render-video.js
async function callHuggingFaceVideo(hfToken, promptText) {
  const models = ['Lightricks/LTX-Video', 'Wan-AI/Wan2.1-T2V-1.3B'];
  let lastErr = '';

  for (const modelId of models) {
    try {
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
        lastErr = `${modelId} (${res.status}): ${errText.slice(0, 100)}`;
        continue;
      }

      const contentType = res.headers.get('content-type') || 'video/mp4';
      if (!contentType.includes('video') && !contentType.includes('octet-stream')) {
        lastErr = `${modelId}: respon bukan video`;
        continue;
      }

      const arrayBuf = await res.arrayBuffer();
      const base64Video = Buffer.from(arrayBuf).toString('base64');
      return {
        videoUrl: `data:video/mp4;base64,${base64Video}`,
        engine: modelId,
      };
    } catch (e) {
      lastErr = e.message;
    }
  }

  throw new Error(lastErr || 'GPU gratis Hugging Face sedang penuh.');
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
      userFalKey,
      userHfKey,
      taskId,
    } = req.body || {};

    // JALUR BYOK fal.ai (Jika pengguna mengisi API Key fal.ai pribadi)
    if (userFalKey && userFalKey.trim()) {
      const falRes = await fetch('https://fal.run/fal-ai/ltx-video', {
        method: 'POST',
        headers: {
          Authorization: `Key ${userFalKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt || 'Anime scene',
          aspect_ratio: aspectRatio,
        }),
      });
      const falData = await falRes.json();
      const videoUrl = falData?.video?.url || falData?.url;
      if (!falRes.ok || !videoUrl) {
        return res.status(falRes.status || 500).json({
          error: falData?.detail || falData?.error || 'Render fal.ai gagal.',
        });
      }
      return res.status(200).json({ success: true, videoUrl, engine: 'fal-ai' });
    }

    const kieApiKey = (process.env.KIE_API_KEY || '').trim();
    const hfToken = (userHfKey || process.env.HF_TOKEN || '').trim();

    // CEK STATUS TUGAS KIE.AI (Untuk Impor ID maupun polling render Kie.ai)
    if (taskId) {
      if (!kieApiKey) {
        return res.status(400).json({ error: 'KIE_API_KEY belum terpasang di server.' });
      }
      const statusRes = await fetch(
        `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${kieApiKey}` },
        }
      );
      const statusJson = await statusRes.json();
      const info = statusJson?.data || {};
      const state = (info.state || info.status || '').toLowerCase();

      let resultUrls = [];
      if (info.resultJson) {
        try {
          const parsed = typeof info.resultJson === 'string' ? JSON.parse(info.resultJson) : info.resultJson;
          resultUrls = parsed?.resultUrls || parsed?.videos || [];
        } catch {
          resultUrls = [];
        }
      }

      const videoUrl =
        resultUrls[0] ||
        info?.response?.videoUrl ||
        info?.videoUrl ||
        info?.output?.video_url ||
        '';

      if ((state === 'success' || state === 'completed') && videoUrl) {
        return res.status(200).json({ success: true, videoUrl, taskId, engine: 'kie-ai' });
      }
      if (state.includes('fail') || state.includes('error')) {
        return res.status(500).json({ error: info.failMsg || 'Render Kie.ai gagal.' });
      }
      return res.status(200).json({
        success: false,
        status: state || 'processing',
        taskId,
      });
    }

    const cleanPrompt = (prompt || 'Anime character speaking expressively, dramatic lighting').trim();

    // 1. PRIORITAS UTAMA: KIE.AI (Langsung aktif otomatis begitu saldo Kie.ai di-top up)
    if (kieApiKey) {
      try {
        const kiePayload = {
          model: 'bytedance/seedance-2-mini',
          input: {
            prompt: cleanPrompt,
            aspect_ratio: aspectRatio,
            duration: '5',
          },
        };
        if (storyboardImage && storyboardImage.startsWith('http')) {
          kiePayload.input.image_url = storyboardImage;
        }

        const createRes = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${kieApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(kiePayload),
        });
        const createJson = await createRes.json();

        if (createRes.ok && createJson?.code === 200 && createJson?.data?.taskId) {
          return res.status(200).json({
            success: false,
            status: 'queuing',
            taskId: createJson.data.taskId,
            engine: 'kie-ai',
          });
        }
        // Jika saldo Kie.ai habis / error, lanjut otomatis ke blok HF_TOKEN di bawah
      } catch {
        // Lanjut otomatis ke HF_TOKEN
      }
    }

    // 2. CADANGAN OTOMATIS GRATIS: HF_TOKEN (Dipakai saat saldo Kie.ai belum di-top up)
    if (hfToken) {
      try {
        const hfResult = await callHuggingFaceVideo(
          hfToken,
          `${cleanPrompt}, aspect ratio ${aspectRatio}, high quality anime`
        );
        return res.status(200).json({
          success: true,
          videoUrl: hfResult.videoUrl,
          engine: hfResult.engine,
        });
      } catch (hfErr) {
        if (storyboardImage) {
          return res.status(200).json({
            success: true,
            useStoryboardMotion: true,
            engine: 'storyboard-motion',
          });
        }
        return res.status(503).json({
          error: `Saldo Kie.ai kosong & GPU HF sedang sibuk (${hfErr.message}). Unggah foto karakter atau coba lagi.`,
        });
      }
    }

    if (storyboardImage) {
      return res.status(200).json({
        success: true,
        useStoryboardMotion: true,
        engine: 'storyboard-motion',
      });
    }

    return res.status(400).json({
      error: 'Saldo Kie.ai kosong dan HF_TOKEN belum diisi. Pasang HF_TOKEN di Vercel atau menu Server & API.',
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Terjadi kesalahan server video.' });
  }
}