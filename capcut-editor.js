// capcut-editor.js — Galaxora Cut Pro: MP4 Export, Pinch-to-Zoom, Cutout BG, Speed Curve, Text Anim & AI Music
(function () {
  const hostSection = document.getElementById('tab-editor');
  if (!hostSection) return;

  // =========================================================
  // DETEKSI FORMAT EXPORT MP4 NATIVE
  // =========================================================
  function getBestExportMime() {
    const types = [
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4;codecs=avc1',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm',
    ];
    for (const t of types) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) {
        return { mime: t, isMp4: t.includes('mp4'), ext: t.includes('mp4') ? 'mp4' : 'webm' };
      }
    }
    return { mime: '', isMp4: false, ext: 'webm' };
  }

  const exportFormatInfo = getBestExportMime();

  // =========================================================
  // KOLEKSI TEMPLATE BAWAAN CAPCUT (DONGHUA, ANIME 3D & BEBAS)
  // =========================================================
  const CAPCUT_TEMPLATES = [
    {
      id: 'tpl_donghua_battle',
      category: 'donghua',
      badge: '🔥 Donghua 3D',
      title: 'Donghua Kultivasi & Pertarungan Epik',
      desc: 'Intro judul emas, garis kecepatan jurus, transisi flash & BGM pertarungan.',
      duration: '5.0d',
      aspect: '16:9',
      bgMode: 'blur',
      bgmId: 'anime_battle',
      bgmName: 'Anime Battle Epic',
      vfx: 'speedlines',
      filter: 'saturate(1.5) contrast(1.16)',
      transition: 'flash',
      speedCurve: 'hero',
      sfx: 'slash',
      titleText: 'EPISODE 1: KEBANGKITAN JIWA',
      titleStyle: 'yellow_box',
      titleColor: '#0F172A',
      subText: 'Kekuatan sejati baru saja dimulai!',
      subStyle: 'outline',
      subColor: '#FACC15',
      gradient: 'from-amber-500 via-orange-600 to-rose-700',
    },
    {
      id: 'tpl_anime_drama',
      category: 'donghua',
      badge: '🎬 Anime 3D',
      title: 'Drama Anak SMA & Monolog Senja',
      desc: 'Nuansa hangat senja, partikel cahaya, animasi teks ketik & piano haru.',
      duration: '6.0d',
      aspect: '16:9',
      bgMode: 'blur',
      bgmId: 'sad_piano',
      bgmName: 'Piano Sedih & Haru',
      vfx: 'particles',
      filter: 'sepia(0.32) saturate(1.42) brightness(1.06)',
      transition: 'fade',
      speedCurve: 'normal',
      sfx: 'wind',
      titleText: 'CERITA KITA DI ATAP SEKOLAH',
      titleStyle: 'box',
      titleColor: '#FFFFFF',
      subText: 'Jangan pernah menyerah pada mimpimu.',
      subStyle: 'outline',
      subColor: '#FFFFFF',
      gradient: 'from-indigo-500 via-purple-600 to-pink-600',
    },
    {
      id: 'tpl_detective_mystery',
      category: 'donghua',
      badge: '🕵️ Misteri',
      title: 'Kasus Detektif & Plot Twist Malam',
      desc: 'Filter malam gelap, efek hujan dramatis, detak jantung & teks neon.',
      duration: '5.0d',
      aspect: '16:9',
      bgMode: 'blur',
      bgmId: 'detective_mystery',
      bgmName: 'Misteri Detektif',
      vfx: 'rain',
      filter: 'brightness(0.8) contrast(1.32) hue-rotate(195deg)',
      transition: 'zoom',
      speedCurve: 'montage',
      sfx: 'heartbeat',
      titleText: 'PETUNJUK TERAKHIR',
      titleStyle: 'neon',
      titleColor: '#00E5FF',
      subText: 'Siapa dalang di balik semua kejadian ini?',
      subStyle: 'box',
      subColor: '#FFFFFF',
      gradient: 'from-slate-800 via-cyan-900 to-blue-950',
    },
    {
      id: 'tpl_jj_viral',
      category: 'bebas',
      badge: '⚡ Jedag-Jedug',
      title: 'Jedag-Jedug Phonk & Velocity Beat',
      desc: 'Rasio 9:16 TikTok/Shorts, kurva kecepatan Bullet, glitch RGB & bass Phonk.',
      duration: '5.0d',
      aspect: '9:16',
      bgMode: 'blur',
      bgmId: 'phonk_action',
      bgmName: 'Phonk Jedag-Jedug',
      vfx: 'glitch',
      filter: 'contrast(1.42) saturate(1.3)',
      transition: 'shake',
      speedCurve: 'bullet',
      sfx: 'boom',
      titleText: 'MODE SERIUS AKTIF 🔥',
      titleStyle: 'yellow_box',
      titleColor: '#0F172A',
      subText: 'GAS TERUS TANPA REM!',
      subStyle: 'neon',
      subColor: '#00E5FF',
      gradient: 'from-cyan-500 via-blue-600 to-indigo-800',
    },
    {
      id: 'tpl_vlog_chill',
      category: 'bebas',
      badge: '🌅 Edit Bebas',
      title: 'Aesthetic Daily Vlog & Lo-Fi Chill',
      desc: 'Warna pastel lembut, transisi fade halus & musik Lo-Fi santai.',
      duration: '5.0d',
      aspect: '9:16',
      bgMode: 'blur',
      bgmId: 'lofi_sunset',
      bgmName: 'Lo-Fi Senja Chill',
      vfx: 'none',
      filter: 'brightness(1.07) contrast(0.95) saturate(1.22)',
      transition: 'fade',
      speedCurve: 'normal',
      sfx: 'sparkle',
      titleText: 'DAILY VLOG • HARI INI',
      titleStyle: 'box',
      titleColor: '#FFFFFF',
      subText: 'Menikmati sore yang tenang.',
      subStyle: 'outline',
      subColor: '#FFFFFF',
      gradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    },
    {
      id: 'tpl_comedy_skit',
      category: 'bebas',
      badge: '😂 Komedi',
      title: 'Sketsa Komedi & Momen Kocak',
      desc: 'Warna cerah, efek bonk lucu, teks pop & BGM komedi ceria.',
      duration: '5.0d',
      aspect: '16:9',
      bgMode: 'blur',
      bgmId: 'comedy_fun',
      bgmName: 'Komedi & Lucu',
      vfx: 'none',
      filter: 'saturate(1.45) contrast(1.1)',
      transition: 'zoom',
      speedCurve: 'jumpcut',
      sfx: 'bonk',
      titleText: 'KETIKA EKSPEKTASI VS REALITA',
      titleStyle: 'yellow_box',
      titleColor: '#0F172A',
      subText: 'Lah kok malah begini?!',
      subStyle: 'outline',
      subColor: '#FFFFFF',
      gradient: 'from-yellow-500 via-amber-500 to-orange-600',
    },
  ];

  // =========================================================
  // KURVA KECEPATAN (SPEED CURVE PRESETS ALA CAPCUT)
  // =========================================================
  const SPEED_CURVES = {
    normal: { label: 'Normal', points: [1.0, 1.0, 1.0, 1.0, 1.0] },
    montage: { label: 'Montage', points: [1.8, 1.4, 0.45, 1.4, 1.8] },
    hero: { label: 'Hero', points: [0.45, 0.55, 1.75, 1.4, 1.0] },
    bullet: { label: 'Bullet', points: [2.1, 1.6, 0.4, 0.5, 1.6] },
    jumpcut: { label: 'Jump Cut', points: [1.7, 0.55, 1.75, 0.55, 1.7] },
  };

  function getSpeedMultiplierAtProgress(curveKey, progress01) {
    const curve = SPEED_CURVES[curveKey] || SPEED_CURVES.normal;
    const pts = curve.points;
    const clamped = Math.max(0, Math.min(0.999, progress01));
    const scaled = clamped * (pts.length - 1);
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const p1 = pts[idx];
    const p2 = pts[Math.min(pts.length - 1, idx + 1)];
    return p1 + (p2 - p1) * frac;
  }

  function renderSpeedCurveSvg(curveKey) {
    const pts = (SPEED_CURVES[curveKey] || SPEED_CURVES.normal).points;
    const w = 240;
    const h = 44;
    const coords = pts.map((val, i) => {
      const x = Math.round((i / (pts.length - 1)) * (w - 16)) + 8;
      const normY = Math.min(1, Math.max(0, (val - 0.3) / 2.0));
      const y = Math.round(h - 8 - normY * (h - 16));
      return { x, y };
    });
    const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
    const dots = coords.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="3.5" fill="#00E5FF" />`).join('');
    return `
      <svg viewBox="0 0 ${w} ${h}" class="w-full h-11 bg-black/40 rounded-lg border border-white/10">
        <line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="rgba(255,255,255,0.12)" stroke-dasharray="4 4" />
        <path d="${pathD}" fill="none" stroke="#00E5FF" stroke-width="2.5" stroke-linecap="round" />
        ${dots}
      </svg>
    `;
  }

  // =========================================================
  // STRUKTUR UI CAPCUT HUB + WORKSPACE TIMELINE LENGKAP
  // =========================================================
  hostSection.className = 'hidden fade-in h-screen md:h-[760px] flex flex-col bg-[#0A0B0E] text-white select-none';
  hostSection.innerHTML = `
    <!-- VIEW A: BERANDA CAPCUT & TEMPAT TEMPLETAN -->
    <div id="ccHubView" class="flex-1 flex flex-col overflow-hidden bg-[#0A0B0E]">
      <div class="h-13 px-4 py-3 border-b border-white/[0.07] flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2.5">
          <button type="button" onclick="switchTab('home')" class="w-8 h-8 rounded-lg bg-white/[0.07] hover:bg-white/15 flex items-center justify-center text-slate-200" title="Kembali ke Galaxora">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
          </button>
          <div>
            <h2 class="text-sm font-extrabold tracking-tight flex items-center gap-1.5">
              <span>Galaxora Cut</span>
              <span class="px-1.5 py-0.5 rounded bg-[#00E5FF]/20 text-[#00E5FF] text-[9.5px] font-extrabold">${exportFormatInfo.ext.toUpperCase()} READY</span>
            </h2>
          </div>
        </div>

        <button type="button" onclick="ccStartNewWorkspace('bebas')" class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold text-cyan-300 flex items-center gap-1">
          <i data-lucide="clapperboard" class="w-3.5 h-3.5"></i>
          <span>Buka Timeline</span>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-4 space-y-5">
        <!-- SUB-VIEW 1: BERANDA DUAL EDITING -->
        <div id="ccHubTab-home" class="space-y-5">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <!-- Pengeditan 1: Anime 3D & Donghua -->
            <div onclick="ccStartNewWorkspace('donghua')" class="cursor-pointer rounded-2xl p-4 bg-gradient-to-br from-[#584CF4] via-[#4338CA] to-[#1E1B4B] border border-indigo-400/30 shadow-lg shadow-indigo-500/20 hover:scale-[0.99] transition flex items-center justify-between">
              <div class="space-y-1">
                <span class="inline-block px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[9.5px] font-black uppercase">Pengeditan 1 • Anime 3D & Donghua</span>
                <h3 class="text-base font-extrabold text-white">Studio Edit Donghua 3D</h3>
                <p class="text-[11px] text-indigo-200">Cutout latar belakang, efek jurus, aura partikel & subtitel donghua.</p>
              </div>
              <div class="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 ml-3">
                <i data-lucide="sparkles" class="w-6 h-6 text-amber-300"></i>
              </div>
            </div>

            <!-- Pengeditan 2: Edit Video Bebas -->
            <div onclick="ccStartNewWorkspace('bebas')" class="cursor-pointer rounded-2xl p-4 bg-gradient-to-br from-[#00E5FF] via-[#0284C7] to-[#0F172A] border border-cyan-300/30 shadow-lg shadow-cyan-500/20 hover:scale-[0.99] transition flex items-center justify-between">
              <div class="space-y-1">
                <span class="inline-block px-2 py-0.5 rounded-md bg-slate-950 text-[#00E5FF] text-[9.5px] font-black uppercase">Pengeditan 2 • Multi-Track</span>
                <h3 class="text-base font-extrabold text-white">Proyek Baru (Edit Bebas)</h3>
                <p class="text-[11px] text-cyan-100">Pinch-zoom timeline, geser urutan klip, kurva kecepatan & export MP4.</p>
              </div>
              <div class="w-11 h-11 rounded-2xl bg-slate-950/30 flex items-center justify-center shrink-0 ml-3">
                <i data-lucide="plus" class="w-6 h-6 text-white stroke-[2.8]"></i>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-2 text-center">
            <button type="button" onclick="ccSwitchHubTab('templates')" class="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 space-y-1">
              <i data-lucide="layout-template" class="w-5 h-5 mx-auto text-cyan-400"></i>
              <p class="text-[10.5px] font-bold">Template</p>
            </button>
            <button type="button" onclick="ccStartNewWorkspace('donghua'); openPickerModal();" class="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 space-y-1">
              <i data-lucide="film" class="w-5 h-5 mx-auto text-amber-400"></i>
              <p class="text-[10.5px] font-bold">Galeri AI</p>
            </button>
            <button type="button" onclick="ccStartNewWorkspace('bebas'); document.getElementById('editorUploadVideoInput').click();" class="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 space-y-1">
              <i data-lucide="folder-up" class="w-5 h-5 mx-auto text-emerald-400"></i>
              <p class="text-[10.5px] font-bold">Impor HP/PC</p>
            </button>
            <button type="button" onclick="ccQuickAutoCut()" class="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 space-y-1">
              <i data-lucide="wand-2" class="w-5 h-5 mx-auto text-purple-400"></i>
              <p class="text-[10.5px] font-bold">Auto Cut</p>
            </button>
          </div>

          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <h4 class="text-xs uppercase tracking-wider font-extrabold text-slate-400">Template Populer Siap Pakai</h4>
              <button type="button" onclick="ccSwitchHubTab('templates')" class="text-xs font-bold text-[#00E5FF]">Lihat Semua →</button>
            </div>
            <div id="ccHubFeaturedTemplates" class="grid grid-cols-1 sm:grid-cols-3 gap-3"></div>
          </div>

          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <h4 class="text-xs uppercase tracking-wider font-extrabold text-slate-400">Draf Proyek Kamu</h4>
              <span class="text-[10.5px] text-slate-500">Tersimpan otomatis</span>
            </div>
            <div id="ccSavedDraftsList" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5"></div>
          </div>
        </div>

        <!-- SUB-VIEW 2: TEMPAT TEMPLETAN LENGKAP -->
        <div id="ccHubTab-templates" class="hidden space-y-4">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 class="text-base font-extrabold text-white">Tempat Templetan CapCut</h3>
              <p class="text-[11px] text-slate-400">Pilih template, masukkan klipmu, efek & kurva kecepatan langsung terpasang.</p>
            </div>
            <div class="flex gap-1.5">
              <button type="button" onclick="ccFilterTemplates('all', this)" class="tpl-cat-btn px-3 py-1 rounded-full bg-[#00E5FF] text-slate-950 text-[11px] font-extrabold">Semua</button>
              <button type="button" onclick="ccFilterTemplates('donghua', this)" class="tpl-cat-btn px-3 py-1 rounded-full bg-white/10 text-slate-300 text-[11px] font-bold">⚔️ Anime 3D / Donghua</button>
              <button type="button" onclick="ccFilterTemplates('bebas', this)" class="tpl-cat-btn px-3 py-1 rounded-full bg-white/10 text-slate-300 text-[11px] font-bold">🔥 Video Bebas</button>
            </div>
          </div>

          <div id="ccFullTemplatesGrid" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5"></div>
        </div>
      </div>

      <div class="h-14 bg-[#0D0F14] border-t border-white/[0.08] flex items-center justify-around shrink-0">
        <button type="button" id="hubNav-home" onclick="ccSwitchHubTab('home')" class="flex flex-col items-center gap-0.5 text-[#00E5FF]">
          <i data-lucide="scissors" class="w-4 h-4"></i>
          <span class="text-[10.5px] font-extrabold">Edit (2 Mode)</span>
        </button>
        <button type="button" id="hubNav-templates" onclick="ccSwitchHubTab('templates')" class="flex flex-col items-center gap-0.5 text-slate-400 hover:text-white">
          <i data-lucide="layout-template" class="w-4 h-4"></i>
          <span class="text-[10.5px] font-bold">Template</span>
        </button>
      </div>
    </div>

    <!-- VIEW B: WORKSPACE TIMELINE EDITOR CAPCUT -->
    <div id="ccEditorWorkspace" class="hidden flex-1 flex flex-col overflow-hidden">
      <!-- 1. TOP BAR WORKSPACE -->
      <div class="h-12 px-3 bg-[#0A0B0E] border-b border-white/[0.07] flex items-center justify-between shrink-0">
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="ccReturnToHub()" class="w-8 h-8 rounded-lg bg-white/[0.07] hover:bg-white/15 flex items-center justify-center text-slate-200" title="Kembali ke Beranda CapCut">
            <i data-lucide="chevron-left" class="w-5 h-5"></i>
          </button>
          <span id="ccWorkspaceModeBadge" class="px-2 py-0.5 rounded bg-indigo-500/30 text-indigo-200 text-[10px] font-extrabold">Donghua 3D</span>
        </div>

        <div class="flex items-center gap-1.5">
          <select id="edResolutionSelect" class="bg-white/[0.08] text-white text-[10px] font-bold px-2 py-1 rounded-md focus:outline-none cursor-pointer">
            <option value="1080p" class="text-slate-900">1080p • ${exportFormatInfo.ext.toUpperCase()}</option>
            <option value="720p" class="text-slate-900">720p • ${exportFormatInfo.ext.toUpperCase()}</option>
          </select>
          <button type="button" onclick="ccUndo()" class="p-1.5 rounded bg-white/[0.07] text-slate-300 hover:text-white" title="Undo">
            <i data-lucide="undo-2" class="w-3.5 h-3.5"></i>
          </button>
          <button type="button" onclick="ccRedo()" class="p-1.5 rounded bg-white/[0.07] text-slate-300 hover:text-white" title="Redo">
            <i data-lucide="redo-2" class="w-3.5 h-3.5"></i>
          </button>
          <button type="button" onclick="ccSaveProjectDraft()" class="p-1.5 rounded bg-white/[0.07] text-amber-300 hover:bg-white/15" title="Simpan Draf">
            <i data-lucide="save" class="w-3.5 h-3.5"></i>
          </button>
        </div>

        <button id="btnExportEditedVideo" onclick="ccExportProject()" class="spring-btn px-3 py-1.5 rounded-md bg-[#00E5FF] hover:bg-[#38BDF8] text-[#050811] text-[11px] font-extrabold tracking-wide shadow-md shadow-cyan-500/20">
          <span id="btnExportEditedText">Export ${exportFormatInfo.ext.toUpperCase()}</span>
        </button>
      </div>

      <!-- 2. PREVIEW VIEWPORT (DIRECT DRAG, SNAP & BOUNDING BOX) -->
      <div class="flex-1 min-h-0 bg-[#050608] relative flex items-center justify-center p-2 overflow-hidden">
        <div class="relative w-full h-full max-w-[820px] flex items-center justify-center">
          <canvas id="editorCanvas" width="1280" height="720" class="max-w-full max-h-full rounded-md shadow-2xl border border-white/[0.06] bg-black touch-none cursor-move"></canvas>
          <video id="editorPreviewVideo" class="hidden" playsinline crossorigin="anonymous"></video>
          <audio id="editorPreviewBgm" class="hidden" loop crossorigin="anonymous"></audio>
          <audio id="editorAssetPreviewPlayer" class="hidden"></audio>

          <div id="editorEmptyOverlay" class="absolute inset-0 flex flex-col items-center justify-center text-center p-5 bg-[#0A0B0E]/95 rounded-xl">
            <button type="button" onclick="openPickerModal()" class="w-12 h-12 rounded-2xl bg-[#00E5FF] text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/25 mb-2.5 hover:scale-105 transition">
              <i data-lucide="plus" class="w-6 h-6 stroke-[2.8]"></i>
            </button>
            <p id="ccEmptyOverlayTitle" class="text-sm font-extrabold text-white">Tambahkan Video atau Foto</p>
            <p class="text-[11px] text-slate-400 mt-1 max-w-xs">Ambil klip dari galeri Galaxora AI, unggah file HP/PC, atau terapkan Template instan.</p>
            <div class="flex items-center flex-wrap justify-center gap-2 mt-3">
              <button type="button" onclick="openPickerModal()" class="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-cyan-300">
                Pilih Galeri
              </button>
              <button type="button" onclick="document.getElementById('editorUploadVideoInput').click()" class="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white">
                Unggah Video/Foto
              </button>
              <button type="button" onclick="ccReturnToHub(); ccSwitchHubTab('templates');" class="px-3.5 py-1.5 rounded-lg bg-amber-400/20 text-amber-300 text-xs font-bold">
                ✨ Pilih Template
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. TRANSPORT & KEYFRAME BAR -->
      <div class="h-10 px-3.5 bg-[#0D0F14] border-t border-b border-white/[0.06] flex items-center justify-between shrink-0">
        <div class="text-[11px] font-bold tabular-nums">
          <span id="editorCurTimeLabel" class="text-white">00:00.0</span>
          <span class="text-slate-500"> / </span>
          <span id="editorTotTimeLabel" class="text-slate-400">00:00.0</span>
        </div>

        <div class="flex items-center gap-3">
          <button type="button" onclick="ccStepPlayhead(-0.1)" class="p-1 text-slate-300 hover:text-white" title="Mundur 1 Frame">
            <i data-lucide="skip-back" class="w-4 h-4"></i>
          </button>
          <button type="button" onclick="ccTogglePlay()" class="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition">
            <i id="editorPlayIcon" data-lucide="play" class="w-4 h-4 fill-current"></i>
          </button>
          <button type="button" onclick="ccStepPlayhead(0.1)" class="p-1 text-slate-300 hover:text-white" title="Maju 1 Frame">
            <i data-lucide="skip-forward" class="w-4 h-4"></i>
          </button>
        </div>

        <div class="flex items-center gap-1.5">
          <button type="button" onclick="ccToggleKeyframe()" class="px-2 py-1 rounded bg-white/[0.08] hover:bg-white/15 text-[10.5px] font-bold text-amber-300" title="Tambah/Hapus Keyframe Kamera">
            ◇+
          </button>
          <button type="button" onclick="ccSplitAtPlayhead()" class="px-2 py-1 rounded bg-white/[0.08] hover:bg-white/15 text-[10.5px] font-bold text-cyan-300 flex items-center gap-1">
            <i data-lucide="scissors" class="w-3 h-3"></i>
            <span>Bagi</span>
          </button>
        </div>
      </div>

      <!-- 4. MAGNETIC MULTI-TRACK TIMELINE (PINCH-TO-ZOOM + DRAG REORDER CLIPS) -->
      <div class="h-[192px] md:h-[208px] bg-[#111319] relative flex flex-col overflow-hidden shrink-0">
        <div class="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
          <div class="w-3 h-2.5 bg-white rounded-b-sm shadow"></div>
          <div class="w-[2px] flex-1 bg-white shadow-[0_0_8px_rgba(255,255,255,0.95)]"></div>
        </div>

        <div class="h-5 bg-[#0D0F14] border-b border-white/[0.06] flex items-center justify-between px-3 text-[9px] font-bold text-slate-400 shrink-0">
          <span>Cubitan 2 jari / Ctrl+Scroll untuk zoom • Tahan klip untuk geser urutan</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="ccZoomTimeline(-14)" class="px-1.5 rounded bg-white/10 text-white">-</button>
            <span id="tlZoomLabel">100%</span>
            <button type="button" onclick="ccZoomTimeline(14)" class="px-1.5 rounded bg-white/10 text-white">+</button>
          </div>
        </div>

        <div id="timelineScrollBox" onscroll="ccOnTimelineScroll()" class="flex-1 overflow-x-auto overflow-y-auto no-scrollbar py-1.5 space-y-1.5 relative touch-pan-x">
          <div id="timelineInnerStage" class="relative min-w-full" style="padding-left: 50%; padding-right: 50%;">
            <div id="timelineRulerTicks" class="h-4 flex items-end border-b border-white/10 mb-1 text-[9px] text-slate-400 font-mono"></div>

            <!-- Track 1: Filmstrip Video / Foto (Drag & Drop Reorder) -->
            <div class="flex items-center h-[54px] mb-1">
              <div id="editorVideoTrackRow" class="flex items-center"></div>
              <button type="button" onclick="openPickerModal()" class="ml-2 w-9 h-11 rounded-lg bg-white text-black flex items-center justify-center shrink-0 shadow hover:scale-105 transition" title="Tambah Klip">
                <i data-lucide="plus" class="w-5 h-5 stroke-[2.8]"></i>
              </button>
              <input type="file" id="editorUploadVideoInput" accept="video/*,image/*" multiple class="hidden" onchange="ccHandleMediaUpload(this)" />
            </div>

            <!-- Track 2: Overlay PIP -->
            <div id="editorOverlayTrackRow" class="relative h-5 mb-1 bg-indigo-950/35 rounded"></div>
            <input type="file" id="editorUploadOverlayInput" accept="image/*" class="hidden" onchange="ccHandleOverlayUpload(this)" />

            <!-- Track 3: Multi-Text & Sticker -->
            <div id="editorTextTrackRow" class="relative h-5 mb-1 bg-amber-950/35 rounded"></div>

            <!-- Track 4: Audio, BGM, SFX & Voiceover -->
            <div id="editorAudioTrackRow" class="relative h-5 bg-teal-950/35 rounded"></div>
          </div>
        </div>
      </div>

      <!-- 5. CONTEXTUAL ASSET & AI PARAMETER DRAWER -->
      <div id="capcutSubDrawer" class="hidden bg-[#151821] border-t border-white/10 px-3.5 py-2.5 space-y-2 shrink-0 max-h-[245px] overflow-y-auto">
        <div class="flex items-center justify-between">
          <span id="capcutDrawerTitle" class="text-xs font-extrabold text-cyan-400">Alat CapCut</span>
          <button type="button" onclick="ccCloseDrawer()" class="p-1 rounded bg-white/10 text-slate-300 hover:text-white">
            <i data-lucide="chevron-down" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- A. KURVA KECEPATAN (SPEED CURVE) & TRIM -->
        <div id="cc-panel-speed" class="hidden space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[10.5px] font-bold text-slate-300">Kurva Kecepatan (Speed Curve)</span>
            <span id="ccCurveActiveLabel" class="text-[10.5px] font-extrabold text-cyan-400">Normal</span>
          </div>
          <div id="ccSpeedCurveGraphBox"></div>
          <div class="grid grid-cols-5 gap-1 text-center">
            <button type="button" onclick="ccSetSpeedCurve('normal')" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold">Normal</button>
            <button type="button" onclick="ccSetSpeedCurve('montage')" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-cyan-300">Montage</button>
            <button type="button" onclick="ccSetSpeedCurve('hero')" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-amber-300">Hero</button>
            <button type="button" onclick="ccSetSpeedCurve('bullet')" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-rose-400">Bullet</button>
            <button type="button" onclick="ccSetSpeedCurve('jumpcut')" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-emerald-300">Jump Cut</button>
          </div>
          <div class="grid grid-cols-4 gap-1.5 pt-1 border-t border-white/10">
            <div>
              <label class="text-[9px] text-slate-400 block">Speed Tetap</label>
              <select id="edFixedSpeedSelect" onchange="ccSetSpeed(Number(this.value))" class="w-full rounded bg-white/10 px-1.5 py-1 text-[10.5px] font-bold text-white focus:outline-none">
                <option value="0.5" class="text-slate-900">0.5x</option>
                <option value="0.75" class="text-slate-900">0.75x</option>
                <option value="1" selected class="text-slate-900">1.0x</option>
                <option value="1.5" class="text-slate-900">1.5x</option>
                <option value="2" class="text-slate-900">2.0x</option>
              </select>
            </div>
            <div>
              <label class="text-[9px] text-slate-400 block">Trim Awal (d)</label>
              <input id="edTrimStart" type="number" min="0" step="0.1" value="0" onchange="ccUpdateClipTrimZoom()" class="w-full rounded bg-white/10 px-2 py-1 text-[10.5px] font-bold text-white focus:outline-none" />
            </div>
            <div>
              <label class="text-[9px] text-slate-400 block">Trim Akhir (d)</label>
              <input id="edTrimEnd" type="number" min="0.5" step="0.1" value="5" onchange="ccUpdateClipTrimZoom()" class="w-full rounded bg-white/10 px-2 py-1 text-[10.5px] font-bold text-white focus:outline-none" />
            </div>
            <div>
              <label class="text-[9px] text-slate-400 block">Zoom (<span id="edZoomLabel">100</span>%)</label>
              <input id="edZoomRange" type="range" min="100" max="170" value="100" oninput="ccUpdateClipTrimZoom()" class="w-full accent-cyan-400" />
            </div>
          </div>
        </div>

        <!-- B. CUTOUT (HAPUS LATAR BELAKANG OTOMATIS AI) -->
        <div id="cc-panel-cutout" class="hidden space-y-2">
          <div class="grid grid-cols-4 gap-1.5 text-center">
            <button type="button" onclick="ccSetClipCutout('none')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold">🚫 Mati</button>
            <button type="button" onclick="ccSetClipCutout('auto')" class="p-2 rounded-lg bg-cyan-400/20 border border-cyan-400 text-[10px] font-extrabold text-cyan-300">✨ Auto Hapus BG</button>
            <button type="button" onclick="ccSetClipCutout('green')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-emerald-300">🟩 Green Screen</button>
            <button type="button" onclick="ccSetClipCutout('black')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-amber-300">⬛ Hapus Hitam</button>
          </div>
          <div class="grid grid-cols-2 gap-2 items-center">
            <div>
              <label class="text-[9.5px] text-slate-400 block">Toleransi Tepi (<span id="ccCutoutTolVal">48</span>)</label>
              <input id="ccCutoutTolRange" type="range" min="15" max="110" value="48" oninput="ccUpdateCutoutParams()" class="w-full accent-cyan-400" />
            </div>
            <div>
              <label class="text-[9.5px] text-slate-400 block">Ganti Latar Belakang</label>
              <select id="ccCutoutBgSelect" onchange="ccUpdateCutoutParams()" class="w-full rounded-lg bg-white/10 px-2 py-1.5 text-[10.5px] font-bold text-white focus:outline-none">
                <option value="aura" class="text-slate-900">⚡ Aura Energi Anime</option>
                <option value="sunset" class="text-slate-900">🌅 Langit Senja</option>
                <option value="cyber" class="text-slate-900">🌃 Cyberpunk Neon</option>
                <option value="dark" class="text-slate-900">⬛ Studio Gelap</option>
              </select>
            </div>
          </div>
        </div>

        <!-- C. PUSTAKA MUSIK POLIFONIK, AI MUSIC GENERATOR, SFX & VOICEOVER -->
        <div id="cc-panel-audio" class="hidden space-y-2">
          <div class="flex items-center justify-between gap-1">
            <div class="flex gap-1 bg-white/5 p-1 rounded-lg">
              <button type="button" onclick="ccSwitchAudioTab('bgm', this)" class="aud-subtab px-2 py-1 rounded-md bg-teal-400 text-slate-950 text-[10px] font-extrabold">🎵 8 Musik</button>
              <button type="button" onclick="ccSwitchAudioTab('aimusic', this)" class="aud-subtab px-2 py-1 rounded-md text-slate-300 text-[10px] font-bold">✨ Musik AI</button>
              <button type="button" onclick="ccSwitchAudioTab('sfx', this)" class="aud-subtab px-2 py-1 rounded-md text-slate-300 text-[10px] font-bold">🔊 8 SFX</button>
              <button type="button" onclick="ccSwitchAudioTab('custom', this)" class="aud-subtab px-2 py-1 rounded-md text-slate-300 text-[10px] font-bold">🎙️ Galeri/Mic</button>
            </div>
            <label class="flex items-center gap-1 text-[9.5px] font-bold text-cyan-300 cursor-pointer shrink-0">
              <input id="edAutoDuckCheck" type="checkbox" checked class="accent-cyan-400" />
              <span>Auto-Duck</span>
            </label>
          </div>

          <!-- 8 Musik Polifonik Bawaan -->
          <div id="aud-tab-bgm" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <div class="flex items-center justify-between bg-white/[0.06] rounded-lg px-2.5 py-1.5">
              <div class="min-w-0">
                <p class="text-[10.5px] font-extrabold text-white truncate">⚔️ Donghua Battle Epik</p>
                <p class="text-[9px] text-slate-400">Akor & Perkusi • 140 BPM</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button type="button" onclick="ccPreviewBuiltInBgm('anime_battle')" class="px-2 py-1 rounded bg-white/10 text-[10px] font-bold">▶</button>
                <button type="button" onclick="ccUseBuiltInBgm('anime_battle', 'Donghua Battle Epik')" class="px-2 py-1 rounded bg-teal-400 text-slate-950 text-[10px] font-extrabold">+ Pakai</button>
              </div>
            </div>

            <div class="flex items-center justify-between bg-white/[0.06] rounded-lg px-2.5 py-1.5">
              <div class="min-w-0">
                <p class="text-[10.5px] font-extrabold text-white truncate">🏯 Guqin Kultivasi</p>
                <p class="text-[9px] text-slate-400">Pentatonik Cina • 92 BPM</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button type="button" onclick="ccPreviewBuiltInBgm('donghua_guqin')" class="px-2 py-1 rounded bg-white/10 text-[10px] font-bold">▶</button>
                <button type="button" onclick="ccUseBuiltInBgm('donghua_guqin', 'Guqin Kultivasi')" class="px-2 py-1 rounded bg-teal-400 text-slate-950 text-[10px] font-extrabold">+ Pakai</button>
              </div>
            </div>

            <div class="flex items-center justify-between bg-white/[0.06] rounded-lg px-2.5 py-1.5">
              <div class="min-w-0">
                <p class="text-[10.5px] font-extrabold text-white truncate">🌅 Lo-Fi Senja Hangat</p>
                <p class="text-[9px] text-slate-400">Electric Piano • 82 BPM</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button type="button" onclick="ccPreviewBuiltInBgm('lofi_sunset')" class="px-2 py-1 rounded bg-white/10 text-[10px] font-bold">▶</button>
                <button type="button" onclick="ccUseBuiltInBgm('lofi_sunset', 'Lo-Fi Senja Hangat')" class="px-2 py-1 rounded bg-teal-400 text-slate-950 text-[10px] font-extrabold">+ Pakai</button>
              </div>
            </div>

            <div class="flex items-center justify-between bg-white/[0.06] rounded-lg px-2.5 py-1.5">
              <div class="min-w-0">
                <p class="text-[10.5px] font-extrabold text-white truncate">🕵️ Misteri Detektif</p>
                <p class="text-[9px] text-slate-400">Noir Suspense • 105 BPM</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button type="button" onclick="ccPreviewBuiltInBgm('detective_mystery')" class="px-2 py-1 rounded bg-white/10 text-[10px] font-bold">▶</button>
                <button type="button" onclick="ccUseBuiltInBgm('detective_mystery', 'Misteri Detektif')" class="px-2 py-1 rounded bg-teal-400 text-slate-950 text-[10px] font-extrabold">+ Pakai</button>
              </div>
            </div>

            <div class="flex items-center justify-between bg-white/[0.06] rounded-lg px-2.5 py-1.5">
              <div class="min-w-0">
                <p class="text-[10.5px] font-extrabold text-white truncate">🎹 Piano Sedih & Haru</p>
                <p class="text-[9px] text-slate-400">Akor Emosional • 70 BPM</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button type="button" onclick="ccPreviewBuiltInBgm('sad_piano')" class="px-2 py-1 rounded bg-white/10 text-[10px] font-bold">▶</button>
                <button type="button" onclick="ccUseBuiltInBgm('sad_piano', 'Piano Sedih')" class="px-2 py-1 rounded bg-teal-400 text-slate-950 text-[10px] font-extrabold">+ Pakai</button>
              </div>
            </div>

            <div class="flex items-center justify-between bg-white/[0.06] rounded-lg px-2.5 py-1.5">
              <div class="min-w-0">
                <p class="text-[10.5px] font-extrabold text-white truncate">🔥 Phonk Jedag-Jedug</p>
                <p class="text-[9px] text-slate-400">Heavy Bass • 130 BPM</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button type="button" onclick="ccPreviewBuiltInBgm('phonk_action')" class="px-2 py-1 rounded bg-white/10 text-[10px] font-bold">▶</button>
                <button type="button" onclick="ccUseBuiltInBgm('phonk_action', 'Phonk Jedag-Jedug')" class="px-2 py-1 rounded bg-teal-400 text-slate-950 text-[10px] font-extrabold">+ Pakai</button>
              </div>
            </div>

            <div class="flex items-center justify-between bg-white/[0.06] rounded-lg px-2.5 py-1.5">
              <div class="min-w-0">
                <p class="text-[10.5px] font-extrabold text-white truncate">🎸 Anime Opening Rock</p>
                <p class="text-[9px] text-slate-400">Semangat • 152 BPM</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button type="button" onclick="ccPreviewBuiltInBgm('anime_opening')" class="px-2 py-1 rounded bg-white/10 text-[10px] font-bold">▶</button>
                <button type="button" onclick="ccUseBuiltInBgm('anime_opening', 'Anime Opening')" class="px-2 py-1 rounded bg-teal-400 text-slate-950 text-[10px] font-extrabold">+ Pakai</button>
              </div>
            </div>

            <div class="flex items-center justify-between bg-white/[0.06] rounded-lg px-2.5 py-1.5">
              <div class="min-w-0">
                <p class="text-[10.5px] font-extrabold text-white truncate">😂 Komedi & Lucu</p>
                <p class="text-[9px] text-slate-400">Ceria • 120 BPM</p>
              </div>
              <div class="flex gap-1 shrink-0">
                <button type="button" onclick="ccPreviewBuiltInBgm('comedy_fun')" class="px-2 py-1 rounded bg-white/10 text-[10px] font-bold">▶</button>
                <button type="button" onclick="ccUseBuiltInBgm('comedy_fun', 'Komedi Lucu')" class="px-2 py-1 rounded bg-teal-400 text-slate-950 text-[10px] font-extrabold">+ Pakai</button>
              </div>
            </div>
          </div>

          <!-- Generator Lagu AI Asli Langsung di dalam Editor -->
          <div id="aud-tab-aimusic" class="hidden space-y-2">
            <p class="text-[10.5px] text-slate-300">Buat lagu instrumen asli via server AI (otomatis masuk ke timeline CapCut):</p>
            <div class="flex gap-1.5">
              <input id="ccAiMusicPrompt" type="text" class="flex-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-white focus:outline-none" placeholder="Contoh: Epic orchestral anime battle soundtrack..." />
              <button type="button" id="btnCcGenAiMusic" onclick="ccGenerateRealAiMusicToTimeline()" class="px-3 py-1.5 rounded-lg bg-[#00E5FF] text-slate-950 text-[10.5px] font-extrabold shrink-0">
                ✨ Buat & Pasang
              </button>
            </div>
          </div>

          <!-- 8 Efek Suara SFX -->
          <div id="aud-tab-sfx" class="hidden grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <button type="button" onclick="ccAddSfxDirect('slash', '⚔️ Pedang Slash')" class="p-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-left">
              <p class="text-[10.5px] font-extrabold text-cyan-300">⚔️ Pedang Slash</p>
              <p class="text-[9px] text-slate-400">+ Pasang di playhead</p>
            </button>
            <button type="button" onclick="ccAddSfxDirect('boom', '💥 Ledakan Boom')" class="p-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-left">
              <p class="text-[10.5px] font-extrabold text-amber-300">💥 Ledakan Boom</p>
              <p class="text-[9px] text-slate-400">+ Pasang di playhead</p>
            </button>
            <button type="button" onclick="ccAddSfxDirect('punch', '👊 Pukulan Berat')" class="p-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-left">
              <p class="text-[10.5px] font-extrabold text-rose-400">👊 Pukulan Berat</p>
              <p class="text-[9px] text-slate-400">+ Pasang di playhead</p>
            </button>
            <button type="button" onclick="ccAddSfxDirect('whoosh', '💨 Whoosh Cepat')" class="p-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-left">
              <p class="text-[10.5px] font-extrabold text-sky-300">💨 Whoosh Cepat</p>
              <p class="text-[9px] text-slate-400">+ Pasang di playhead</p>
            </button>
            <button type="button" onclick="ccAddSfxDirect('sparkle', '✨ Kejutan Sparkle')" class="p-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-left">
              <p class="text-[10.5px] font-extrabold text-emerald-300">✨ Kejutan Sparkle</p>
              <p class="text-[9px] text-slate-400">+ Pasang di playhead</p>
            </button>
            <button type="button" onclick="ccAddSfxDirect('bonk', '🔨 Bonk Komedi')" class="p-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-left">
              <p class="text-[10.5px] font-extrabold text-yellow-300">🔨 Bonk Komedi</p>
              <p class="text-[9px] text-slate-400">+ Pasang di playhead</p>
            </button>
            <button type="button" onclick="ccAddSfxDirect('wind', '🍃 Angin Malam')" class="p-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-left">
              <p class="text-[10.5px] font-extrabold text-teal-300">🍃 Angin Malam</p>
              <p class="text-[9px] text-slate-400">+ Pasang di playhead</p>
            </button>
            <button type="button" onclick="ccAddSfxDirect('heartbeat', '💓 Detak Jantung')" class="p-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-left">
              <p class="text-[10.5px] font-extrabold text-pink-400">💓 Detak Jantung</p>
              <p class="text-[9px] text-slate-400">+ Pasang di playhead</p>
            </button>
          </div>

          <!-- Galeri Musik AI, MP3 Lokal & Rekam Voiceover -->
          <div id="aud-tab-custom" class="hidden space-y-2">
            <div class="grid grid-cols-3 gap-1.5">
              <button type="button" onclick="ccAddSelectedBgm()" class="py-1.5 px-2 rounded-lg bg-teal-400 text-slate-950 text-[10.5px] font-extrabold truncate">+ Musik Galeri</button>
              <button type="button" onclick="document.getElementById('edUploadBgmInput').click()" class="py-1.5 px-2 rounded-lg bg-white/10 text-teal-300 text-[10.5px] font-bold truncate">+ File MP3</button>
              <button type="button" id="btnEdRecordVo" onclick="ccToggleRecordVo()" class="py-1.5 px-2 rounded-lg bg-rose-500/25 text-rose-300 text-[10.5px] font-bold truncate">🎙️ Rekam VO</button>
              <input type="file" id="edUploadBgmInput" accept="audio/*" class="hidden" onchange="ccHandleUploadBgm(this)" />
            </div>
            <div class="flex items-center gap-2">
              <select id="edBgmSelect" class="flex-1 rounded-lg bg-white/10 px-2 py-1.5 text-[10.5px] font-bold text-white focus:outline-none">
                <option value="" class="text-slate-900">Pilih Musik dari Studio AI...</option>
              </select>
              <div class="flex items-center gap-1.5 text-[10px] text-slate-400 shrink-0">
                <span>Vol Klip (<span id="edOrigVolLabel">100</span>%)</span>
                <input id="edOrigVolume" type="range" min="0" max="100" value="100" oninput="document.getElementById('edOrigVolLabel').textContent = this.value" class="w-16 accent-teal-400" />
              </div>
            </div>
          </div>
        </div>

        <!-- D. TEKS, ANIMASI MASUK/KELUAR & AI AUTO-SUBTITLE -->
        <div id="cc-panel-text" class="hidden space-y-2">
          <div class="flex gap-1.5">
            <input id="edOverlayText" type="text" oninput="ccUpdateTextValue(this.value)" class="flex-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-white focus:outline-none" placeholder="Ketik dialog subtitel atau tempel paragraf untuk Auto-Sub..." />
            <button type="button" onclick="ccAddTextBlock()" class="px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-[10.5px] font-extrabold shrink-0">+ Teks</button>
            <button type="button" onclick="ccAutoSplitSubtitles()" class="px-2.5 py-1.5 rounded-lg bg-cyan-400 text-slate-950 text-[10.5px] font-extrabold shrink-0">✨ Auto-Sub</button>
          </div>
          <div class="grid grid-cols-4 gap-1.5">
            <select id="edTextStyle" onchange="ccUpdateTextStyle()" class="rounded-lg bg-white/10 px-2 py-1.5 text-[10px] font-bold text-white focus:outline-none">
              <option value="outline" class="text-slate-900">Outline</option>
              <option value="box" class="text-slate-900">Box Hitam</option>
              <option value="yellow_box" class="text-slate-900">Label Kuning</option>
              <option value="neon" class="text-slate-900">Neon Glow</option>
            </select>
            <select id="edTextAnimIn" onchange="ccUpdateTextStyle()" class="rounded-lg bg-white/10 px-2 py-1.5 text-[10px] font-bold text-cyan-300 focus:outline-none" title="Animasi Masuk Teks">
              <option value="pop" class="text-slate-900">Masuk: Pop</option>
              <option value="typewriter" class="text-slate-900">Masuk: Ketik</option>
              <option value="fade" class="text-slate-900">Masuk: Fade</option>
              <option value="slide_up" class="text-slate-900">Masuk: Naik</option>
              <option value="zoom" class="text-slate-900">Masuk: Zoom</option>
              <option value="none" class="text-slate-900">Masuk: None</option>
            </select>
            <select id="edTextAnimOut" onchange="ccUpdateTextStyle()" class="rounded-lg bg-white/10 px-2 py-1.5 text-[10px] font-bold text-amber-300 focus:outline-none" title="Animasi Keluar Teks">
              <option value="fade" class="text-slate-900">Keluar: Fade</option>
              <option value="zoom_out" class="text-slate-900">Keluar: Zoom</option>
              <option value="slide_down" class="text-slate-900">Keluar: Turun</option>
              <option value="none" class="text-slate-900">Keluar: None</option>
            </select>
            <select id="edTextColor" onchange="ccUpdateTextStyle()" class="rounded-lg bg-white/10 px-2 py-1.5 text-[10px] font-bold text-white focus:outline-none">
              <option value="#FFFFFF" class="text-slate-900">Putih</option>
              <option value="#FACC15" class="text-slate-900">Emas</option>
              <option value="#00E5FF" class="text-slate-900">Cyan</option>
              <option value="#FB7185" class="text-slate-900">Merah</option>
            </select>
          </div>
        </div>

        <!-- E. STIKER & OVERLAY PIP -->
        <div id="cc-panel-overlay" class="hidden space-y-2">
          <div class="flex items-center justify-between">
            <button type="button" onclick="document.getElementById('editorUploadOverlayInput').click()" class="px-3 py-1.5 rounded-lg bg-indigo-500 text-white text-[10.5px] font-extrabold">+ Unggah Overlay PIP</button>
            <span class="text-[10px] text-slate-400">Geser & cubit sudut di layar</span>
          </div>
          <div class="grid grid-cols-5 gap-1.5 text-center">
            <button type="button" onclick="ccAddSticker('💥 BOOM!')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold">💥 BOOM</button>
            <button type="button" onclick="ccAddSticker('⚡ JURUS!')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold">⚡ JURUS</button>
            <button type="button" onclick="ccAddSticker('💢 MARAH')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold">💢 MARAH</button>
            <button type="button" onclick="ccAddSticker('✨ AURA')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold">✨ AURA</button>
            <button type="button" onclick="ccAddSticker('● REC')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold text-rose-400">● REC</button>
          </div>
        </div>

        <!-- F. EFEK LAYAR VIDEO -->
        <div id="cc-panel-vfx" class="hidden space-y-2">
          <div class="grid grid-cols-4 gap-1.5 text-center">
            <button type="button" onclick="ccSetVideoEffect('none', 'Tanpa Efek')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold">🚫 None</button>
            <button type="button" onclick="ccSetVideoEffect('speedlines', 'Garis Aksi Anime')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-cyan-300">⚡ Speed Lines</button>
            <button type="button" onclick="ccSetVideoEffect('rain', 'Hujan Dramatis')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-sky-300">🌧️ Hujan</button>
            <button type="button" onclick="ccSetVideoEffect('particles', 'Aura Partikel')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-amber-300">✨ Aura Partikel</button>
            <button type="button" onclick="ccSetVideoEffect('cinema', 'Bar Sinematik')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-emerald-300">🎬 Bar 21:9</button>
            <button type="button" onclick="ccSetVideoEffect('glitch', 'Glitch RGB')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-rose-400">📺 Glitch</button>
            <button type="button" onclick="ccSetVideoEffect('vignette', 'Vignette Gelap')" class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-purple-300">🌑 Vignette</button>
          </div>
        </div>

        <!-- G. TRANSISI -->
        <div id="cc-panel-trans" class="hidden space-y-2">
          <div class="grid grid-cols-6 gap-1.5 text-center">
            <button type="button" onclick="ccSetTransition('none', 'None')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold">None</button>
            <button type="button" onclick="ccSetTransition('fade', 'Fade')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold text-cyan-300">Fade</button>
            <button type="button" onclick="ccSetTransition('flash', 'Flash')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold text-amber-300">Flash</button>
            <button type="button" onclick="ccSetTransition('zoom', 'Zoom')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold text-emerald-300">Zoom</button>
            <button type="button" onclick="ccSetTransition('slide', 'Slide')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold text-sky-300">Slide</button>
            <button type="button" onclick="ccSetTransition('shake', 'Shake')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold text-rose-400">Shake</button>
          </div>
        </div>

        <!-- H. 9 FILTER WARNA + ADJUST -->
        <div id="cc-panel-filter" class="hidden space-y-2">
          <div class="grid grid-cols-5 sm:grid-cols-9 gap-1 text-center">
            <button type="button" onclick="ccSetFilter('none', 'Asli')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold">Asli</button>
            <button type="button" onclick="ccSetFilter('saturate(1.5) contrast(1.15)', 'Anime Vivid')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold text-cyan-300">Anime</button>
            <button type="button" onclick="ccSetFilter('sepia(0.35) saturate(1.45) brightness(1.06)', 'Senja Emas')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold text-amber-300">Senja</button>
            <button type="button" onclick="ccSetFilter('brightness(0.78) contrast(1.32) hue-rotate(195deg)', 'Malam Misteri')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold text-sky-300">Malam</button>
            <button type="button" onclick="ccSetFilter('saturate(1.7) hue-rotate(285deg) contrast(1.2)', 'Cyberpunk')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold text-fuchsia-400">Neon</button>
            <button type="button" onclick="ccSetFilter('brightness(1.08) contrast(0.92) saturate(1.2)', 'Pastel')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold text-pink-300">Pastel</button>
            <button type="button" onclick="ccSetFilter('grayscale(1) contrast(1.25)', 'Flashback B&W')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold">B&W</button>
            <button type="button" onclick="ccSetFilter('sepia(0.55) contrast(1.15)', 'Film Retro')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold text-orange-300">Retro</button>
            <button type="button" onclick="ccSetFilter('contrast(1.42) saturate(1.28)', 'Action Tajam')" class="p-1.5 rounded-lg bg-white/10 text-[9.5px] font-bold text-rose-400">Tajam</button>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div>
              <label class="text-[9px] text-slate-400 block">Cerah (<span id="edBrightVal">100</span>%)</label>
              <input id="edBrightness" type="range" min="60" max="150" value="100" oninput="ccRenderPreview()" class="w-full accent-cyan-400" />
            </div>
            <div>
              <label class="text-[9px] text-slate-400 block">Kontras (<span id="edContrastVal">100</span>%)</label>
              <input id="edContrast" type="range" min="60" max="160" value="100" oninput="ccRenderPreview()" class="w-full accent-cyan-400" />
            </div>
            <div>
              <label class="text-[9px] text-slate-400 block">Saturasi (<span id="edSatVal">100</span>%)</label>
              <input id="edSaturation" type="range" min="0" max="180" value="100" oninput="ccRenderPreview()" class="w-full accent-cyan-400" />
            </div>
          </div>
        </div>

        <!-- I. RASIO & KANVAS -->
        <div id="cc-panel-ratio" class="hidden space-y-2">
          <div class="grid grid-cols-5 gap-1.5 text-center">
            <button type="button" onclick="ccSetAspect('9:16')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold text-cyan-300">9:16 TikTok</button>
            <button type="button" onclick="ccSetAspect('16:9')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold text-cyan-300">16:9 YT</button>
            <button type="button" onclick="ccSetAspect('1:1')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold">1:1 IG</button>
            <button type="button" onclick="ccSetCanvasBg('blur')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold text-amber-300">Kanvas Blur</button>
            <button type="button" onclick="ccSetCanvasBg('black')" class="p-2 rounded-lg bg-white/10 text-[10.5px] font-bold">Kanvas Hitam</button>
          </div>
        </div>
      </div>

      <!-- 6. CAPCUT CONTEXTUAL DRILL-DOWN BOTTOM TOOLBAR -->
      <div id="capcutBottomToolbar" class="h-14 bg-[#0A0B0E] border-t border-white/[0.08] px-2 flex items-center justify-around overflow-x-auto no-scrollbar shrink-0"></div>
    </div>
  `;

  // =========================================================
  // GENERATOR MUSIK POLIFONIK 8 PRESET (AKOR + BASS + MELODI + DRUM)
  // =========================================================
  const builtInBgmCache = {};

  function audioBufferToWavBlob(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const numSamples = buffer.length;
    const dataLength = numSamples * numChannels * 2;
    const wavBuffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(wavBuffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataLength, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([wavBuffer], { type: 'audio/wav' });
  }

  async function getBuiltInBgmUrl(presetId) {
    if (builtInBgmCache[presetId]) return builtInBgmCache[presetId];

    const duration = 10;
    const sampleRate = 44100;
    const offline = new OfflineAudioContext(2, sampleRate * duration, sampleRate);

    const presets = {
      anime_battle: { step: 0.21, wave: 'sawtooth', chords: [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.6], [164.8, 196, 246.9]], bass: [110, 87.3, 98, 82.4], lead: [440, 523.2, 659.2, 587.3, 440, 659.2, 784, 659.2], drum: true },
      donghua_guqin: { step: 0.32, wave: 'triangle', chords: [[220, 293.6, 329.6], [196, 261.6, 329.6], [174.6, 220, 293.6], [164.8, 220, 329.6]], bass: [110, 98, 87.3, 82.4], lead: [659.2, 587.3, 440, 392, 440, 587.3, 659.2, 880], drum: false },
      lofi_sunset: { step: 0.45, wave: 'sine', chords: [[261.6, 329.6, 392, 493.8], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 349.2], [196, 246.9, 293.6, 392]], bass: [130.8, 110, 87.3, 98], lead: [523.2, 659.2, 784, 659.2, 493.8, 587.3, 659.2, 523.2], drum: true },
      detective_mystery: { step: 0.34, wave: 'triangle', chords: [[196, 233, 293.6], [207.6, 246.9, 311.1], [196, 233, 293.6], [174.6, 207.6, 261.6]], bass: [98, 103.8, 98, 87.3], lead: [392, 466.1, 415.3, 392, 587.3, 554.3, 466.1, 392], drum: true },
      sad_piano: { step: 0.58, wave: 'sine', chords: [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.6]], bass: [110, 87.3, 130.8, 98], lead: [440, 523.2, 659.2, 523.2, 392, 493.8, 587.3, 493.8], drum: false },
      phonk_action: { step: 0.23, wave: 'square', chords: [[130.8, 155.5, 196], [130.8, 155.5, 196], [155.5, 185, 233], [174.6, 207.6, 261.6]], bass: [65.4, 65.4, 77.7, 87.3], lead: [523.2, 523.2, 622.2, 523.2, 784, 622.2, 523.2, 466.1], drum: true },
      anime_opening: { step: 0.19, wave: 'sawtooth', chords: [[261.6, 329.6, 392], [196, 246.9, 293.6], [220, 261.6, 329.6], [174.6, 220, 261.6]], bass: [130.8, 98, 110, 87.3], lead: [523.2, 659.2, 784, 880, 784, 659.2, 587.3, 659.2], drum: true },
      comedy_fun: { step: 0.27, wave: 'triangle', chords: [[261.6, 329.6, 392], [329.6, 392, 493.8], [349.2, 440, 523.2], [392, 493.8, 587.3]], bass: [130.8, 164.8, 174.6, 196], lead: [523.2, 659.2, 784, 1046.5, 784, 659.2, 587.3, 523.2], drum: true },
    };

    const cfg = presets[presetId] || presets.lofi_sunset;
    const totalSteps = Math.floor(duration / cfg.step);

    const warmFilter = offline.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = 2400;
    warmFilter.connect(offline.destination);

    for (let i = 0; i < totalSteps; i++) {
      const t = i * cfg.step;
      const barIdx = Math.floor(i / 4) % cfg.chords.length;
      const chord = cfg.chords[barIdx];
      const noteFreq = cfg.lead[i % cfg.lead.length];
      const bassFreq = cfg.bass[barIdx];

      // Polyphonic Chord Pad every 4 steps
      if (i % 4 === 0) {
        chord.forEach((cFreq) => {
          const cOsc = offline.createOscillator();
          const cGain = offline.createGain();
          cOsc.type = 'triangle';
          cOsc.frequency.setValueAtTime(cFreq, t);
          cGain.gain.setValueAtTime(0.001, t);
          cGain.gain.linearRampToValueAtTime(0.045, t + 0.08);
          cGain.gain.exponentialRampToValueAtTime(0.001, t + cfg.step * 3.8);
          cOsc.connect(cGain);
          cGain.connect(warmFilter);
          cOsc.start(t);
          cOsc.stop(t + cfg.step * 3.9);
        });
      }

      // Lead Melody
      const osc = offline.createOscillator();
      const gain = offline.createGain();
      osc.type = cfg.wave;
      osc.frequency.setValueAtTime(noteFreq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + cfg.step * 0.92);
      osc.connect(gain);
      gain.connect(warmFilter);
      osc.start(t);
      osc.stop(t + cfg.step);

      // Sub Bass
      if (i % 2 === 0) {
        const bOsc = offline.createOscillator();
        const bGain = offline.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(bassFreq, t);
        bGain.gain.setValueAtTime(0.18, t);
        bGain.gain.exponentialRampToValueAtTime(0.001, t + cfg.step * 1.8);
        bOsc.connect(bGain);
        bGain.connect(offline.destination);
        bOsc.start(t);
        bOsc.stop(t + cfg.step * 1.9);
      }

      // Kick Drum
      if (cfg.drum && i % 2 === 0) {
        const kOsc = offline.createOscillator();
        const kGain = offline.createGain();
        kOsc.type = 'sine';
        kOsc.frequency.setValueAtTime(125, t);
        kOsc.frequency.exponentialRampToValueAtTime(36, t + 0.14);
        kGain.gain.setValueAtTime(0.22, t);
        kGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        kOsc.connect(kGain);
        kGain.connect(offline.destination);
        kOsc.start(t);
        kOsc.stop(t + 0.17);
      }
    }

    const rendered = await offline.startRendering();
    const url = URL.createObjectURL(audioBufferToWavBlob(rendered));
    builtInBgmCache[presetId] = url;
    return url;
  }

  // Perluas fungsi SFX global
  const origPlayAnimeSfx = window.playAnimeSfx;
  window.playAnimeSfx = function (sfxType, audioCtx, destinationNode, durationSec = 1.8) {
    if (!sfxType || sfxType === 'none') return;
    const now = audioCtx.currentTime;

    if (sfxType === 'slash') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1600, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.24);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain); gain.connect(destinationNode);
      osc.start(now); osc.stop(now + 0.28);
    } else if (sfxType === 'whoosh') {
      const len = Math.floor(audioCtx.sampleRate * 0.45);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(250, now);
      flt.frequency.exponentialRampToValueAtTime(1400, now + 0.22);
      flt.frequency.exponentialRampToValueAtTime(300, now + 0.45);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.35, now + 0.2);
      g.gain.linearRampToValueAtTime(0.001, now + 0.45);
      src.connect(flt); flt.connect(g); g.connect(destinationNode);
      src.start(now); src.stop(now + 0.45);
    } else if (sfxType === 'bonk') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.22);
      gain.gain.setValueAtTime(0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain); gain.connect(destinationNode);
      osc.start(now); osc.stop(now + 0.26);
    } else if (sfxType === 'heartbeat') {
      [0, 0.28, 0.9, 1.18].forEach((off) => {
        const t = now + off;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(85, t);
        osc.frequency.exponentialRampToValueAtTime(35, t + 0.18);
        g.gain.setValueAtTime(0.55, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(g); g.connect(destinationNode);
        osc.start(t); osc.stop(t + 0.2);
      });
    } else if (origPlayAnimeSfx) {
      origPlayAnimeSfx(sfxType, audioCtx, destinationNode, durationSec);
    }
  };

  // =========================================================
  // CUTOUT ENGINE (HAPUS LATAR BELAKANG OTOMATIS DI CANVAS)
  // =========================================================
  const cutoutBufferCanvas = document.createElement('canvas');
  const cutoutBufferCtx = cutoutBufferCanvas.getContext('2d', { willReadFrequently: true });

  function getProcessedCutoutSource(sourceEl, vw, vh, mode, tolerance = 48) {
    if (!mode || mode === 'none') return sourceEl;
    const targetW = Math.min(640, vw);
    const targetH = Math.round((vh / Math.max(1, vw)) * targetW);
    cutoutBufferCanvas.width = targetW;
    cutoutBufferCanvas.height = targetH;
    cutoutBufferCtx.drawImage(sourceEl, 0, 0, targetW, targetH);

    const imgData = cutoutBufferCtx.getImageData(0, 0, targetW, targetH);
    const data = imgData.data;

    // Ambil sampel warna latar dari 3 sudut atas layar
    const s1 = [data[0], data[1], data[2]];
    const topRightIdx = (targetW - 1) * 4;
    const s2 = [data[topRightIdx], data[topRightIdx + 1], data[topRightIdx + 2]];
    const topMidIdx = Math.floor(targetW / 2) * 4;
    const s3 = [data[topMidIdx], data[topMidIdx + 1], data[topMidIdx + 2]];

    const tolSq = tolerance * tolerance * 2.4;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      if (mode === 'green') {
        if (g > r * 1.15 && g > b * 1.15 && g > 55) {
          data[i + 3] = 0;
        }
      } else if (mode === 'black') {
        if (r + g + b < tolerance * 2.1) {
          data[i + 3] = 0;
        }
      } else {
        // Auto Smart Cutout berdasarkan warna latar tepi + feathering halus
        const d1 = (r - s1[0]) ** 2 + (g - s1[1]) ** 2 + (b - s1[2]) ** 2;
        const d2 = (r - s2[0]) ** 2 + (g - s2[1]) ** 2 + (b - s2[2]) ** 2;
        const d3 = (r - s3[0]) ** 2 + (g - s3[1]) ** 2 + (b - s3[2]) ** 2;
        const minDist = Math.min(d1, d2, d3);
        if (minDist < tolSq) {
          data[i + 3] = 0;
        } else if (minDist < tolSq * 1.45) {
          const edgeAlpha = ((minDist - tolSq) / (tolSq * 0.45)) * 255;
          data[i + 3] = Math.min(255, Math.round(edgeAlpha));
        }
      }
    }

    cutoutBufferCtx.putImageData(imgData, 0, 0);
    return cutoutBufferCanvas;
  }

  function drawCutoutReplacementBg(ctx, bgType, t, cw, ch) {
    ctx.save();
    if (bgType === 'sunset') {
      const g = ctx.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, '#1E1B4B');
      g.addColorStop(0.55, '#BE185D');
      g.addColorStop(1, '#F59E0B');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
    } else if (bgType === 'cyber') {
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
      ctx.lineWidth = 2;
      for (let x = 0; x < cw; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke();
      }
      for (let y = (t * 40) % 64; y < ch; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke();
      }
    } else if (bgType === 'dark') {
      ctx.fillStyle = '#0B0D14';
      ctx.fillRect(0, 0, cw, ch);
    } else {
      // Aura Energi Anime
      const rad = ctx.createRadialGradient(cw / 2, ch / 2, 30, cw / 2, ch / 2, cw * 0.65);
      rad.addColorStop(0, '#38BDF8');
      rad.addColorStop(0.45, '#4338CA');
      rad.addColorStop(1, '#090A0F');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, cw, ch);
    }
    ctx.restore();
  }

  // =========================================================
  // STATE NON-DESTRUKTIF CAPCUT MULTI-TRACK TIMELINE ENGINE
  // =========================================================
  const state = {
    editMode: 'donghua',
    clips: [],
    texts: [],
    stickers: [],
    overlays: [],
    audios: [],
    sel: { kind: 'clip', id: null },
    toolbarMode: 'root',
    playhead: 0,
    pxPerSec: 70,
    bgMode: 'blur',
    videoEffect: 'none',
    playing: false,
    rafId: null,
    lastTs: 0,
    programmaticScroll: false,
    undo: [],
    redo: [],
    dragCanvas: null,
    dragTimeline: null,
    dragReorderIdx: null,
    lastSelBox: null,
    voRecorder: null,
    recordingVo: false,
    pinchStartDist: 0,
    pinchStartPx: 70,
  };

  // =========================================================
  // PINCH-TO-ZOOM (2 JARI) & CTRL+WHEEL DI TIMELINE
  // =========================================================
  const scrollBoxEl = document.getElementById('timelineScrollBox');
  if (scrollBoxEl) {
    scrollBoxEl.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        state.pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        state.pinchStartPx = state.pxPerSec;
      }
    }, { passive: true });

    scrollBoxEl.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && state.pinchStartDist > 0) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = dist / state.pinchStartDist;
        state.pxPerSec = Math.min(180, Math.max(32, Math.round(state.pinchStartPx * ratio)));
        document.getElementById('tlZoomLabel').textContent = `${Math.round((state.pxPerSec / 70) * 100)}%`;
        renderTimeline();
        syncTimelineScroll();
      }
    }, { passive: false });

    scrollBoxEl.addEventListener('touchend', () => {
      state.pinchStartDist = 0;
    });

    scrollBoxEl.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.altKey) {
        e.preventDefault();
        ccZoomTimeline(e.deltaY < 0 ? 12 : -12);
      }
    }, { passive: false });
  }

  // =========================================================
  // NAVIGASI HUB BERANDA, TEMPAT TEMPLETAN & WORKSPACE TIMELINE
  // =========================================================
  window.ccSwitchHubTab = function (tabName) {
    document.getElementById('ccHubTab-home').classList.toggle('hidden', tabName !== 'home');
    document.getElementById('ccHubTab-templates').classList.toggle('hidden', tabName !== 'templates');

    const navHome = document.getElementById('hubNav-home');
    const navTpl = document.getElementById('hubNav-templates');
    if (tabName === 'home') {
      navHome.className = 'flex flex-col items-center gap-0.5 text-[#00E5FF]';
      navTpl.className = 'flex flex-col items-center gap-0.5 text-slate-400 hover:text-white';
    } else {
      navHome.className = 'flex flex-col items-center gap-0.5 text-slate-400 hover:text-white';
      navTpl.className = 'flex flex-col items-center gap-0.5 text-[#00E5FF]';
    }
  };

  window.ccReturnToHub = function () {
    stopEditorPlayback();
    document.getElementById('ccEditorWorkspace').classList.add('hidden');
    document.getElementById('ccHubView').classList.remove('hidden');
    renderHubContent();
  };

  window.ccStartNewWorkspace = function (mode = 'bebas', keepExisting = false) {
    state.editMode = mode;
    document.getElementById('ccHubView').classList.add('hidden');
    document.getElementById('ccEditorWorkspace').classList.remove('hidden');

    const badge = document.getElementById('ccWorkspaceModeBadge');
    const emptyTitle = document.getElementById('ccEmptyOverlayTitle');

    if (mode === 'donghua') {
      badge.textContent = 'Donghua 3D';
      badge.className = 'px-2 py-0.5 rounded bg-indigo-500/30 text-indigo-200 text-[10px] font-extrabold';
      emptyTitle.textContent = 'Studio Edit Anime 3D & Donghua';
      if (!keepExisting) {
        state.videoEffect = 'particles';
        ccSetAspect('16:9', true);
      }
    } else {
      badge.textContent = 'Edit Bebas';
      badge.className = 'px-2 py-0.5 rounded bg-cyan-500/25 text-cyan-300 text-[10px] font-extrabold';
      emptyTitle.textContent = 'Proyek Baru (Edit Video Bebas)';
      if (!keepExisting) {
        state.videoEffect = 'none';
      }
    }

    renderTimeline();
    syncVideoToPlayhead(true);
  };

  function renderTemplateCardHtml(tpl) {
    return `
      <div class="rounded-2xl overflow-hidden bg-[#141720] border border-white/10 flex flex-col justify-between">
        <div class="p-3.5 bg-gradient-to-br ${tpl.gradient} relative">
          <div class="flex items-center justify-between">
            <span class="px-2 py-0.5 rounded bg-black/55 text-white text-[9.5px] font-extrabold">${tpl.badge}</span>
            <span class="px-2 py-0.5 rounded bg-black/55 text-white text-[9.5px] font-bold">${tpl.aspect} • ${tpl.duration}</span>
          </div>
          <h4 class="text-sm font-extrabold text-white mt-3 leading-snug">${tpl.title}</h4>
          <p class="text-[10.5px] text-white/85 mt-1 line-clamp-2">${tpl.desc}</p>
        </div>
        <div class="p-2.5 bg-[#111319] flex items-center justify-between gap-2">
          <span class="text-[10px] text-slate-400 truncate">🎵 ${tpl.bgmName}</span>
          <button type="button" onclick="ccUseTemplate('${tpl.id}')" class="spring-btn px-3 py-1.5 rounded-lg bg-[#00E5FF] text-slate-950 text-[10.5px] font-extrabold shrink-0">
            Gunakan Template
          </button>
        </div>
      </div>
    `;
  }

  window.ccFilterTemplates = function (cat, btn) {
    document.querySelectorAll('.tpl-cat-btn').forEach((b) => {
      b.className = 'tpl-cat-btn px-3 py-1 rounded-full bg-white/10 text-slate-300 text-[11px] font-bold';
    });
    if (btn) {
      btn.className = 'tpl-cat-btn px-3 py-1 rounded-full bg-[#00E5FF] text-slate-950 text-[11px] font-extrabold';
    }
    const list = cat === 'all' ? CAPCUT_TEMPLATES : CAPCUT_TEMPLATES.filter((t) => t.category === cat);
    document.getElementById('ccFullTemplatesGrid').innerHTML = list.map(renderTemplateCardHtml).join('');
  };

  window.ccUseTemplate = async function (tplId) {
    const tpl = CAPCUT_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;

    showToast(`Memasang template "${tpl.title}"...`, true);
    pushHistory();

    const galleryVideos = JSON.parse(localStorage.getItem('galaxora_gallery') || '[]').filter((x) => x.type === 'video');
    state.clips = [];
    state.texts = [];
    state.stickers = [];
    state.overlays = [];
    state.audios = [];
    state.playhead = 0;

    ccSetAspect(tpl.aspect, true);
    state.bgMode = tpl.bgMode;
    state.videoEffect = tpl.vfx;

    if (galleryVideos.length > 0) {
      const sampleVid = galleryVideos[0];
      const playableUrl = getPlayableVideoUrl(sampleVid.url);
      const { duration, frames } = await captureClipFilmstrip(sampleVid.url, 4);
      const half = Number((duration / 2).toFixed(1));
      state.clips.push(
        {
          id: 'clip_' + Date.now() + '_1',
          name: `${sampleVid.prompt} (Part 1)`,
          mediaType: 'video',
          url: playableUrl,
          frames: frames.slice(0, 2),
          thumb: sampleVid.thumb || frames[0] || '',
          sourceDur: duration,
          trimStart: 0,
          trimEnd: Math.max(1.5, half),
          speed: 1.0,
          speedCurve: tpl.speedCurve || 'normal',
          zoom: 105,
          mirror: false,
          filter: tpl.filter,
          transition: 'fade',
          cutout: 'none',
          cutoutTolerance: 48,
          cutoutBg: 'aura',
          keyframes: [{ time: 0, zoom: 100, posX: 0, posY: 0 }, { time: 2, zoom: 112, posX: 0, posY: 0 }],
        },
        {
          id: 'clip_' + Date.now() + '_2',
          name: `${sampleVid.prompt} (Part 2)`,
          mediaType: 'video',
          url: playableUrl,
          frames: frames.slice(2),
          thumb: sampleVid.thumb || frames[0] || '',
          sourceDur: duration,
          trimStart: Math.max(0.5, half - 0.5),
          trimEnd: Number(duration.toFixed(1)),
          speed: 1.0,
          speedCurve: 'normal',
          zoom: 100,
          mirror: false,
          filter: tpl.filter,
          transition: tpl.transition,
          cutout: 'none',
          cutoutTolerance: 48,
          cutoutBg: 'aura',
          keyframes: [],
        }
      );
    } else {
      const slideUrls = [
        createGeneratedSlideDataUrl(tpl.title, tpl.badge, '#1E1B4B', '#4F46E5'),
        createGeneratedSlideDataUrl(tpl.subText, 'ADEGAN 2 • GANTI KLIPMU', '#0F172A', '#0284C7'),
      ];
      for (let i = 0; i < slideUrls.length; i++) {
        const img = new Image();
        img.src = slideUrls[i];
        await new Promise((r) => { img.onload = r; });
        state.clips.push({
          id: 'clip_tpl_' + Date.now() + '_' + i,
          name: `Adegan Template ${i + 1}`,
          mediaType: 'image',
          url: slideUrls[i],
          imgObj: img,
          frames: [slideUrls[i], slideUrls[i]],
          thumb: slideUrls[i],
          sourceDur: 3.0,
          trimStart: 0,
          trimEnd: 2.8,
          speed: 1.0,
          speedCurve: tpl.speedCurve || 'normal',
          zoom: 100,
          mirror: false,
          filter: tpl.filter,
          transition: i === 0 ? 'fade' : tpl.transition,
          cutout: 'none',
          cutoutTolerance: 48,
          cutoutBg: 'aura',
          keyframes: [{ time: 0, zoom: 100, posX: 0, posY: 0 }, { time: 2.5, zoom: 114, posX: 0, posY: 0 }],
        });
      }
    }

    const totDur = getTotalDuration();
    state.texts.push(
      {
        id: 'txt_tpl_1_' + Date.now(),
        text: tpl.titleText,
        start: 0.2,
        end: Number(Math.min(totDur, 2.5).toFixed(1)),
        x: 0.5,
        y: 0.22,
        scale: 1.1,
        color: tpl.titleColor,
        styleMode: tpl.titleStyle,
        animIn: 'pop',
        animOut: 'fade',
      },
      {
        id: 'txt_tpl_2_' + Date.now(),
        text: tpl.subText,
        start: Number(Math.min(totDur * 0.45, 2.2).toFixed(1)),
        end: Number(totDur.toFixed(1)),
        x: 0.5,
        y: 0.85,
        scale: 1.0,
        color: tpl.subColor,
        styleMode: tpl.subStyle,
        animIn: 'typewriter',
        animOut: 'fade',
      }
    );

    const bgmUrl = await getBuiltInBgmUrl(tpl.bgmId);
    state.audios.push(
      {
        id: 'aud_tpl_' + Date.now(),
        name: tpl.bgmName,
        kind: 'bgm',
        url: bgmUrl,
        start: 0,
        end: Number(totDur.toFixed(1)),
        volume: 0.38,
      },
      {
        id: 'sfx_tpl_' + Date.now(),
        name: `SFX ${tpl.sfx.toUpperCase()}`,
        kind: 'sfx',
        sfxType: tpl.sfx,
        start: 0.2,
        end: 1.6,
        volume: 0.85,
      }
    );

    state.sel = { kind: 'clip', id: state.clips[0].id };
    state.toolbarMode = 'clip';
    window.ccStartNewWorkspace(tpl.category === 'donghua' ? 'donghua' : 'bebas', true);
    showToast(`Template "${tpl.title}" siap!`);
  };

  function createGeneratedSlideDataUrl(mainText, subLabel, c1, c2) {
    const cvs = document.createElement('canvas');
    cvs.width = 1280;
    cvs.height = 720;
    const ctx = cvs.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 1184, 624);

    ctx.fillStyle = '#00E5FF';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(subLabel, 640, 310);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 48px sans-serif';
    ctx.fillText(mainText.slice(0, 34), 640, 385);
    return cvs.toDataURL('image/jpeg', 0.85);
  }

  window.ccQuickAutoCut = async function () {
    const galleryVideos = JSON.parse(localStorage.getItem('galaxora_gallery') || '[]').filter((x) => x.type === 'video');
    if (!galleryVideos.length) {
      showToast('Buat video dulu di Studio AI atau unggah klip dari HP/PC');
      return;
    }
    await window.ccUseTemplate('tpl_donghua_battle');
  };

  window.ccSaveProjectDraft = function () {
    if (!state.clips.length) {
      showToast('Tambahkan minimal 1 klip sebelum menyimpan draf');
      return;
    }
    const drafts = JSON.parse(localStorage.getItem('galaxora_cc_drafts') || '[]');
    const title = state.texts[0]?.text || state.clips[0]?.name || 'Draf CapCut';
    drafts.unshift({
      id: 'draft_' + Date.now(),
      title: title.slice(0, 32),
      mode: state.editMode,
      thumb: state.clips[0]?.thumb || '',
      time: new Date().toLocaleTimeString('id-ID'),
      clipCount: state.clips.length,
    });
    localStorage.setItem('galaxora_cc_drafts', JSON.stringify(drafts.slice(0, 10)));
    showToast('Draf proyek CapCut tersimpan!');
  };

  function renderHubContent() {
    const featBox = document.getElementById('ccHubFeaturedTemplates');
    if (featBox) featBox.innerHTML = CAPCUT_TEMPLATES.slice(0, 3).map(renderTemplateCardHtml).join('');
    const fullBox = document.getElementById('ccFullTemplatesGrid');
    if (fullBox) fullBox.innerHTML = CAPCUT_TEMPLATES.map(renderTemplateCardHtml).join('');
    const draftsBox = document.getElementById('ccSavedDraftsList');
    if (draftsBox) {
      const drafts = JSON.parse(localStorage.getItem('galaxora_cc_drafts') || '[]');
      if (!drafts.length) {
        draftsBox.innerHTML = '<div class="col-span-full rounded-xl bg-white/[0.04] border border-white/[0.07] p-4 text-center text-xs text-slate-400">Belum ada draf tersimpan. Pilih salah satu mode edit di atas untuk memulai.</div>';
      } else {
        draftsBox.innerHTML = drafts.map((d) => `
          <div onclick="ccStartNewWorkspace('${d.mode || 'bebas'}', true)" class="cursor-pointer rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 p-2.5 flex items-center gap-3">
            <div class="w-14 h-10 rounded-lg bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center">
              ${d.thumb ? `<img src="${d.thumb}" class="w-full h-full object-cover" />` : `<i data-lucide="film" class="w-4 h-4 text-cyan-400"></i>`}
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-xs font-extrabold text-white truncate">${d.title}</p>
              <p class="text-[10px] text-slate-400">${d.mode === 'donghua' ? 'Anime 3D / Donghua' : 'Edit Bebas'} • ${d.clipCount} Klip • ${d.time}</p>
            </div>
          </div>
        `).join('');
      }
    }
    if (window.lucide) lucide.createIcons();
  }

  // =========================================================
  // CONTEXTUAL DRILL-DOWN TOOLBAR (TERMASUK CUTOUT & SPEED CURVE)
  // =========================================================
  function renderContextualToolbar() {
    const bar = document.getElementById('capcutBottomToolbar');
    if (!bar) return;

    if (state.toolbarMode === 'clip') {
      const activeClip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
      const curveLbl = activeClip && activeClip.speedCurve && activeClip.speedCurve !== 'normal'
        ? SPEED_CURVES[activeClip.speedCurve]?.label
        : `${activeClip ? activeClip.speed : 1.0}x`;
      bar.innerHTML = `
        <button type="button" onclick="ccSetToolbarMode('root')" class="w-8 h-10 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0" title="Kembali">
          <i data-lucide="chevron-left" class="w-4 h-4"></i>
        </button>
        <button type="button" onclick="ccSplitAtPlayhead()" class="flex flex-col items-center justify-center gap-0.5 px-2 text-cyan-300 shrink-0">
          <i data-lucide="scissors" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Bagi</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('speed', 'Kurva Kecepatan & Trim')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-300 shrink-0">
          <i data-lucide="gauge" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Speed (${curveLbl})</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('cutout', 'Hapus Latar Belakang AI (Cutout)')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-emerald-300 shrink-0">
          <i data-lucide="user-check" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Cutout</span>
        </button>
        <button type="button" onclick="ccToggleKeyframe()" class="flex flex-col items-center justify-center gap-0.5 px-2 text-amber-300 shrink-0">
          <i data-lucide="diamond" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Keyframe</span>
        </button>
        <button type="button" onclick="ccMirrorClip()" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-300 shrink-0">
          <i data-lucide="flip-horizontal" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Cermin</span>
        </button>
        <button type="button" onclick="ccDuplicateSelected()" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-300 shrink-0">
          <i data-lucide="copy" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Salin</span>
        </button>
        <button type="button" onclick="ccDeleteSelected()" class="flex flex-col items-center justify-center gap-0.5 px-2 text-rose-400 shrink-0">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Hapus</span>
        </button>
      `;
    } else {
      bar.innerHTML = `
        <button type="button" onclick="ccSetToolbarMode('clip')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="scissors" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Edit</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('audio', 'Musik Bawaan, Lagu AI & SFX')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="music" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Audio</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('text', 'Teks, Animasi Masuk/Keluar & Auto-Sub')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="type" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Teks</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('cutout', 'Hapus Latar Belakang AI (Cutout)')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-emerald-300 shrink-0">
          <i data-lucide="user-check" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Cutout</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('overlay', 'Stiker & Overlay PIP')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="layers" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Stiker</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('vfx', 'Efek Layar Video')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="sparkles" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Efek</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('trans', 'Transisi Antar Klip')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="zap" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Transisi</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('filter', 'Filter Warna & Adjust')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="sliders" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Filter</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('ratio', 'Rasio & Kanvas')" class="flex flex-col items-center justify-center gap-0.5 px-2 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="crop" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Rasio</span>
        </button>
      `;
    }
    if (window.lucide) lucide.createIcons();
  }

  window.ccSetToolbarMode = function (mode) {
    state.toolbarMode = mode;
    renderContextualToolbar();
  };

  window.ccOpenDrawer = function (panelKey, titleText) {
    document.getElementById('capcutDrawerTitle').textContent = titleText || 'Alat CapCut';
    ['speed', 'cutout', 'audio', 'text', 'overlay', 'vfx', 'trans', 'filter', 'ratio'].forEach((k) => {
      document.getElementById(`cc-panel-${k}`).classList.add('hidden');
    });
    document.getElementById(`cc-panel-${panelKey}`).classList.remove('hidden');
    document.getElementById('capcutSubDrawer').classList.remove('hidden');

    if (panelKey === 'speed') {
      const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
      const curveKey = clip?.speedCurve || 'normal';
      document.getElementById('ccCurveActiveLabel').textContent = SPEED_CURVES[curveKey]?.label || 'Normal';
      document.getElementById('ccSpeedCurveGraphBox').innerHTML = renderSpeedCurveSvg(curveKey);
    }
  };

  window.ccCloseDrawer = function () {
    document.getElementById('capcutSubDrawer').classList.add('hidden');
  };

  window.ccSwitchAudioTab = function (tabKey, btn) {
    ['bgm', 'aimusic', 'sfx', 'custom'].forEach((t) => {
      document.getElementById(`aud-tab-${t}`).classList.add('hidden');
    });
    document.getElementById(`aud-tab-${tabKey}`).classList.remove('hidden');
    document.querySelectorAll('.aud-subtab').forEach((b) => {
      b.classList.remove('bg-teal-400', 'text-slate-950', 'font-extrabold');
      b.classList.add('text-slate-300', 'font-bold');
    });
    if (btn) {
      btn.classList.remove('text-slate-300', 'font-bold');
      btn.classList.add('bg-teal-400', 'text-slate-950', 'font-extrabold');
    }
  };

  // BUAT LAGU AI ASLI LANGSUNG DI DALAM EDITOR CAPCUT
  window.ccGenerateRealAiMusicToTimeline = async function () {
    const promptVal = document.getElementById('ccAiMusicPrompt').value.trim();
    if (!promptVal) {
      showToast('Isi deskripsi lagu AI dulu');
      return;
    }
    const btn = document.getElementById('btnCcGenAiMusic');
    const endpoint = (localStorage.getItem('galaxora_music_server') || '/api/generate-music').trim();
    const userHfKey = (localStorage.getItem('galaxora_hf_byok') || '').trim();
    const userFalKey = (localStorage.getItem('galaxora_byok') || '').trim();

    btn.disabled = true;
    btn.textContent = 'Membuat...';
    showToast('Menghasilkan lagu AI asli dari server...', true);

    try {
      const firstRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptVal,
          genre: 'Cinematic Anime & Modern Soundtrack',
          instrumental: true,
          userHfKey: userHfKey || undefined,
          userFalKey: userFalKey || undefined,
        }),
      });
      const firstData = await firstRes.json();
      if (!firstRes.ok) throw new Error(firstData?.error || 'Gagal membuat lagu AI.');

      let audioUrl = firstData.audioUrl;
      const taskId = firstData.taskId;
      if (!audioUrl && taskId) {
        for (let i = 1; i <= 40; i++) {
          showToast(`Merender lagu AI... (${i * 5} dtk)`, true);
          await new Promise((r) => setTimeout(r, 5000));
          const pollRes = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ taskId }),
          });
          const pollData = await pollRes.json();
          if (pollData.success && pollData.audioUrl) {
            audioUrl = pollData.audioUrl;
            break;
          }
        }
      }
      if (!audioUrl) throw new Error('Waktu tunggu lagu habis.');

      pushHistory();
      const tot = Math.max(5, getTotalDuration());
      const title = promptVal.slice(0, 24);
      const aud = {
        id: 'aud_ai_' + Date.now(),
        name: `✨ ${title}`,
        kind: 'bgm',
        url: getPlayableVideoUrl(audioUrl),
        start: Number(state.playhead.toFixed(1)),
        end: Number(tot.toFixed(1)),
        volume: 0.42,
      };
      state.audios.push(aud);
      state.sel = { kind: 'audio', id: aud.id };
      if (typeof saveToGallery === 'function') saveToGallery('music', title, audioUrl, '');
      renderTimeline();
      showToast(`Lagu AI "${title}" langsung masuk timeline!`);
    } catch (err) {
      showToast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ Buat & Pasang';
    }
  };

  window.ccPreviewBuiltInBgm = async function (presetId) {
    showToast('Menyiapkan musik...', true);
    const url = await getBuiltInBgmUrl(presetId);
    const player = document.getElementById('editorAssetPreviewPlayer');
    player.src = url;
    player.volume = 0.5;
    await player.play().catch(() => {});
    showToast('Memutar musik');
  };

  window.ccUseBuiltInBgm = async function (presetId, label) {
    const player = document.getElementById('editorAssetPreviewPlayer');
    if (player) player.pause();
    const url = await getBuiltInBgmUrl(presetId);
    pushHistory();
    const tot = Math.max(5, getTotalDuration());
    const aud = {
      id: 'aud_' + Date.now(),
      name: label,
      kind: 'bgm',
      url,
      start: Number(state.playhead.toFixed(1)),
      end: Number(tot.toFixed(1)),
      volume: 0.36,
    };
    state.audios.push(aud);
    state.sel = { kind: 'audio', id: aud.id };
    renderTimeline();
    showToast(`Musik "${label}" terpasang!`);
  };

  window.ccAddSfxDirect = function (sfxType, label) {
    pushHistory();
    const tot = Math.max(5, getTotalDuration());
    const aud = {
      id: 'sfx_' + Date.now(),
      name: label,
      kind: 'sfx',
      sfxType,
      start: Number(state.playhead.toFixed(1)),
      end: Number(Math.min(tot, state.playhead + 1.5).toFixed(1)),
      volume: 0.9,
    };
    state.audios.push(aud);
    state.sel = { kind: 'audio', id: aud.id };
    renderTimeline();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    window.playAnimeSfx(sfxType, ctx, ctx.destination, 1.5);
    showToast(`Efek ${label} dipasang di ${aud.start}d!`);
  };

  window.ccSetVideoEffect = function (fxType, label) {
    pushHistory();
    state.videoEffect = fxType;
    ccRenderPreview();
    showToast(`Efek Layar: ${label}`);
  };

  // CUTOUT HANDLERS
  window.ccSetClipCutout = function (mode) {
    const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    if (!clip) {
      showToast('Pilih klip video/foto dulu');
      return;
    }
    pushHistory();
    clip.cutout = mode;
    clip.cutoutTolerance = Number(document.getElementById('ccCutoutTolRange').value) || 48;
    clip.cutoutBg = document.getElementById('ccCutoutBgSelect').value || 'aura';
    ccRenderPreview();
    showToast(mode === 'none' ? 'Cutout dimatikan' : `✨ Cutout (${mode.toUpperCase()}) aktif!`);
  };

  window.ccUpdateCutoutParams = function () {
    const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    const tol = Number(document.getElementById('ccCutoutTolRange').value) || 48;
    document.getElementById('ccCutoutTolVal').textContent = tol;
    if (!clip) return;
    if (!clip.cutout || clip.cutout === 'none') clip.cutout = 'auto';
    clip.cutoutTolerance = tol;
    clip.cutoutBg = document.getElementById('ccCutoutBgSelect').value || 'aura';
    ccRenderPreview();
  };

  function pushHistory() {
    const snap = JSON.stringify({
      clips: state.clips.map((c) => ({ ...c, imgObj: undefined })),
      texts: state.texts,
      stickers: state.stickers,
      overlays: state.overlays.map((o) => ({ ...o, imgObj: undefined })),
      audios: state.audios,
      videoEffect: state.videoEffect,
    });
    state.undo.push(snap);
    if (state.undo.length > 25) state.undo.shift();
    state.redo = [];
  }

  function applySnapshot(snapStr) {
    const data = JSON.parse(snapStr);
    state.clips = (data.clips || []).map((c) => {
      if (c.mediaType === 'image' && c.url) {
        const img = new Image();
        img.src = c.url;
        return { ...c, imgObj: img };
      }
      return c;
    });
    state.texts = data.texts || [];
    state.stickers = data.stickers || [];
    state.audios = data.audios || [];
    state.videoEffect = data.videoEffect || 'none';
    state.overlays = (data.overlays || []).map((o) => {
      const img = new Image();
      img.src = o.imgData;
      return { ...o, imgObj: img };
    });
    renderTimeline();
    syncVideoToPlayhead(true);
  }

  window.ccUndo = function () {
    if (!state.undo.length) return;
    state.redo.push(JSON.stringify({
      clips: state.clips.map((c) => ({ ...c, imgObj: undefined })),
      texts: state.texts,
      stickers: state.stickers,
      overlays: state.overlays.map((o) => ({ ...o, imgObj: undefined })),
      audios: state.audios,
      videoEffect: state.videoEffect,
    }));
    applySnapshot(state.undo.pop());
    showToast('Undo');
  };

  window.ccRedo = function () {
    if (!state.redo.length) return;
    state.undo.push(JSON.stringify({
      clips: state.clips.map((c) => ({ ...c, imgObj: undefined })),
      texts: state.texts,
      stickers: state.stickers,
      overlays: state.overlays.map((o) => ({ ...o, imgObj: undefined })),
      audios: state.audios,
      videoEffect: state.videoEffect,
    }));
    applySnapshot(state.redo.pop());
    showToast('Redo');
  };

  function getTotalDuration() {
    return state.clips.reduce((acc, c) => acc + Math.max(0.3, (c.trimEnd - c.trimStart) / c.speed), 0);
  }

  function getClipSegmentAtTime(t) {
    let cursor = 0;
    for (let i = 0; i < state.clips.length; i++) {
      const c = state.clips[i];
      const dur = Math.max(0.3, (c.trimEnd - c.trimStart) / c.speed);
      if (t >= cursor && t <= cursor + dur + 0.001) {
        return { clip: c, index: i, segStart: cursor, segDur: dur, localElapsed: t - cursor };
      }
      cursor += dur;
    }
    if (state.clips.length > 0) {
      const lastIdx = state.clips.length - 1;
      const last = state.clips[lastIdx];
      const lastDur = Math.max(0.3, (last.trimEnd - last.trimStart) / last.speed);
      return { clip: last, index: lastIdx, segStart: Math.max(0, cursor - lastDur), segDur: lastDur, localElapsed: lastDur };
    }
    return null;
  }

  // =========================================================
  // RENDER TIMELINE + DRAG REORDER KLIP (GESER URUTAN KLIP)
  // =========================================================
  function renderTimeline() {
    const totalDur = getTotalDuration();
    document.getElementById('editorTotTimeLabel').textContent = `00:${totalDur.toFixed(1).padStart(4, '0')}`;
    document.getElementById('editorCurTimeLabel').textContent = `00:${state.playhead.toFixed(1).padStart(4, '0')}`;

    const emptyEl = document.getElementById('editorEmptyOverlay');
    if (emptyEl) emptyEl.classList.toggle('hidden', state.clips.length > 0);

    const stageW = Math.max(300, Math.ceil(totalDur + 2) * state.pxPerSec);
    const innerStage = document.getElementById('timelineInnerStage');
    if (innerStage) innerStage.style.width = `${stageW}px`;

    const secCount = Math.max(5, Math.ceil(totalDur + 1));
    let rulerHtml = '';
    for (let s = 0; s <= secCount; s++) {
      rulerHtml += `<div style="width:${state.pxPerSec}px" class="shrink-0 border-l border-white/15 pl-1">00:${s.toString().padStart(2, '0')}</div>`;
    }
    document.getElementById('timelineRulerTicks').innerHTML = rulerHtml;

    const videoRow = document.getElementById('editorVideoTrackRow');
    videoRow.innerHTML = state.clips.map((clip, idx) => {
      const dur = Math.max(0.3, (clip.trimEnd - clip.trimStart) / clip.speed);
      const wPx = Math.max(46, Math.round(dur * state.pxPerSec));
      const isSel = state.sel.kind === 'clip' && state.sel.id === clip.id;

      const framesHtml = clip.frames && clip.frames.length
        ? clip.frames.map((src) => `<img src="${src}" class="h-11 flex-1 min-w-[26px] object-cover pointer-events-none" alt="f" />`).join('')
        : `<div class="h-11 w-full bg-slate-800 flex items-center px-2 text-[9.5px] font-bold truncate">${clip.name}</div>`;

      const kfHtml = (clip.keyframes || []).map((k) => {
        const pct = Math.min(94, Math.max(6, (k.time / dur) * 100));
        return `<span style="left:${pct}%" class="absolute top-1 -translate-x-1/2 text-[9px] text-amber-300 drop-shadow">◆</span>`;
      }).join('');

      const transBtn = idx > 0
        ? `<button type="button" onclick="event.stopPropagation(); ccSelectItem('clip','${clip.id}'); ccOpenDrawer('trans','Transisi Antar Klip');" class="-mx-1.5 z-20 w-5 h-5 rounded ${clip.transition !== 'none' ? 'bg-[#00E5FF] text-black' : 'bg-white text-black'} flex items-center justify-center text-[10px] font-black shrink-0 shadow" title="Transisi">⚡</button>`
        : '';

      return `
        ${transBtn}
        <div
          draggable="true"
          ondragstart="ccOnClipDragStart(event, ${idx})"
          ondragover="event.preventDefault()"
          ondrop="ccOnClipDrop(event, ${idx})"
          onclick="ccSelectItem('clip','${clip.id}')"
          style="width:${wPx}px"
          class="relative h-11 rounded-md overflow-hidden flex items-center cursor-grab active:cursor-grabbing shrink-0 ${isSel ? 'ring-2 ring-white z-10' : 'opacity-85'}"
        >
          ${isSel ? `<div onpointerdown="ccStartTrimDrag(event,'clip','${clip.id}','left')" class="w-3 h-full bg-white text-black flex items-center justify-center text-[8px] font-black cursor-ew-resize shrink-0">◀</div>` : ''}
          <div class="relative flex-1 h-full flex overflow-hidden bg-black">
            ${framesHtml}
            ${kfHtml}
            <span class="absolute bottom-0.5 left-1 px-1 rounded bg-black/75 text-[8px] font-extrabold text-white">${dur.toFixed(1)}d</span>
            ${clip.cutout && clip.cutout !== 'none' ? `<span class="absolute top-0.5 right-1 px-1 rounded bg-emerald-400 text-black text-[7.5px] font-black">CUT</span>` : ''}
          </div>
          ${isSel ? `<div onpointerdown="ccStartTrimDrag(event,'clip','${clip.id}','right')" class="w-3 h-full bg-white text-black flex items-center justify-center text-[8px] font-black cursor-ew-resize shrink-0">▶</div>` : ''}
        </div>
      `;
    }).join('');

    const ovRow = document.getElementById('editorOverlayTrackRow');
    ovRow.style.width = `${stageW}px`;
    ovRow.innerHTML = state.overlays.map((ov) => {
      const leftPx = Math.round(ov.start * state.pxPerSec);
      const wPx = Math.max(36, Math.round((ov.end - ov.start) * state.pxPerSec));
      const isSel = state.sel.kind === 'overlay' && state.sel.id === ov.id;
      return `
        <div onclick="ccSelectItem('overlay','${ov.id}')" style="left:${leftPx}px; width:${wPx}px" class="absolute top-0.5 bottom-0.5 rounded bg-indigo-500/90 text-white px-1 flex items-center justify-between text-[9px] font-bold cursor-pointer truncate ${isSel ? 'ring-2 ring-white z-10' : ''}">
          <span onpointerdown="ccStartTrimDrag(event,'overlay','${ov.id}','left')" class="w-2 h-full bg-white/50 rounded-l cursor-ew-resize shrink-0"></span>
          <span class="truncate px-1">🖼️ ${ov.name}</span>
          <span onpointerdown="ccStartTrimDrag(event,'overlay','${ov.id}','right')" class="w-2 h-full bg-white/50 rounded-r cursor-ew-resize shrink-0"></span>
        </div>
      `;
    }).join('');

    const txtRow = document.getElementById('editorTextTrackRow');
    txtRow.style.width = `${stageW}px`;
    const mergedTextLayers = [
      ...state.texts.map((t) => ({ ...t, _k: 'text', _lbl: `T: ${t.text}` })),
      ...state.stickers.map((s) => ({ ...s, _k: 'sticker', _lbl: s.text })),
    ];
    txtRow.innerHTML = mergedTextLayers.map((item) => {
      const leftPx = Math.round(item.start * state.pxPerSec);
      const wPx = Math.max(38, Math.round((item.end - item.start) * state.pxPerSec));
      const isSel = state.sel.kind === item._k && state.sel.id === item.id;
      return `
        <div onclick="ccSelectItem('${item._k}','${item.id}')" style="left:${leftPx}px; width:${wPx}px" class="absolute top-0.5 bottom-0.5 rounded bg-amber-500/90 text-slate-950 px-1 flex items-center justify-between text-[9.5px] font-extrabold cursor-pointer truncate ${isSel ? 'ring-2 ring-white z-10' : ''}">
          <span onpointerdown="ccStartTrimDrag(event,'${item._k}','${item.id}','left')" class="w-2 h-full bg-white/60 rounded-l cursor-ew-resize shrink-0"></span>
          <span class="truncate px-1">${item._lbl}</span>
          <span onpointerdown="ccStartTrimDrag(event,'${item._k}','${item.id}','right')" class="w-2 h-full bg-white/60 rounded-r cursor-ew-resize shrink-0"></span>
        </div>
      `;
    }).join('');

    const audRow = document.getElementById('editorAudioTrackRow');
    audRow.style.width = `${stageW}px`;
    audRow.innerHTML = state.audios.map((aud) => {
      const leftPx = Math.round(aud.start * state.pxPerSec);
      const wPx = Math.max(38, Math.round((aud.end - aud.start) * state.pxPerSec));
      const isSel = state.sel.kind === 'audio' && state.sel.id === aud.id;
      return `
        <div onclick="ccSelectItem('audio','${aud.id}')" style="left:${leftPx}px; width:${wPx}px" class="absolute top-0.5 bottom-0.5 rounded bg-teal-400/90 text-slate-950 px-1 flex items-center justify-between text-[9.5px] font-extrabold cursor-pointer truncate ${isSel ? 'ring-2 ring-white z-10' : ''}">
          <span onpointerdown="ccStartTrimDrag(event,'audio','${aud.id}','left')" class="w-2 h-full bg-white/60 rounded-l cursor-ew-resize shrink-0"></span>
          <span class="truncate px-1">🎵 ${aud.name}</span>
          <span onpointerdown="ccStartTrimDrag(event,'audio','${aud.id}','right')" class="w-2 h-full bg-white/60 rounded-r cursor-ew-resize shrink-0"></span>
        </div>
      `;
    }).join('');

    const activeClip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    if (activeClip) {
      document.getElementById('edTrimStart').value = activeClip.trimStart;
      document.getElementById('edTrimEnd').value = activeClip.trimEnd;
      document.getElementById('edZoomRange').value = activeClip.zoom;
      document.getElementById('edZoomLabel').textContent = activeClip.zoom;
    }
    renderContextualToolbar();
  }

  window.ccOnClipDragStart = function (e, idx) {
    state.dragReorderIdx = idx;
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  };

  window.ccOnClipDrop = function (e, targetIdx) {
    e.preventDefault();
    const fromIdx = state.dragReorderIdx;
    state.dragReorderIdx = null;
    if (fromIdx === null || fromIdx === targetIdx || !state.clips[fromIdx]) return;
    pushHistory();
    const [moved] = state.clips.splice(fromIdx, 1);
    state.clips.splice(targetIdx, 0, moved);
    renderTimeline();
    syncVideoToPlayhead(true);
    showToast('Urutan klip dipindahkan!');
  };

  window.ccSelectItem = function (kind, id) {
    state.sel = { kind, id };
    if (kind === 'clip') {
      state.toolbarMode = 'clip';
    } else if (kind === 'text') {
      const t = state.texts.find((x) => x.id === id);
      if (t) {
        document.getElementById('edOverlayText').value = t.text;
        document.getElementById('edTextStyle').value = t.styleMode || 'outline';
        document.getElementById('edTextColor').value = t.color || '#FFFFFF';
        document.getElementById('edTextAnimIn').value = t.animIn || 'pop';
        document.getElementById('edTextAnimOut').value = t.animOut || 'fade';
        ccOpenDrawer('text', 'Edit Teks & Animasi Masuk/Keluar');
      }
    } else if (kind === 'sticker' || kind === 'overlay') {
      ccOpenDrawer('overlay', 'Stiker & Overlay PIP');
    } else if (kind === 'audio') {
      ccOpenDrawer('audio', 'Musik Bawaan, Lagu AI & SFX');
    }
    renderTimeline();
    ccRenderPreview();
  };

  window.ccStartTrimDrag = function (e, kind, id, edge) {
    e.stopPropagation();
    pushHistory();
    state.dragTimeline = { kind, id, edge, startX: e.clientX };
  };

  window.addEventListener('pointermove', (e) => {
    if (!state.dragTimeline) return;
    const dx = e.clientX - state.dragTimeline.startX;
    state.dragTimeline.startX = e.clientX;
    const deltaSec = dx / state.pxPerSec;

    if (state.dragTimeline.kind === 'clip') {
      const c = state.clips.find((x) => x.id === state.dragTimeline.id);
      if (!c) return;
      if (state.dragTimeline.edge === 'left') {
        c.trimStart = Number(Math.min(c.trimEnd - 0.3, Math.max(0, c.trimStart + deltaSec * c.speed)).toFixed(1));
      } else {
        c.trimEnd = Number(Math.max(c.trimStart + 0.3, Math.min(c.sourceDur, c.trimEnd + deltaSec * c.speed)).toFixed(1));
      }
    } else {
      const arr = state.dragTimeline.kind === 'text' ? state.texts
        : state.dragTimeline.kind === 'sticker' ? state.stickers
        : state.dragTimeline.kind === 'overlay' ? state.overlays
        : state.audios;
      const item = arr.find((x) => x.id === state.dragTimeline.id);
      if (!item) return;
      if (state.dragTimeline.edge === 'left') {
        item.start = Number(Math.min(item.end - 0.3, Math.max(0, item.start + deltaSec)).toFixed(1));
      } else {
        item.end = Number(Math.max(item.start + 0.3, item.end + deltaSec).toFixed(1));
      }
    }
    renderTimeline();
    ccRenderPreview();
  });

  window.addEventListener('pointerup', () => {
    state.dragTimeline = null;
  });

  window.ccZoomTimeline = function (delta) {
    state.pxPerSec = Math.min(180, Math.max(32, state.pxPerSec + delta));
    document.getElementById('tlZoomLabel').textContent = `${Math.round((state.pxPerSec / 70) * 100)}%`;
    renderTimeline();
    syncTimelineScroll();
  };

  window.ccOnTimelineScroll = function () {
    if (state.programmaticScroll || state.playing) return;
    const box = document.getElementById('timelineScrollBox');
    const tot = getTotalDuration();
    state.playhead = Math.min(tot, Math.max(0, box.scrollLeft / state.pxPerSec));
    document.getElementById('editorCurTimeLabel').textContent = `00:${state.playhead.toFixed(1).padStart(4, '0')}`;
    syncVideoToPlayhead(true);
  };

  function syncTimelineScroll() {
    const box = document.getElementById('timelineScrollBox');
    if (!box) return;
    state.programmaticScroll = true;
    box.scrollLeft = state.playhead * state.pxPerSec;
    requestAnimationFrame(() => { state.programmaticScroll = false; });
  }

  window.ccStepPlayhead = function (delta) {
    stopEditorPlayback();
    const tot = getTotalDuration();
    state.playhead = Math.min(tot, Math.max(0, state.playhead + delta));
    document.getElementById('editorCurTimeLabel').textContent = `00:${state.playhead.toFixed(1).padStart(4, '0')}`;
    syncTimelineScroll();
    syncVideoToPlayhead(true);
  };

  async function syncVideoToPlayhead(forceSeek = false) {
    const seg = getClipSegmentAtTime(state.playhead);
    if (!seg) {
      ccRenderPreview();
      return;
    }
    if (seg.clip.mediaType === 'image') {
      ccRenderPreview();
      return;
    }
    const vid = document.getElementById('editorPreviewVideo');
    if (vid.src !== seg.clip.url) {
      vid.src = seg.clip.url;
      await new Promise((r) => { vid.onloadeddata = r; vid.onerror = r; });
    }
    const curveMult = getSpeedMultiplierAtProgress(seg.clip.speedCurve || 'normal', seg.localElapsed / Math.max(0.1, seg.segDur));
    vid.playbackRate = seg.clip.speed * curveMult;
    const targetT = Math.min(seg.clip.trimEnd, seg.clip.trimStart + seg.localElapsed * seg.clip.speed);
    if (forceSeek || Math.abs(vid.currentTime - targetT) > 0.25) {
      vid.currentTime = targetT;
      await new Promise((r) => { vid.onseeked = r; setTimeout(r, 90); });
    }
    ccRenderPreview();
  }

  function getInterpolatedKf(clip, localElapsed) {
    if (!clip.keyframes || !clip.keyframes.length) return { zoom: clip.zoom || 100, posX: 0, posY: 0 };
    if (clip.keyframes.length === 1) return clip.keyframes[0];
    const kfs = clip.keyframes;
    if (localElapsed <= kfs[0].time) return kfs[0];
    if (localElapsed >= kfs[kfs.length - 1].time) return kfs[kfs.length - 1];
    for (let i = 0; i < kfs.length - 1; i++) {
      if (localElapsed >= kfs[i].time && localElapsed <= kfs[i + 1].time) {
        const r = (localElapsed - kfs[i].time) / Math.max(0.01, kfs[i + 1].time - kfs[i].time);
        return {
          zoom: kfs[i].zoom + (kfs[i + 1].zoom - kfs[i].zoom) * r,
          posX: kfs[i].posX + (kfs[i + 1].posX - kfs[i].posX) * r,
          posY: kfs[i].posY + (kfs[i + 1].posY - kfs[i].posY) * r,
        };
      }
    }
    return { zoom: clip.zoom || 100, posX: 0, posY: 0 };
  }

  function drawScreenVideoEffect(ctx, fxType, t, cw, ch) {
    if (!fxType || fxType === 'none') return;
    ctx.save();

    if (fxType === 'speedlines') {
      const cx = cw / 2;
      const cy = ch / 2;
      const maxR = Math.hypot(cx, cy);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      for (let i = 0; i < 42; i++) {
        const angle = (i / 42) * Math.PI * 2 + Math.sin(t * 18 + i) * 0.03;
        const innerR = maxR * (0.58 + ((i * 7 + Math.floor(t * 24)) % 10) * 0.022);
        ctx.lineWidth = (i % 3) + 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
        ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
        ctx.stroke();
      }
    } else if (fxType === 'rain') {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.52)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 65; i++) {
        const rx = ((i * 97 + t * 240) % (cw + 100)) - 50;
        const ry = ((i * 53 + t * 980) % (ch + 100)) - 50;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 10, ry + 32);
        ctx.stroke();
      }
    } else if (fxType === 'particles') {
      for (let i = 0; i < 28; i++) {
        const px = ((i * 137 + Math.sin(t * 1.4 + i) * 45) % cw + cw) % cw;
        const py = ((ch - ((t * 55 + i * 71) % ch)) + ch) % ch;
        const r = 2.5 + (i % 4) * 1.6;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.75)' : 'rgba(56, 189, 248, 0.75)';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fxType === 'cinema') {
      const barH = Math.round(ch * 0.11);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, cw, barH);
      ctx.fillRect(0, ch - barH, cw, barH);
    } else if (fxType === 'glitch') {
      const bandY = ((t * 420) % ch);
      ctx.fillStyle = 'rgba(0, 229, 255, 0.22)';
      ctx.fillRect(0, bandY, cw, 18);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.fillRect(0, (bandY + 90) % ch, cw, 12);
    } else if (fxType === 'vignette') {
      const grad = ctx.createRadialGradient(cw / 2, ch / 2, cw * 0.25, cw / 2, ch / 2, cw * 0.72);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.78)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);
    }

    ctx.restore();
  }

  // RENDER TEKS DENGAN ANIMASI MASUK & KELUAR ALA CAPCUT
  function drawAnimatedTextLayer(ctx, txt, t, cw, ch) {
    const clean = (txt.text || '').trim();
    if (!clean) return { box: null };

    const elapsed = t - txt.start;
    const remaining = txt.end - t;
    const animDur = 0.42;

    let alpha = 1.0;
    let scaleMult = 1.0;
    let offY = 0;
    let displayStr = clean;

    // Animasi Masuk (In)
    if (elapsed < animDur && txt.animIn && txt.animIn !== 'none') {
      const p = Math.max(0, Math.min(1, elapsed / animDur));
      if (txt.animIn === 'fade') {
        alpha = p;
      } else if (txt.animIn === 'pop') {
        scaleMult = p < 0.7 ? (p / 0.7) * 1.18 : 1.18 - ((p - 0.7) / 0.3) * 0.18;
      } else if (txt.animIn === 'typewriter') {
        const charCount = Math.max(1, Math.ceil(clean.length * p));
        displayStr = clean.slice(0, charCount);
      } else if (txt.animIn === 'slide_up') {
        alpha = p;
        offY = (1 - p) * 48;
      } else if (txt.animIn === 'zoom') {
        alpha = p;
        scaleMult = 0.4 + 0.6 * p;
      }
    }

    // Animasi Keluar (Out)
    if (remaining < animDur && txt.animOut && txt.animOut !== 'none') {
      const p = Math.max(0, Math.min(1, remaining / animDur));
      if (txt.animOut === 'fade') {
        alpha *= p;
      } else if (txt.animOut === 'zoom_out') {
        alpha *= p;
        scaleMult *= (0.5 + 0.5 * p);
      } else if (txt.animOut === 'slide_down') {
        alpha *= p;
        offY += (1 - p) * 45;
      }
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const animatedItem = {
      ...txt,
      text: displayStr,
      scale: (txt.scale || 1.0) * scaleMult,
      y: (txt.y ?? 0.85) + offY / ch,
    };
    const res = drawTextLayerOnCanvas(ctx, animatedItem, cw, ch);
    ctx.restore();
    return res;
  }

  function drawFrameComposited(ctx, vid, t, cw, ch, isExporting) {
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, cw, ch);

    const seg = getClipSegmentAtTime(t);
    const isImageMedia = seg && seg.clip.mediaType === 'image' && seg.clip.imgObj && seg.clip.imgObj.complete;
    const isVideoMedia = seg && seg.clip.mediaType !== 'image' && vid && vid.readyState >= 2;

    if (seg && (isImageMedia || isVideoMedia)) {
      const rawEl = isImageMedia ? seg.clip.imgObj : vid;
      const vw = isImageMedia ? (rawEl.naturalWidth || cw) : (vid.videoWidth || cw);
      const vh = isImageMedia ? (rawEl.naturalHeight || ch) : (vid.videoHeight || ch);

      const bright = document.getElementById('edBrightness').value;
      const contrast = document.getElementById('edContrast').value;
      const sat = document.getElementById('edSaturation').value;
      if (!isExporting) {
        document.getElementById('edBrightVal').textContent = bright;
        document.getElementById('edContrastVal').textContent = contrast;
        document.getElementById('edSatVal').textContent = sat;
      }
      const baseF = seg.clip.filter && seg.clip.filter !== 'none' ? seg.clip.filter : '';
      const filterStr = `${baseF} brightness(${bright}%) contrast(${contrast}%) saturate(${sat}%)`.trim();

      const hasCutout = seg.clip.cutout && seg.clip.cutout !== 'none';
      const sourceEl = hasCutout
        ? getProcessedCutoutSource(rawEl, vw, vh, seg.clip.cutout, seg.clip.cutoutTolerance || 48)
        : rawEl;

      if (hasCutout) {
        drawCutoutReplacementBg(ctx, seg.clip.cutoutBg || 'aura', t, cw, ch);
      } else if (state.bgMode === 'blur') {
        ctx.save();
        ctx.filter = `${filterStr} blur(26px) brightness(0.55)`.trim();
        const cover = Math.max(cw / vw, ch / vh) * 1.1;
        ctx.drawImage(rawEl, (cw - vw * cover) / 2, (ch - vh * cover) / 2, vw * cover, vh * cover);
        ctx.restore();
      }

      const kf = getInterpolatedKf(seg.clip, seg.localElapsed);
      let tScale = 1, tOffX = 0, tOffY = 0, tAlpha = 1, flash = 0;
      if (seg.clip.transition && seg.clip.transition !== 'none' && seg.localElapsed < 0.45) {
        const p = Math.min(1, seg.localElapsed / 0.45);
        if (seg.clip.transition === 'fade') tAlpha = p;
        else if (seg.clip.transition === 'zoom') tScale = 1.32 - 0.32 * p;
        else if (seg.clip.transition === 'slide') tOffX = (1 - p) * cw * 0.65;
        else if (seg.clip.transition === 'flash') flash = 1 - p;
        else if (seg.clip.transition === 'shake') {
          tOffX = Math.sin(seg.localElapsed * 55) * 18 * (1 - p);
          tOffY = Math.cos(seg.localElapsed * 45) * 12 * (1 - p);
        }
      }

      ctx.save();
      ctx.globalAlpha = tAlpha;
      ctx.filter = filterStr;
      const zoomScale = ((kf.zoom || 100) / 100) * tScale;
      const fit = Math.min(cw / vw, ch / vh) * zoomScale;
      ctx.translate(cw / 2 + tOffX + (kf.posX || 0), ch / 2 + tOffY + (kf.posY || 0));
      if (seg.clip.mirror) ctx.scale(-1, 1);
      ctx.drawImage(sourceEl, -(vw * fit) / 2, -(vh * fit) / 2, vw * fit, vh * fit);
      ctx.restore();

      if (flash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${flash})`;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }
    }

    drawScreenVideoEffect(ctx, state.videoEffect, t, cw, ch);

    let activeBox = null;

    state.overlays.forEach((ov) => {
      if (t >= ov.start && t <= ov.end && ov.imgObj && ov.imgObj.complete) {
        const w = cw * (ov.scale || 0.42);
        const h = (ov.imgObj.height / Math.max(1, ov.imgObj.width)) * w;
        const cx = ov.x * cw;
        const cy = ov.y * ch;
        ctx.drawImage(ov.imgObj, cx - w / 2, cy - h / 2, w, h);
        if (!isExporting && state.sel.kind === 'overlay' && state.sel.id === ov.id) {
          activeBox = { x: cx - w / 2 - 6, y: cy - h / 2 - 6, w: w + 12, h: h + 12 };
        }
      }
    });

    state.stickers.forEach((st) => {
      if (t >= st.start && t <= st.end) {
        const res = drawStickerLayerOnCanvas(ctx, st, cw, ch);
        if (!isExporting && state.sel.kind === 'sticker' && state.sel.id === st.id) {
          activeBox = res.box;
        }
      }
    });

    state.texts.forEach((txt) => {
      if (t >= txt.start && t <= txt.end) {
        const res = drawAnimatedTextLayer(ctx, txt, t, cw, ch);
        if (!isExporting && state.sel.kind === 'text' && state.sel.id === txt.id) {
          activeBox = res.box;
        }
      }
    });

    if (!isExporting) {
      state.lastSelBox = activeBox;
      if (state.dragCanvas && state.dragCanvas.mode === 'move') {
        ctx.save();
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        if (Math.abs(state.dragCanvas.item.x - 0.5) < 0.005) {
          ctx.beginPath(); ctx.moveTo(cw / 2, 0); ctx.lineTo(cw / 2, ch); ctx.stroke();
        }
        if (Math.abs(state.dragCanvas.item.y - 0.5) < 0.005) {
          ctx.beginPath(); ctx.moveTo(0, ch / 2); ctx.lineTo(cw, ch / 2); ctx.stroke();
        }
        ctx.restore();
      }
      if (activeBox) drawCapCutSelectionBox(ctx, activeBox);
    }
  }

  window.ccRenderPreview = function () {
    const canvas = document.getElementById('editorCanvas');
    const vid = document.getElementById('editorPreviewVideo');
    if (!canvas || !vid) return;
    drawFrameComposited(canvas.getContext('2d'), vid, state.playhead, canvas.width, canvas.height, false);
  };

  // Direct Canvas Pointer Interactions
  const previewCanvas = document.getElementById('editorCanvas');
  previewCanvas.addEventListener('pointerdown', (e) => {
    const rect = previewCanvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * previewCanvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * previewCanvas.height;

    if (state.lastSelBox) {
      const b = state.lastSelBox;
      if (Math.hypot(cx - b.x, cy - b.y) < 28) {
        ccDeleteSelected();
        return;
      }
      if (Math.hypot(cx - (b.x + b.w), cy - (b.y + b.h)) < 28) {
        const layer = getActiveLayerAt(state.playhead);
        if (layer) {
          pushHistory();
          state.dragCanvas = { mode: 'resize', item: layer, startX: cx, startScale: layer.scale || 1 };
          return;
        }
      }
    }

    for (let i = state.stickers.length - 1; i >= 0; i--) {
      const s = state.stickers[i];
      if (state.playhead >= s.start && state.playhead <= s.end && Math.abs(cx - s.x * previewCanvas.width) < 130 && Math.abs(cy - s.y * previewCanvas.height) < 55) {
        ccSelectItem('sticker', s.id);
        pushHistory();
        state.dragCanvas = { mode: 'move', item: s, offX: cx - s.x * previewCanvas.width, offY: cy - s.y * previewCanvas.height };
        return;
      }
    }

    for (let i = state.texts.length - 1; i >= 0; i--) {
      const t = state.texts[i];
      if (state.playhead >= t.start && state.playhead <= t.end && Math.abs(cx - t.x * previewCanvas.width) < 230 && Math.abs(cy - t.y * previewCanvas.height) < 65) {
        ccSelectItem('text', t.id);
        pushHistory();
        state.dragCanvas = { mode: 'move', item: t, offX: cx - t.x * previewCanvas.width, offY: cy - t.y * previewCanvas.height };
        return;
      }
    }

    for (let i = state.overlays.length - 1; i >= 0; i--) {
      const o = state.overlays[i];
      if (state.playhead >= o.start && state.playhead <= o.end && Math.abs(cx - o.x * previewCanvas.width) < 160 && Math.abs(cy - o.y * previewCanvas.height) < 160) {
        ccSelectItem('overlay', o.id);
        pushHistory();
        state.dragCanvas = { mode: 'move', item: o, offX: cx - o.x * previewCanvas.width, offY: cy - o.y * previewCanvas.height };
        return;
      }
    }
  });

  previewCanvas.addEventListener('pointermove', (e) => {
    if (!state.dragCanvas) return;
    const rect = previewCanvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * previewCanvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * previewCanvas.height;

    if (state.dragCanvas.mode === 'move') {
      let nx = (cx - state.dragCanvas.offX) / previewCanvas.width;
      let ny = (cy - state.dragCanvas.offY) / previewCanvas.height;
      if (Math.abs(nx - 0.5) < 0.025) nx = 0.5;
      if (Math.abs(ny - 0.5) < 0.025) ny = 0.5;
      state.dragCanvas.item.x = Math.min(0.95, Math.max(0.05, nx));
      state.dragCanvas.item.y = Math.min(0.95, Math.max(0.05, ny));
    } else if (state.dragCanvas.mode === 'resize') {
      const dx = (cx - state.dragCanvas.startX) / 180;
      state.dragCanvas.item.scale = Math.min(2.6, Math.max(0.35, state.dragCanvas.startScale + dx));
    }
    ccRenderPreview();
  });

  window.addEventListener('pointerup', () => {
    state.dragCanvas = null;
  });

  function getActiveLayerAt(t) {
    if (state.sel.kind === 'text') return state.texts.find((x) => x.id === state.sel.id && t >= x.start && t <= x.end);
    if (state.sel.kind === 'sticker') return state.stickers.find((x) => x.id === state.sel.id && t >= x.start && t <= x.end);
    if (state.sel.kind === 'overlay') return state.overlays.find((x) => x.id === state.sel.id && t >= x.start && t <= x.end);
    return null;
  }

  window.addVideoClipToEditor = async function (url, title = 'Klip Video', existingThumb = '') {
    if (!url) return;
    document.getElementById('ccHubView').classList.add('hidden');
    document.getElementById('ccEditorWorkspace').classList.remove('hidden');

    showToast('Memuat filmstrip ke timeline...', true);
    pushHistory();
    const playableUrl = getPlayableVideoUrl(url);
    const { duration, frames } = await captureClipFilmstrip(url, 5);
    const filmstrip = frames.length ? frames : (existingThumb ? [existingThumb] : []);

    const newClip = {
      id: 'clip_' + Date.now() + Math.random(),
      name: title,
      mediaType: 'video',
      url: playableUrl,
      frames: filmstrip,
      thumb: filmstrip[0] || existingThumb || '',
      sourceDur: duration,
      trimStart: 0,
      trimEnd: Number(duration.toFixed(1)),
      speed: 1.0,
      speedCurve: 'normal',
      zoom: 100,
      mirror: false,
      filter: state.editMode === 'donghua' ? 'saturate(1.45) contrast(1.12)' : 'none',
      transition: 'none',
      cutout: 'none',
      cutoutTolerance: 48,
      cutoutBg: 'aura',
      keyframes: [],
    };
    state.clips.push(newClip);
    state.sel = { kind: 'clip', id: newClip.id };
    state.toolbarMode = 'clip';
    renderTimeline();
    await syncVideoToPlayhead(true);
    showToast(`Masuk timeline: ${title}`);
  };

  window.ccAddImageClipToEditor = async function (imgUrl, title = 'Gambar Adegan') {
    pushHistory();
    const img = new Image();
    img.src = imgUrl;
    await new Promise((r) => { img.onload = r; img.onerror = r; });

    const newClip = {
      id: 'clip_img_' + Date.now() + Math.random(),
      name: title,
      mediaType: 'image',
      url: imgUrl,
      imgObj: img,
      frames: [imgUrl, imgUrl, imgUrl],
      thumb: imgUrl,
      sourceDur: 5.0,
      trimStart: 0,
      trimEnd: 3.5,
      speed: 1.0,
      speedCurve: 'normal',
      zoom: 100,
      mirror: false,
      filter: state.editMode === 'donghua' ? 'saturate(1.45) contrast(1.12)' : 'none',
      transition: 'fade',
      cutout: 'none',
      cutoutTolerance: 48,
      cutoutBg: 'aura',
      keyframes: [{ time: 0, zoom: 100, posX: 0, posY: 0 }, { time: 3.2, zoom: 115, posX: 0, posY: 0 }],
    };
    state.clips.push(newClip);
    state.sel = { kind: 'clip', id: newClip.id };
    state.toolbarMode = 'clip';
    renderTimeline();
    await syncVideoToPlayhead(true);
    showToast(`Gambar "${title}" masuk timeline!`);
  };

  window.openItemInEditor = function (url, title, thumb = '') {
    switchTab('editor');
    window.addVideoClipToEditor(url, title, thumb);
  };

  window.sendCurrentStudioVideoToEditor = function () {
    const url = currentVideoUrl || rawVisualVideoUrl;
    if (!url) return;
    switchTab('editor');
    window.ccStartNewWorkspace('donghua', true);
    window.addVideoClipToEditor(url, 'Animasi AI');
  };

  window.useMusicInEditor = function (url, title) {
    switchTab('editor');
    document.getElementById('ccHubView').classList.add('hidden');
    document.getElementById('ccEditorWorkspace').classList.remove('hidden');
    pushHistory();
    const tot = Math.max(5, getTotalDuration());
    const aud = {
      id: 'aud_' + Date.now(),
      name: title,
      kind: 'bgm',
      url: getPlayableVideoUrl(url),
      start: 0,
      end: Number(tot.toFixed(1)),
      volume: 0.35,
    };
    state.audios.push(aud);
    state.sel = { kind: 'audio', id: aud.id };
    renderTimeline();
    showToast(`Musik "${title}" terpasang di track Audio!`);
  };

  window.ccHandleMediaUpload = function (input) {
    Array.from(input.files || []).forEach((f) => {
      const cleanName = f.name.replace(/\.[^/.]+$/, '');
      if (f.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => window.ccAddImageClipToEditor(e.target.result, cleanName);
        reader.readAsDataURL(f);
      } else {
        window.addVideoClipToEditor(URL.createObjectURL(f), cleanName);
      }
    });
    input.value = '';
  };

  window.ccHandleOverlayUpload = function (input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        pushHistory();
        const tot = Math.max(5, getTotalDuration());
        const ov = {
          id: 'ov_' + Date.now(),
          name: file.name.slice(0, 14),
          imgData: e.target.result,
          imgObj: img,
          start: Number(state.playhead.toFixed(1)),
          end: Number(Math.min(tot, state.playhead + 3).toFixed(1)),
          x: 0.5,
          y: 0.45,
          scale: 0.42,
        };
        state.overlays.push(ov);
        state.sel = { kind: 'overlay', id: ov.id };
        renderTimeline();
        ccRenderPreview();
        showToast('Overlay PIP ditambahkan!');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    input.value = '';
  };

  window.ccAddTextBlock = function () {
    pushHistory();
    const tot = Math.max(5, getTotalDuration());
    const val = document.getElementById('edOverlayText').value.trim() || 'Teks Dialog Baru';
    const txt = {
      id: 'txt_' + Date.now(),
      text: val,
      start: Number(state.playhead.toFixed(1)),
      end: Number(Math.min(tot, state.playhead + 2.5).toFixed(1)),
      x: 0.5,
      y: 0.85,
      scale: 1.0,
      color: document.getElementById('edTextColor').value || '#FFFFFF',
      styleMode: document.getElementById('edTextStyle').value || 'outline',
      animIn: document.getElementById('edTextAnimIn').value || 'pop',
      animOut: document.getElementById('edTextAnimOut').value || 'fade',
    };
    state.texts.push(txt);
    state.sel = { kind: 'text', id: txt.id };
    document.getElementById('edOverlayText').value = txt.text;
    renderTimeline();
    ccRenderPreview();
    showToast('Teks ditambahkan! Geser langsung di layar video.');
  };

  window.ccAutoSplitSubtitles = function () {
    const raw = document.getElementById('edOverlayText').value.trim()
      || document.getElementById('voiceScriptInput')?.value?.trim()
      || '';
    if (!raw) {
      showToast('Ketik atau tempel kalimat dialog di kotak teks dulu');
      return;
    }
    const parts = raw
      .split(/[.!?,;]+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;

    pushHistory();
    const tot = Math.max(parts.length * 1.6, getTotalDuration());
    const step = tot / parts.length;
    const styleMode = document.getElementById('edTextStyle').value || 'outline';
    const color = document.getElementById('edTextColor').value || '#FFFFFF';
    const animIn = document.getElementById('edTextAnimIn').value || 'typewriter';
    const animOut = document.getElementById('edTextAnimOut').value || 'fade';

    parts.forEach((sentence, idx) => {
      state.texts.push({
        id: 'txt_' + Date.now() + '_' + idx,
        text: sentence,
        start: Number((idx * step).toFixed(1)),
        end: Number(((idx + 1) * step).toFixed(1)),
        x: 0.5,
        y: 0.86,
        scale: 1.0,
        color,
        styleMode,
        animIn,
        animOut,
      });
    });

    renderTimeline();
    ccRenderPreview();
    showToast(`✨ ${parts.length} baris subtitel otomatis tersusun!`);
  };

  window.ccUpdateTextValue = function (val) {
    if (state.sel.kind !== 'text') return;
    const t = state.texts.find((x) => x.id === state.sel.id);
    if (t) {
      t.text = val;
      renderTimeline();
      ccRenderPreview();
    }
  };

  window.ccUpdateTextStyle = function () {
    if (state.sel.kind !== 'text') return;
    const t = state.texts.find((x) => x.id === state.sel.id);
    if (t) {
      t.styleMode = document.getElementById('edTextStyle').value;
      t.color = document.getElementById('edTextColor').value;
      t.animIn = document.getElementById('edTextAnimIn').value;
      t.animOut = document.getElementById('edTextAnimOut').value;
      ccRenderPreview();
    }
  };

  window.ccAddSticker = function (label) {
    pushHistory();
    const tot = Math.max(5, getTotalDuration());
    const st = {
      id: 'stk_' + Date.now(),
      text: label,
      start: Number(state.playhead.toFixed(1)),
      end: Number(Math.min(tot, state.playhead + 2.2).toFixed(1)),
      x: 0.76,
      y: 0.2,
      scale: 1.0,
    };
    state.stickers.push(st);
    state.sel = { kind: 'sticker', id: st.id };
    renderTimeline();
    ccRenderPreview();
    showToast('Stiker dipasang! Geser di layar.');
  };

  window.ccAddSelectedBgm = function () {
    const sel = document.getElementById('edBgmSelect');
    if (!sel.value) {
      showToast('Pilih lagu dari dropdown dulu');
      return;
    }
    const title = sel.selectedOptions[0]?.dataset?.title || 'Musik BGM';
    pushHistory();
    const tot = Math.max(5, getTotalDuration());
    const aud = {
      id: 'aud_' + Date.now(),
      name: title,
      kind: 'bgm',
      url: getPlayableVideoUrl(sel.value),
      start: Number(state.playhead.toFixed(1)),
      end: Number(tot.toFixed(1)),
      volume: 0.35,
    };
    state.audios.push(aud);
    state.sel = { kind: 'audio', id: aud.id };
    renderTimeline();
    showToast(`BGM "${title}" masuk timeline!`);
  };

  window.ccHandleUploadBgm = function (input) {
    const file = input.files && input.files[0];
    if (!file) return;
    pushHistory();
    const tot = Math.max(5, getTotalDuration());
    const aud = {
      id: 'aud_' + Date.now(),
      name: file.name.slice(0, 18),
      kind: 'bgm',
      url: URL.createObjectURL(file),
      start: Number(state.playhead.toFixed(1)),
      end: Number(tot.toFixed(1)),
      volume: 0.4,
    };
    state.audios.push(aud);
    state.sel = { kind: 'audio', id: aud.id };
    renderTimeline();
    showToast(`Audio "${aud.name}" masuk timeline!`);
    input.value = '';
  };

  window.ccToggleRecordVo = async function () {
    const btn = document.getElementById('btnEdRecordVo');
    if (state.recordingVo && state.voRecorder) {
      state.voRecorder.stop();
      state.recordingVo = false;
      btn.textContent = '🎙️ Rekam VO';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const recStart = state.playhead;
      state.voRecorder = new MediaRecorder(stream);
      state.voRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      state.voRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        pushHistory();
        const tot = Math.max(5, getTotalDuration());
        const vo = {
          id: 'vo_' + Date.now(),
          name: '🎙️ Voiceover',
          kind: 'vo',
          url: URL.createObjectURL(new Blob(chunks, { type: 'audio/webm' })),
          start: Number(recStart.toFixed(1)),
          end: Number(Math.min(tot, recStart + 3.5).toFixed(1)),
          volume: 1.0,
        };
        state.audios.push(vo);
        state.sel = { kind: 'audio', id: vo.id };
        renderTimeline();
        showToast('Voiceover masuk ke track Audio!');
      };
      state.voRecorder.start();
      state.recordingVo = true;
      btn.textContent = '⏹️ Stop VO';
      showToast('Merekam Voiceover...', true);
    } catch {
      showToast('Izin mikrofon ditolak.');
    }
  };

  window.ccSplitAtPlayhead = function () {
    if (state.sel.kind === 'text') {
      const idx = state.texts.findIndex((t) => t.id === state.sel.id);
      if (idx >= 0 && state.playhead > state.texts[idx].start + 0.25 && state.playhead < state.texts[idx].end - 0.25) {
        pushHistory();
        const splitT = Number(state.playhead.toFixed(1));
        const item = state.texts[idx];
        const p1 = { ...item, id: 'txt_' + Date.now() + 1, end: splitT };
        const p2 = { ...item, id: 'txt_' + Date.now() + 2, start: splitT };
        state.texts.splice(idx, 1, p1, p2);
        state.sel = { kind: 'text', id: p2.id };
        renderTimeline();
        showToast(`Teks dibagi di ${splitT}d`);
        return;
      }
    }

    const seg = getClipSegmentAtTime(state.playhead);
    if (!seg) {
      showToast('Tambahkan klip dulu');
      return;
    }
    stopEditorPlayback();
    const clip = seg.clip;
    const splitSrcT = Number((clip.trimStart + seg.localElapsed * clip.speed).toFixed(1));
    if (splitSrcT <= clip.trimStart + 0.25 || splitSrcT >= clip.trimEnd - 0.25) {
      showToast('Geser garis putih ke bagian tengah klip untuk membagi');
      return;
    }
    pushHistory();
    const mid = Math.max(1, Math.floor((clip.frames || []).length / 2));
    const p1 = { ...clip, id: 'clip_' + Date.now() + 1, name: `${clip.name} 1`, trimEnd: splitSrcT, frames: (clip.frames || []).slice(0, mid), keyframes: [] };
    const p2 = { ...clip, id: 'clip_' + Date.now() + 2, name: `${clip.name} 2`, trimStart: splitSrcT, frames: (clip.frames || []).slice(mid), keyframes: [] };
    state.clips.splice(seg.index, 1, p1, p2);
    state.sel = { kind: 'clip', id: p2.id };
    renderTimeline();
    showToast(`Klip dibagi 2 di detik ${state.playhead.toFixed(1)}d!`);
  };

  window.ccSetSpeed = function (spd) {
    const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    if (!clip) return;
    pushHistory();
    clip.speed = spd;
    clip.speedCurve = 'normal';
    document.getElementById('ccCurveActiveLabel').textContent = 'Normal';
    document.getElementById('ccSpeedCurveGraphBox').innerHTML = renderSpeedCurveSvg('normal');
    renderTimeline();
    showToast(`Kecepatan tetap: ${spd}x`);
  };

  window.ccSetSpeedCurve = function (curveKey) {
    const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    if (!clip) return;
    pushHistory();
    clip.speedCurve = curveKey;
    clip.speed = 1.0;
    const lbl = SPEED_CURVES[curveKey]?.label || 'Normal';
    document.getElementById('ccCurveActiveLabel').textContent = lbl;
    document.getElementById('ccSpeedCurveGraphBox').innerHTML = renderSpeedCurveSvg(curveKey);
    renderTimeline();
    showToast(`Kurva Kecepatan: ${lbl}`);
  };

  window.ccUpdateClipTrimZoom = function () {
    const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    if (!clip) return;
    const sVal = Math.max(0, Number(document.getElementById('edTrimStart').value) || 0);
    const eVal = Math.min(clip.sourceDur, Math.max(sVal + 0.3, Number(document.getElementById('edTrimEnd').value) || clip.sourceDur));
    clip.trimStart = Number(sVal.toFixed(1));
    clip.trimEnd = Number(eVal.toFixed(1));
    clip.zoom = Number(document.getElementById('edZoomRange').value) || 100;
    document.getElementById('edZoomLabel').textContent = clip.zoom;
    renderTimeline();
    syncVideoToPlayhead(true);
  };

  window.ccToggleKeyframe = function () {
    const seg = getClipSegmentAtTime(state.playhead);
    if (!seg) return;
    pushHistory();
    const clip = seg.clip;
    if (!clip.keyframes) clip.keyframes = [];
    const localT = Number(seg.localElapsed.toFixed(1));
    const idx = clip.keyframes.findIndex((k) => Math.abs(k.time - localT) < 0.25);
    if (idx >= 0) {
      clip.keyframes.splice(idx, 1);
      showToast(`Keyframe dihapus di ${localT}d`);
    } else {
      clip.keyframes.push({ time: localT, zoom: clip.zoom || 100, posX: 0, posY: 0 });
      clip.keyframes.sort((a, b) => a.time - b.time);
      showToast(`◇ Keyframe dipasang di ${localT}d`);
    }
    renderTimeline();
  };

  window.ccMirrorClip = function () {
    const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    if (!clip) return;
    pushHistory();
    clip.mirror = !clip.mirror;
    ccRenderPreview();
    showToast(clip.mirror ? 'Cermin aktif' : 'Cermin mati');
  };

  window.ccSetTransition = function (type, lbl) {
    const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    if (!clip) return;
    pushHistory();
    clip.transition = type;
    renderTimeline();
    showToast(`Transisi: ${lbl}`);
  };

  window.ccSetFilter = function (css, lbl) {
    const clip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
    if (!clip) return;
    pushHistory();
    clip.filter = css;
    ccRenderPreview();
    showToast(`Filter: ${lbl}`);
  };

  window.ccSetAspect = function (ratio, silent = false) {
    const canvas = document.getElementById('editorCanvas');
    if (ratio === '9:16') { canvas.width = 720; canvas.height = 1280; }
    else if (ratio === '1:1') { canvas.width = 960; canvas.height = 960; }
    else { canvas.width = 1280; canvas.height = 720; }
    ccRenderPreview();
    if (!silent) showToast(`Rasio: ${ratio}`);
  };

  window.ccSetCanvasBg = function (mode) {
    state.bgMode = mode;
    ccRenderPreview();
    showToast(mode === 'blur' ? 'Kanvas Blur CapCut' : 'Kanvas Hitam');
  };

  window.ccDuplicateSelected = function () {
    pushHistory();
    if (state.sel.kind === 'text') {
      const t = state.texts.find((x) => x.id === state.sel.id);
      if (t) {
        const copy = { ...t, id: 'txt_' + Date.now(), y: Math.min(0.92, t.y + 0.08) };
        state.texts.push(copy);
        state.sel = { kind: 'text', id: copy.id };
      }
    } else {
      const idx = state.clips.findIndex((c) => c.id === state.sel.id);
      if (idx >= 0) {
        const orig = state.clips[idx];
        const copy = { ...orig, id: 'clip_' + Date.now(), keyframes: [] };
        state.clips.splice(idx + 1, 0, copy);
        state.sel = { kind: 'clip', id: copy.id };
      }
    }
    renderTimeline();
    ccRenderPreview();
    showToast('Item disalin');
  };

  window.ccDeleteSelected = function () {
    pushHistory();
    if (state.sel.kind === 'text') state.texts = state.texts.filter((x) => x.id !== state.sel.id);
    else if (state.sel.kind === 'sticker') state.stickers = state.stickers.filter((x) => x.id !== state.sel.id);
    else if (state.sel.kind === 'overlay') state.overlays = state.overlays.filter((x) => x.id !== state.sel.id);
    else if (state.sel.kind === 'audio') state.audios = state.audios.filter((x) => x.id !== state.sel.id);
    else state.clips = state.clips.filter((x) => x.id !== state.sel.id);

    state.sel = state.clips[0] ? { kind: 'clip', id: state.clips[0].id } : { kind: 'clip', id: null };
    if (!state.clips.length) state.toolbarMode = 'root';
    renderTimeline();
    syncVideoToPlayhead(true);
    showToast('Dihapus');
  };

  window.ccTogglePlay = async function () {
    if (!state.clips.length) {
      showToast('Tambahkan minimal 1 klip video dulu');
      return;
    }
    if (state.playing) {
      stopEditorPlayback();
      return;
    }
    const tot = getTotalDuration();
    if (state.playhead >= tot - 0.05) state.playhead = 0;

    state.playing = true;
    document.getElementById('editorPlayIcon').setAttribute('data-lucide', 'pause');
    if (window.lucide) lucide.createIcons();

    const vid = document.getElementById('editorPreviewVideo');
    vid.volume = Number(document.getElementById('edOrigVolume').value) / 100;

    const bgmEl = document.getElementById('editorPreviewBgm');
    const activeAud = state.audios.find((a) => a.url && state.playhead >= a.start && state.playhead <= a.end);
    if (activeAud) {
      const hasSpeech = document.getElementById('edAutoDuckCheck')?.checked && state.audios.some((v) => v.kind === 'vo' && state.playhead >= v.start && state.playhead <= v.end);
      bgmEl.src = activeAud.url;
      bgmEl.volume = hasSpeech ? 0.14 : (activeAud.volume ?? 0.35);
      bgmEl.currentTime = Math.max(0, state.playhead - activeAud.start);
      bgmEl.play().catch(() => {});
    }

    const initSeg = getClipSegmentAtTime(state.playhead);
    await syncVideoToPlayhead(true);
    if (initSeg && initSeg.clip.mediaType !== 'image') {
      await vid.play().catch(() => {});
    }
    state.lastTs = performance.now();

    const loop = async (now) => {
      if (!state.playing) return;
      const dt = Math.min(0.1, (now - state.lastTs) / 1000);
      state.lastTs = now;
      state.playhead += dt;

      const maxDur = getTotalDuration();
      if (state.playhead >= maxDur) {
        state.playhead = 0;
        syncTimelineScroll();
        await syncVideoToPlayhead(true);
        stopEditorPlayback();
        return;
      }

      document.getElementById('editorCurTimeLabel').textContent = `00:${state.playhead.toFixed(1).padStart(4, '0')}`;
      syncTimelineScroll();

      const seg = getClipSegmentAtTime(state.playhead);
      if (seg) {
        if (seg.clip.mediaType === 'image') {
          if (!vid.paused) vid.pause();
          ccRenderPreview();
        } else if (vid.src !== seg.clip.url) {
          await syncVideoToPlayhead(true);
          await vid.play().catch(() => {});
        } else {
          // Terapkan Kurva Kecepatan secara real-time saat diputar
          const curveMult = getSpeedMultiplierAtProgress(seg.clip.speedCurve || 'normal', seg.localElapsed / Math.max(0.1, seg.segDur));
          vid.playbackRate = seg.clip.speed * curveMult;
          ccRenderPreview();
        }
      }
      state.rafId = requestAnimationFrame(loop);
    };
    state.rafId = requestAnimationFrame(loop);
  };

  window.stopEditorPlayback = function () {
    state.playing = false;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    const vid = document.getElementById('editorPreviewVideo');
    const bgm = document.getElementById('editorPreviewBgm');
    const assetPlayer = document.getElementById('editorAssetPreviewPlayer');
    if (vid) vid.pause();
    if (bgm) bgm.pause();
    if (assetPlayer) assetPlayer.pause();
    const icon = document.getElementById('editorPlayIcon');
    if (icon) icon.setAttribute('data-lucide', 'play');
    if (window.lucide) lucide.createIcons();
  };

  // =========================================================
  // EXPORT NATIVE KE MP4 (H.264) + AUTO GALLERY SAVE
  // =========================================================
  window.ccExportProject = async function () {
    if (!state.clips.length) {
      showToast('Tambahkan minimal 1 klip video dulu');
      return;
    }
    stopEditorPlayback();

    const btn = document.getElementById('btnExportEditedVideo');
    const label = document.getElementById('btnExportEditedText');
    btn.disabled = true;
    label.textContent = 'Exporting...';
    showToast(`Mengekspor file ${exportFormatInfo.ext.toUpperCase()}...`, true);

    try {
      const previewCvs = document.getElementById('editorCanvas');
      const exportCvs = document.createElement('canvas');
      exportCvs.width = previewCvs.width;
      exportCvs.height = previewCvs.height;
      const ctx = exportCvs.getContext('2d');

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const dest = audioCtx.createMediaStreamDestination();

      const exportVid = document.createElement('video');
      exportVid.crossOrigin = 'anonymous';
      exportVid.playsInline = true;
      exportVid.volume = Number(document.getElementById('edOrigVolume').value) / 100;
      audioCtx.createMediaElementSource(exportVid).connect(dest);

      const autoDuck = document.getElementById('edAutoDuckCheck')?.checked;
      const players = state.audios.filter((a) => a.url).map((a) => {
        const el = new Audio(a.url);
        el.crossOrigin = 'anonymous';
        el.loop = a.kind === 'bgm';
        const gain = audioCtx.createGain();
        gain.gain.value = a.volume ?? 0.35;
        audioCtx.createMediaElementSource(el).connect(gain);
        gain.connect(dest);
        return { meta: a, el, gain, started: false };
      });
      const sfxList = state.audios.filter((a) => a.kind === 'sfx').map((s) => ({ meta: s, done: false }));

      const stream = new MediaStream([
        ...exportCvs.captureStream(30).getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      const recorderOpts = exportFormatInfo.mime ? { mimeType: exportFormatInfo.mime } : {};
      const recorder = new MediaRecorder(stream, recorderOpts);
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

      const totalDur = getTotalDuration();
      recorder.start();

      let simT = 0;
      let lastTs = performance.now();
      let activeId = '';

      await new Promise((resolve) => {
        const step = async (now) => {
          const dt = Math.min(0.08, (now - lastTs) / 1000);
          lastTs = now;
          simT += dt;

          if (simT >= totalDur) {
            exportVid.pause();
            players.forEach((p) => p.el.pause());
            resolve();
            return;
          }

          label.textContent = `${Math.min(99, Math.round((simT / totalDur) * 100))}%`;
          const seg = getClipSegmentAtTime(simT);
          if (seg) {
            if (seg.clip.id !== activeId) {
              activeId = seg.clip.id;
              if (seg.clip.mediaType === 'image') {
                exportVid.pause();
              } else {
                exportVid.src = seg.clip.url;
                await new Promise((r) => { exportVid.onloadeddata = r; exportVid.onerror = r; });
                exportVid.currentTime = seg.clip.trimStart;
                await exportVid.play().catch(() => {});
              }
            }
            if (seg.clip.mediaType !== 'image') {
              const curveMult = getSpeedMultiplierAtProgress(seg.clip.speedCurve || 'normal', seg.localElapsed / Math.max(0.1, seg.segDur));
              exportVid.playbackRate = seg.clip.speed * curveMult;
            }
          }

          const voSpeaking = autoDuck && players.some((p) => p.meta.kind === 'vo' && simT >= p.meta.start && simT <= p.meta.end);
          players.forEach((p) => {
            if (!p.started && simT >= p.meta.start && simT <= p.meta.end) {
              p.started = true;
              p.el.play().catch(() => {});
            } else if (p.started && simT > p.meta.end) {
              p.el.pause();
            }
            if (p.meta.kind === 'bgm') {
              p.gain.gain.value = voSpeaking ? 0.12 : (p.meta.volume ?? 0.35);
            }
          });

          sfxList.forEach((s) => {
            if (!s.done && simT >= s.meta.start) {
              s.done = true;
              window.playAnimeSfx(s.meta.sfxType, audioCtx, dest, 1.6);
            }
          });

          drawFrameComposited(ctx, exportVid, simT, exportCvs.width, exportCvs.height, true);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      recorder.stop();
      await new Promise((r) => { recorder.onstop = r; });

      const outBlob = new Blob(chunks, { type: exportFormatInfo.isMp4 ? 'video/mp4' : 'video/webm' });
      const outUrl = URL.createObjectURL(outBlob);
      const thumb = state.clips[0]?.thumb || '';
      const title = state.texts[0]?.text ? state.texts[0].text.slice(0, 32) : `CapCut (${state.editMode === 'donghua' ? 'Donghua' : 'Bebas'})`;
      saveToGallery('video', title, outUrl, thumb);

      const a = document.createElement('a');
      a.href = outUrl;
      a.download = `Galaxora_CapCut_${Date.now()}.${exportFormatInfo.ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      showToast(`Export ${exportFormatInfo.ext.toUpperCase()} Selesai! Tersimpan ke Projects & Perangkat.`);
    } catch (err) {
      showToast(err.message);
    } finally {
      btn.disabled = false;
      label.textContent = `Export ${exportFormatInfo.ext.toUpperCase()}`;
    }
  };

  window.renderEditorTimelineUI = renderTimeline;
  window.syncPreviewVideoToPlayhead = syncVideoToPlayhead;
  renderContextualToolbar();
  renderHubContent();
})();