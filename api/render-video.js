// api/render-video.js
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
      aspectRatio = '9:16',
      storyboardImage,
      userFalKey,
      taskId,
    } = req.body || {};

    // =========================================================================
    // JALUR 1: BYOK (Jika pengguna mengisi Personal API Key fal.ai sendiri)
    // =========================================================================
    if (userFalKey && userFalKey.trim()) {
      const finalPrompt = (prompt || '').trim() || 'Animate this storyboard scene smoothly with cinematic motion';
      const hasImage = Boolean(storyboardImage && storyboardImage.trim());
      const falEndpoint = hasImage
        ? 'https://fal.run/fal-ai/minimax/video-01/image-to-video'
        : 'https://fal.run/fal-ai/minimax/video-01';

      const falBody = hasImage
        ? { prompt: finalPrompt, image_url: storyboardImage.trim(), prompt_optimizer: true }
        : { prompt: finalPrompt, prompt_optimizer: true };

      const falRes = await fetch(falEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Key ${userFalKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(falBody),
      });

      const falData = await falRes.json();
      if (!falRes.ok || !falData?.video?.url) {
        return res.status(falRes.status || 500).json({
          error: falData?.detail || falData?.error || 'Render fal.ai pribadi gagal.',
        });
      }

      return res.status(200).json({
        success: true,
        videoUrl: falData.video.url,
        provider: 'fal-byok',
      });
    }

    // =========================================================================
    // JALUR 2: SERVER KIE.AI (Text-to-Video & Storyboard Image-to-Video)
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

    // Fungsi bantuan upload foto storyboard base64 ke Kie.ai agar mendapat URL publik
    const uploadStoryboardToKie = async (imgData) => {
      if (!imgData) return null;
      if (imgData.startsWith('http://') || imgData.startsWith('https://')) {
        return imgData;
      }

      const uploadRes = await fetch('https://kieai.redpandaai.co/api/file-base64-upload', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          base64Data: imgData,
          uploadPath: 'galaxora/storyboards',
          fileName: `storyboard_${Date.now()}.jpg`,
        }),
      });

      const uploadJson = await uploadRes.json();
      const hostedUrl =
        uploadJson?.data?.downloadUrl ||
        uploadJson?.data?.fileUrl ||
        uploadJson?.data?.url ||
        uploadJson?.url;

      if (!uploadRes.ok || !hostedUrl) {
        throw new Error(uploadJson?.msg || 'Gagal mengunggah foto storyboard ke server AI.');
      }
      return hostedUrl;
    };

    const checkKieTaskStatus = async (id) => {
      const statusRes = await fetch(
        `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(id)}`,
        { method: 'GET', headers }
      );
      const statusJson = await statusRes.json();
      const info = statusJson?.data || {};
      const state = (info.state || info.status || '').toLowerCase();

      if (state === 'success' || state === 'completed') {
        let resultObj = info.resultJson;
        if (typeof resultObj === 'string') {
          try {
            resultObj = JSON.parse(resultObj);
          } catch {
            resultObj = {};
          }
        }
        const videoUrl =
          resultObj?.resultUrls?.[0] ||
          resultObj?.videoUrl ||
          resultObj?.url ||
          info?.videoUrl;

        if (!videoUrl) {
          return { done: true, error: 'Video selesai diproses tetapi URL MP4 kosong.' };
        }
        return { done: true, videoUrl };
      }

      if (state === 'fail' || state === 'failed' || state === 'error') {
        return {
          done: true,
          error: info.failMsg || info.errorMsg || 'Render gagal di server Kie.ai.',
        };
      }

      return { done: false };
    };

    // A. Polling status taskId
    if (taskId) {
      const check = await checkKieTaskStatus(taskId);
      if (check.error) {
        return res.status(500).json({ error: check.error });
      }
      if (check.done && check.videoUrl) {
        return res.status(200).json({
          success: true,
          videoUrl: check.videoUrl,
          taskId,
        });
      }
      return res.status(200).json({
        success: false,
        status: 'processing',
        taskId,
      });
    }

    // B. Permintaan render BARU (dengan atau tanpa foto storyboard)
    const hasStoryboard = Boolean(storyboardImage && storyboardImage.trim());
    const cleanPrompt =
      (prompt || '').trim() ||
      (hasStoryboard ? 'Animate this storyboard scene smoothly with natural character motion and camera movement' : '');

    if (!cleanPrompt) {
      return res.status(400).json({ error: 'Isi naskah adegan atau unggah foto storyboard terlebih dahulu.' });
    }

    const inputPayload = {
      prompt: cleanPrompt,
      aspect_ratio: aspectRatio,
      resolution: '480p',
      duration: '5',
    };

    if (hasStoryboard) {
      const hostedStoryboardUrl = await uploadStoryboardToKie(storyboardImage.trim());
      if (hostedStoryboardUrl) {
        inputPayload.image_urls = [hostedStoryboardUrl];
      }
    }

    const createRes = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'bytedance/seedance-2-mini',
        input: inputPayload,
      }),
    });

    const createJson = await createRes.json();

    if (!createRes.ok || createJson?.code !== 200 || !createJson?.data?.taskId) {
      return res.status(createRes.status || 400).json({
        error: createJson?.msg || createJson?.message || 'Gagal membuat tugas render di Kie.ai.',
      });
    }

    const newTaskId = createJson.data.taskId;

    for (let i = 0; i < 7; i++) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      const check = await checkKieTaskStatus(newTaskId);
      if (check.error) {
        return res.status(500).json({ error: check.error });
      }
      if (check.done && check.videoUrl) {
        return res.status(200).json({
          success: true,
          videoUrl: check.videoUrl,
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
      error: err?.message || 'Terjadi kesalahan internal pada server Vercel.',
    });
  }
}