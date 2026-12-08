// capcut-editor.js — Mesin Editor Video Multi-Track Identik CapCut + AI Auto-Subtitle
(function () {
  const hostSection = document.getElementById('tab-editor');
  if (!hostSection) return;

  hostSection.className = 'hidden fade-in h-screen md:h-[750px] flex flex-col bg-[#0A0B0E] text-white select-none';
  hostSection.innerHTML = `
    <!-- 1. TOP BAR CAPCUT -->
    <div class="h-12 px-3.5 bg-[#0A0B0E] border-b border-white/[0.07] flex items-center justify-between shrink-0">
      <div class="flex items-center gap-2">
        <button type="button" onclick="switchTab('home')" class="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-200" title="Tutup Editor">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
        <span class="text-xs font-extrabold tracking-tight text-slate-300 hidden sm:inline">Galaxora Cut</span>
      </div>

      <div class="flex items-center gap-1.5">
        <select id="edResolutionSelect" class="bg-white/[0.08] text-white text-[11px] font-bold px-2.5 py-1 rounded-md focus:outline-none cursor-pointer">
          <option value="1080p" class="text-slate-900">1080p • 60fps</option>
          <option value="720p" class="text-slate-900">720p • 30fps</option>
        </select>
        <button type="button" onclick="ccUndo()" class="p-1.5 rounded bg-white/[0.07] text-slate-300 hover:text-white" title="Undo">
          <i data-lucide="undo-2" class="w-3.5 h-3.5"></i>
        </button>
        <button type="button" onclick="ccRedo()" class="p-1.5 rounded bg-white/[0.07] text-slate-300 hover:text-white" title="Redo">
          <i data-lucide="redo-2" class="w-3.5 h-3.5"></i>
        </button>
      </div>

      <button id="btnExportEditedVideo" onclick="ccExportProject()" class="spring-btn px-4 py-1.5 rounded-md bg-[#00E5FF] hover:bg-[#38BDF8] text-[#050811] text-xs font-extrabold tracking-wide shadow-md shadow-cyan-500/20">
        <span id="btnExportEditedText">Export</span>
      </button>
    </div>

    <!-- 2. PREVIEW VIEWPORT (DIRECT DRAG, SNAP & BOUNDING BOX) -->
    <div class="flex-1 min-h-0 bg-[#050608] relative flex items-center justify-center p-2.5 overflow-hidden">
      <div class="relative w-full h-full max-w-[820px] flex items-center justify-center">
        <canvas id="editorCanvas" width="1280" height="720" class="max-w-full max-h-full rounded-md shadow-2xl border border-white/[0.06] bg-black touch-none cursor-move"></canvas>
        <video id="editorPreviewVideo" class="hidden" playsinline crossorigin="anonymous"></video>
        <audio id="editorPreviewBgm" class="hidden" loop crossorigin="anonymous"></audio>

        <div id="editorEmptyOverlay" class="absolute inset-0 flex flex-col items-center justify-center text-center p-5 bg-[#0A0B0E]/95 rounded-xl">
          <button type="button" onclick="openPickerModal()" class="w-12 h-12 rounded-2xl bg-[#00E5FF] text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/25 mb-2.5 hover:scale-105 transition">
            <i data-lucide="plus" class="w-6 h-6 stroke-[2.8]"></i>
          </button>
          <p class="text-sm font-extrabold text-white">Proyek Baru</p>
          <p class="text-[11px] text-slate-400 mt-1 max-w-xs">Ambil video dari galeri Galaxora AI atau unggah video dari perangkat untuk mengedit ala CapCut.</p>
          <div class="flex items-center gap-2 mt-3">
            <button type="button" onclick="openPickerModal()" class="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-cyan-300">
              Pilih Galeri
            </button>
            <button type="button" onclick="document.getElementById('editorUploadVideoInput').click()" class="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white">
              Unggah Lokal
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

    <!-- 4. MAGNETIC MULTI-TRACK TIMELINE (FIXED CENTER WHITE PLAYHEAD) -->
    <div class="h-[205px] md:h-[220px] bg-[#111319] relative flex flex-col overflow-hidden shrink-0">
      <!-- Garis Putih Tetap di Tengah -->
      <div class="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
        <div class="w-3 h-2.5 bg-white rounded-b-sm shadow"></div>
        <div class="w-[2px] flex-1 bg-white shadow-[0_0_8px_rgba(255,255,255,0.95)]"></div>
      </div>

      <!-- Time Ruler Bar -->
      <div class="h-5 bg-[#0D0F14] border-b border-white/[0.06] flex items-center justify-between px-3 text-[9px] font-bold text-slate-500 shrink-0">
        <span>Geser timeline kiri/kanan di bawah garis putih</span>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="ccZoomTimeline(-14)" class="px-1.5 rounded bg-white/10 text-white">-</button>
          <span id="tlZoomLabel">100%</span>
          <button type="button" onclick="ccZoomTimeline(14)" class="px-1.5 rounded bg-white/10 text-white">+</button>
        </div>
      </div>

      <!-- Scrollable Tracks -->
      <div id="timelineScrollBox" onscroll="ccOnTimelineScroll()" class="flex-1 overflow-x-auto overflow-y-auto no-scrollbar py-2 space-y-1.5 relative">
        <div id="timelineInnerStage" class="relative min-w-full" style="padding-left: 50%; padding-right: 50%;">
          <div id="timelineRulerTicks" class="h-4 flex items-end border-b border-white/10 mb-1.5 text-[9px] text-slate-400 font-mono"></div>

          <!-- Track 1: Filmstrip Video -->
          <div class="flex items-center h-[54px] mb-1.5">
            <div id="editorVideoTrackRow" class="flex items-center"></div>
            <button type="button" onclick="openPickerModal()" class="ml-2 w-9 h-11 rounded-lg bg-white text-black flex items-center justify-center shrink-0 shadow hover:scale-105 transition" title="Tambah Klip">
              <i data-lucide="plus" class="w-5 h-5 stroke-[2.8]"></i>
            </button>
            <input type="file" id="editorUploadVideoInput" accept="video/*" multiple class="hidden" onchange="ccHandleVideoUpload(this)" />
          </div>

          <!-- Track 2: Overlay PIP -->
          <div id="editorOverlayTrackRow" class="relative h-6 mb-1 bg-indigo-950/35 rounded"></div>
          <input type="file" id="editorUploadOverlayInput" accept="image/*" class="hidden" onchange="ccHandleOverlayUpload(this)" />

          <!-- Track 3: Multi-Text & Sticker -->
          <div id="editorTextTrackRow" class="relative h-6 mb-1 bg-amber-950/35 rounded"></div>

          <!-- Track 4: Audio, BGM, SFX & Voiceover -->
          <div id="editorAudioTrackRow" class="relative h-6 bg-teal-950/35 rounded"></div>
        </div>
      </div>
    </div>

    <!-- 5. CONTEXTUAL PARAMETER PANEL (MUNCUL SAAT ALAT DETAIL DIBUKA) -->
    <div id="capcutSubDrawer" class="hidden bg-[#151821] border-t border-white/10 px-3.5 py-2.5 space-y-2 shrink-0 max-h-[195px] overflow-y-auto">
      <div class="flex items-center justify-between">
        <span id="capcutDrawerTitle" class="text-xs font-extrabold text-cyan-400">Pengaturan</span>
        <button type="button" onclick="ccCloseDrawer()" class="p-1 rounded bg-white/10 text-slate-300 hover:text-white">
          <i data-lucide="chevron-down" class="w-4 h-4"></i>
        </button>
      </div>

      <!-- Detail Kecepatan & Kurva -->
      <div id="cc-panel-speed" class="hidden space-y-2">
        <div class="grid grid-cols-5 gap-1.5 text-center">
          <button type="button" onclick="ccSetSpeed(0.5)" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold">0.5x Slow</button>
          <button type="button" onclick="ccSetSpeed(0.75)" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold">0.75x</button>
          <button type="button" onclick="ccSetSpeed(1.0)" class="py-1.5 rounded-lg bg-cyan-400/25 text-cyan-300 text-[11px] font-bold">1.0x Normal</button>
          <button type="button" onclick="ccSetSpeed(1.5)" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold">1.5x Cepat</button>
          <button type="button" onclick="ccSetSpeed(2.0)" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold">2.0x Aksi</button>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="text-[9px] text-slate-400 block">Trim Awal (d)</label>
            <input id="edTrimStart" type="number" min="0" step="0.1" value="0" onchange="ccUpdateClipTrimZoom()" class="w-full rounded bg-white/10 px-2 py-1 text-xs font-bold text-white focus:outline-none" />
          </div>
          <div>
            <label class="text-[9px] text-slate-400 block">Trim Akhir (d)</label>
            <input id="edTrimEnd" type="number" min="0.5" step="0.1" value="5" onchange="ccUpdateClipTrimZoom()" class="w-full rounded bg-white/10 px-2 py-1 text-xs font-bold text-white focus:outline-none" />
          </div>
          <div>
            <label class="text-[9px] text-slate-400 block">Zoom (<span id="edZoomLabel">100</span>%)</label>
            <input id="edZoomRange" type="range" min="100" max="170" value="100" oninput="ccUpdateClipTrimZoom()" class="w-full accent-cyan-400" />
          </div>
        </div>
      </div>

      <!-- Detail Audio & Auto-Ducking -->
      <div id="cc-panel-audio" class="hidden space-y-2">
        <div class="grid grid-cols-3 gap-1.5">
          <button type="button" onclick="ccAddSelectedBgm()" class="py-1.5 px-2 rounded-lg bg-teal-400 text-slate-950 text-[10.5px] font-extrabold truncate">+ Tambah BGM</button>
          <button type="button" onclick="document.getElementById('edUploadBgmInput').click()" class="py-1.5 px-2 rounded-lg bg-white/10 text-teal-300 text-[10.5px] font-bold truncate">+ File MP3</button>
          <button type="button" id="btnEdRecordVo" onclick="ccToggleRecordVo()" class="py-1.5 px-2 rounded-lg bg-rose-500/25 text-rose-300 text-[10.5px] font-bold truncate">🎙️ Rekam VO</button>
          <input type="file" id="edUploadBgmInput" accept="audio/*" class="hidden" onchange="ccHandleUploadBgm(this)" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <select id="edBgmSelect" class="rounded-lg bg-white/10 px-2 py-1.5 text-[10.5px] font-bold text-white focus:outline-none">
            <option value="" class="text-slate-900">Pilih Musik Galeri...</option>
          </select>
          <div class="flex gap-1">
            <select id="edSfxSelect" class="flex-1 rounded-lg bg-white/10 px-2 py-1.5 text-[10.5px] font-bold text-white focus:outline-none">
              <option value="boom" class="text-slate-900">SFX: Dramatic Boom</option>
              <option value="punch" class="text-slate-900">SFX: Pukulan Aksi</option>
              <option value="wind" class="text-slate-900">SFX: Angin Senja</option>
              <option value="sparkle" class="text-slate-900">SFX: Sparkle Komedi</option>
            </select>
            <button type="button" onclick="ccAddSfxBlock()" class="px-2.5 rounded-lg bg-amber-400 text-slate-950 text-[10.5px] font-extrabold">+ SFX</button>
          </div>
        </div>
        <div class="flex items-center justify-between gap-3 text-[10.5px]">
          <div class="flex items-center gap-2 flex-1">
            <span class="text-slate-400 shrink-0">Vol Klip (<span id="edOrigVolLabel">100</span>%)</span>
            <input id="edOrigVolume" type="range" min="0" max="100" value="100" oninput="document.getElementById('edOrigVolLabel').textContent = this.value" class="flex-1 accent-teal-400" />
          </div>
          <label class="flex items-center gap-1.5 font-bold text-cyan-300 cursor-pointer shrink-0">
            <input id="edAutoDuckCheck" type="checkbox" checked class="accent-cyan-400" />
            <span>Auto-Ducking BGM</span>
          </label>
        </div>
      </div>

      <!-- Detail Teks & AI Auto-Subtitle -->
      <div id="cc-panel-text" class="hidden space-y-2">
        <div class="flex gap-1.5">
          <input id="edOverlayText" type="text" oninput="ccUpdateTextValue(this.value)" class="flex-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-white focus:outline-none" placeholder="Ketik dialog subtitel (atau tempel paragraf untuk Auto-Subtitel)..." />
          <button type="button" onclick="ccAddTextBlock()" class="px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-[10.5px] font-extrabold shrink-0">+ Teks</button>
          <button type="button" onclick="ccAutoSplitSubtitles()" class="px-2.5 py-1.5 rounded-lg bg-cyan-400 text-slate-950 text-[10.5px] font-extrabold shrink-0" title="Pecah otomatis jadi beberapa subtitel berurutan">✨ Auto-Sub</button>
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          <select id="edTextStyle" onchange="ccUpdateTextStyle()" class="rounded-lg bg-white/10 px-2 py-1.5 text-[10.5px] font-bold text-white focus:outline-none">
            <option value="outline" class="text-slate-900">Gaya: Anime Outline</option>
            <option value="box" class="text-slate-900">Gaya: Box Hitam</option>
            <option value="yellow_box" class="text-slate-900">Gaya: Label Kuning</option>
            <option value="neon" class="text-slate-900">Gaya: Neon Glow</option>
          </select>
          <select id="edTextColor" onchange="ccUpdateTextStyle()" class="rounded-lg bg-white/10 px-2 py-1.5 text-[10.5px] font-bold text-white focus:outline-none">
            <option value="#FFFFFF" class="text-slate-900">Warna: Putih</option>
            <option value="#FACC15" class="text-slate-900">Warna: Kuning</option>
            <option value="#00E5FF" class="text-slate-900">Warna: Cyan</option>
            <option value="#FB7185" class="text-slate-900">Warna: Merah</option>
          </select>
          <button type="button" onclick="ccDeleteSelected()" class="rounded-lg bg-rose-500/20 text-rose-300 text-[10.5px] font-bold">Hapus Teks</button>
        </div>
      </div>

      <!-- Detail Overlay PIP & Stiker -->
      <div id="cc-panel-overlay" class="hidden space-y-2">
        <div class="flex items-center justify-between">
          <button type="button" onclick="document.getElementById('editorUploadOverlayInput').click()" class="px-3 py-1.5 rounded-lg bg-indigo-500 text-white text-[10.5px] font-extrabold">+ Tambah Gambar Overlay (PIP)</button>
          <span class="text-[10px] text-slate-400">Geser & cubit sudut di layar</span>
        </div>
        <div class="grid grid-cols-5 gap-1.5 text-center">
          <button type="button" onclick="ccAddSticker('💥 BOOM!')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold">💥 BOOM</button>
          <button type="button" onclick="ccAddSticker('⚡ SLASH!')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold">⚡ SLASH</button>
          <button type="button" onclick="ccAddSticker('💢 MARAH')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold">💢 MARAH</button>
          <button type="button" onclick="ccAddSticker('✨ SPARKLE')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold">✨ KILAU</button>
          <button type="button" onclick="ccAddSticker('● REC')" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-extrabold text-rose-400">● REC</button>
        </div>
      </div>

      <!-- Detail Transisi -->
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

      <!-- Detail Filter & Adjust -->
      <div id="cc-panel-filter" class="hidden space-y-2">
        <div class="grid grid-cols-6 gap-1 text-center">
          <button type="button" onclick="ccSetFilter('none', 'Asli')" class="p-1.5 rounded-lg bg-white/10 text-[10px] font-bold">Asli</button>
          <button type="button" onclick="ccSetFilter('saturate(1.48) contrast(1.14)', 'Anime')" class="p-1.5 rounded-lg bg-white/10 text-[10px] font-bold text-cyan-300">Anime</button>
          <button type="button" onclick="ccSetFilter('sepia(0.35) saturate(1.42) brightness(1.05)', 'Senja')" class="p-1.5 rounded-lg bg-white/10 text-[10px] font-bold text-amber-300">Senja</button>
          <button type="button" onclick="ccSetFilter('brightness(0.8) contrast(1.3) hue-rotate(195deg)', 'Malam')" class="p-1.5 rounded-lg bg-white/10 text-[10px] font-bold text-sky-300">Malam</button>
          <button type="button" onclick="ccSetFilter('grayscale(1) contrast(1.22)', 'B&W')" class="p-1.5 rounded-lg bg-white/10 text-[10px] font-bold">B&W</button>
          <button type="button" onclick="ccSetFilter('contrast(1.38) saturate(1.25)', 'Tajam')" class="p-1.5 rounded-lg bg-white/10 text-[10px] font-bold text-rose-400">Tajam</button>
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

      <!-- Detail Rasio & Kanvas -->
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
  `;

  // =========================================================
  // ENGINE TIMELINE NON-DESTRUKTIF & TOOLBAR KONTEKSTUAL
  // =========================================================
  const state = {
    clips: [],
    texts: [],
    stickers: [],
    overlays: [],
    audios: [],
    sel: { kind: 'clip', id: null },
    toolbarMode: 'root', // 'root' | 'clip'
    playhead: 0,
    pxPerSec: 70,
    bgMode: 'blur',
    playing: false,
    rafId: null,
    lastTs: 0,
    programmaticScroll: false,
    undo: [],
    redo: [],
    dragCanvas: null,
    dragTimeline: null,
    lastSelBox: null,
    voRecorder: null,
    recordingVo: false,
  };

  function renderContextualToolbar() {
    const bar = document.getElementById('capcutBottomToolbar');
    if (!bar) return;

    if (state.toolbarMode === 'clip') {
      const activeClip = state.clips.find((c) => c.id === state.sel.id) || state.clips[0];
      const spd = activeClip ? `${activeClip.speed}x` : '1.0x';
      bar.innerHTML = `
        <button type="button" onclick="ccSetToolbarMode('root')" class="w-8 h-10 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0" title="Kembali">
          <i data-lucide="chevron-left" class="w-4 h-4"></i>
        </button>
        <button type="button" onclick="ccSplitAtPlayhead()" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-cyan-300 shrink-0">
          <i data-lucide="scissors" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Bagi</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('speed', 'Kecepatan & Trim Klip')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-300 shrink-0">
          <i data-lucide="gauge" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Kecepatan (${spd})</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('audio', 'Volume & Audio')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-300 shrink-0">
          <i data-lucide="volume-2" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Volume</span>
        </button>
        <button type="button" onclick="ccToggleKeyframe()" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-amber-300 shrink-0">
          <i data-lucide="diamond" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Keyframe</span>
        </button>
        <button type="button" onclick="ccMirrorClip()" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-300 shrink-0">
          <i data-lucide="flip-horizontal" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Cermin</span>
        </button>
        <button type="button" onclick="ccDuplicateSelected()" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-300 shrink-0">
          <i data-lucide="copy" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Salin</span>
        </button>
        <button type="button" onclick="ccDeleteSelected()" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-rose-400 shrink-0">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-bold">Hapus</span>
        </button>
      `;
    } else {
      bar.innerHTML = `
        <button type="button" onclick="ccSetToolbarMode('clip')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="scissors" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Edit</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('audio', 'Audio, BGM, SFX & Voiceover')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="music" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Audio</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('text', 'Teks & AI Auto-Subtitle')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="type" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Teks</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('overlay', 'Overlay PIP & Stiker')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="layers" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Overlay</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('trans', 'Transisi Antar Klip')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="zap" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Transisi</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('filter', 'Filter & Sesuaikan Warna')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-400 shrink-0">
          <i data-lucide="sliders" class="w-4 h-4"></i>
          <span class="text-[9.5px] font-semibold">Filter</span>
        </button>
        <button type="button" onclick="ccOpenDrawer('ratio', 'Rasio & Kanvas')" class="flex flex-col items-center justify-center gap-0.5 px-2.5 text-slate-200 hover:text-cyan-400 shrink-0">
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
    document.getElementById('capcutDrawerTitle').textContent = titleText || 'Pengaturan';
    ['speed', 'audio', 'text', 'overlay', 'trans', 'filter', 'ratio'].forEach((k) => {
      document.getElementById(`cc-panel-${k}`).classList.add('hidden');
    });
    document.getElementById(`cc-panel-${panelKey}`).classList.remove('hidden');
    document.getElementById('capcutSubDrawer').classList.remove('hidden');
  };

  window.ccCloseDrawer = function () {
    document.getElementById('capcutSubDrawer').classList.add('hidden');
  };

  function pushHistory() {
    const snap = JSON.stringify({
      clips: state.clips,
      texts: state.texts,
      stickers: state.stickers,
      overlays: state.overlays.map((o) => ({ ...o, imgObj: undefined })),
      audios: state.audios,
    });
    state.undo.push(snap);
    if (state.undo.length > 25) state.undo.shift();
    state.redo = [];
  }

  function applySnapshot(snapStr) {
    const data = JSON.parse(snapStr);
    state.clips = data.clips || [];
    state.texts = data.texts || [];
    state.stickers = data.stickers || [];
    state.audios = data.audios || [];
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
      clips: state.clips,
      texts: state.texts,
      stickers: state.stickers,
      overlays: state.overlays.map((o) => ({ ...o, imgObj: undefined })),
      audios: state.audios,
    }));
    applySnapshot(state.undo.pop());
    showToast('Undo');
  };

  window.ccRedo = function () {
    if (!state.redo.length) return;
    state.undo.push(JSON.stringify({
      clips: state.clips,
      texts: state.texts,
      stickers: state.stickers,
      overlays: state.overlays.map((o) => ({ ...o, imgObj: undefined })),
      audios: state.audios,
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

  function renderTimeline() {
    const totalDur = getTotalDuration();
    document.getElementById('editorTotTimeLabel').textContent = `00:${totalDur.toFixed(1).padStart(4, '0')}`;
    document.getElementById('editorCurTimeLabel').textContent = `00:${state.playhead.toFixed(1).padStart(4, '0')}`;

    const emptyEl = document.getElementById('editorEmptyOverlay');
    if (emptyEl) emptyEl.classList.toggle('hidden', state.clips.length > 0);

    const stageW = Math.max(300, Math.ceil(totalDur + 2) * state.pxPerSec);
    const innerStage = document.getElementById('timelineInnerStage');
    if (innerStage) innerStage.style.width = `${stageW}px`;

    // Ruler
    const secCount = Math.max(5, Math.ceil(totalDur + 1));
    let rulerHtml = '';
    for (let s = 0; s <= secCount; s++) {
      rulerHtml += `<div style="width:${state.pxPerSec}px" class="shrink-0 border-l border-white/15 pl-1">00:${s.toString().padStart(2, '0')}</div>`;
    }
    document.getElementById('timelineRulerTicks').innerHTML = rulerHtml;

    // Video Filmstrip Row
    const videoRow = document.getElementById('editorVideoTrackRow');
    videoRow.innerHTML = state.clips.map((clip, idx) => {
      const dur = Math.max(0.3, (clip.trimEnd - clip.trimStart) / clip.speed);
      const wPx = Math.max(44, Math.round(dur * state.pxPerSec));
      const isSel = state.sel.kind === 'clip' && state.sel.id === clip.id;

      const framesHtml = clip.frames && clip.frames.length
        ? clip.frames.map((src) => `<img src="${src}" class="h-11 flex-1 min-w-[26px] object-cover" alt="f" />`).join('')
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
        <div onclick="ccSelectItem('clip','${clip.id}')" style="width:${wPx}px" class="relative h-11 rounded-md overflow-hidden flex items-center cursor-pointer shrink-0 ${isSel ? 'ring-2 ring-white z-10' : 'opacity-85'}">
          ${isSel ? `<div onpointerdown="ccStartTrimDrag(event,'clip','${clip.id}','left')" class="w-3 h-full bg-white text-black flex items-center justify-center text-[8px] font-black cursor-ew-resize shrink-0">◀</div>` : ''}
          <div class="relative flex-1 h-full flex overflow-hidden bg-black">
            ${framesHtml}
            ${kfHtml}
            <span class="absolute bottom-0.5 left-1 px-1 rounded bg-black/75 text-[8px] font-extrabold text-white">${dur.toFixed(1)}d</span>
          </div>
          ${isSel ? `<div onpointerdown="ccStartTrimDrag(event,'clip','${clip.id}','right')" class="w-3 h-full bg-white text-black flex items-center justify-center text-[8px] font-black cursor-ew-resize shrink-0">▶</div>` : ''}
        </div>
      `;
    }).join('');

    // Overlay Row
    const ovRow = document.getElementById('editorOverlayTrackRow');
    ovRow.style.width = `${stageW}px`;
    ovRow.innerHTML = state.overlays.map((ov) => {
      const leftPx = Math.round(ov.start * state.pxPerSec);
      const wPx = Math.max(36, Math.round((ov.end - ov.start) * state.pxPerSec));
      const isSel = state.sel.kind === 'overlay' && state.sel.id === ov.id;
      return `
        <div onclick="ccSelectItem('overlay','${ov.id}')" style="left:${leftPx}px; width:${wPx}px" class="absolute top-0.5 bottom-0.5 rounded bg-indigo-500/90 text-white px-1 flex items-center justify-between text-[9.5px] font-bold cursor-pointer truncate ${isSel ? 'ring-2 ring-white z-10' : ''}">
          <span onpointerdown="ccStartTrimDrag(event,'overlay','${ov.id}','left')" class="w-2 h-full bg-white/50 rounded-l cursor-ew-resize shrink-0"></span>
          <span class="truncate px-1">🖼️ ${ov.name}</span>
          <span onpointerdown="ccStartTrimDrag(event,'overlay','${ov.id}','right')" class="w-2 h-full bg-white/50 rounded-r cursor-ew-resize shrink-0"></span>
        </div>
      `;
    }).join('');

    // Text & Sticker Row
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

    // Audio Row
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
        ccOpenDrawer('text', 'Edit Teks & Subtitel');
      }
    } else if (kind === 'sticker' || kind === 'overlay') {
      ccOpenDrawer('overlay', 'Overlay PIP & Stiker');
    } else if (kind === 'audio') {
      ccOpenDrawer('audio', 'Audio, BGM, SFX & Voiceover');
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
    state.pxPerSec = Math.min(140, Math.max(36, state.pxPerSec + delta));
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
    const vid = document.getElementById('editorPreviewVideo');
    if (vid.src !== seg.clip.url) {
      vid.src = seg.clip.url;
      await new Promise((r) => { vid.onloadeddata = r; vid.onerror = r; });
    }
    vid.playbackRate = seg.clip.speed;
    const targetT = Math.min(seg.clip.trimEnd, seg.clip.trimStart + seg.localElapsed * seg.clip.speed);
    if (forceSeek || Math.abs(vid.currentTime - targetT) > 0.25) {
      vid.currentTime = targetT;
      await new Promise((r) => { vid.onseeked = r; setTimeout(r, 90); });
    }
    ccRenderPreview();
  }

  function getInterpolatedKf(clip, localElapsed) {
    if (!clip.keyframes || !clip.keyframes.length) {
      return { zoom: clip.zoom || 100, posX: 0, posY: 0 };
    }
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

  function drawFrameComposited(ctx, vid, t, cw, ch, isExporting) {
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, cw, ch);

    const seg = getClipSegmentAtTime(t);
    if (seg && vid.readyState >= 2) {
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
      const vw = vid.videoWidth || cw;
      const vh = vid.videoHeight || ch;

      if (state.bgMode === 'blur') {
        ctx.save();
        ctx.filter = `${filterStr} blur(26px) brightness(0.55)`.trim();
        const cover = Math.max(cw / vw, ch / vh) * 1.1;
        ctx.drawImage(vid, (cw - vw * cover) / 2, (ch - vh * cover) / 2, vw * cover, vh * cover);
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
      ctx.drawImage(vid, -(vw * fit) / 2, -(vh * fit) / 2, vw * fit, vh * fit);
      ctx.restore();

      if (flash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${flash})`;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }
    }

    let activeBox = null;

    // Overlays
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

    // Stickers
    state.stickers.forEach((st) => {
      if (t >= st.start && t <= st.end) {
        const res = drawStickerLayerOnCanvas(ctx, st, cw, ch);
        if (!isExporting && state.sel.kind === 'sticker' && state.sel.id === st.id) {
          activeBox = res.box;
        }
      }
    });

    // Texts
    state.texts.forEach((txt) => {
      if (t >= txt.start && t <= txt.end) {
        const res = drawTextLayerOnCanvas(ctx, txt, cw, ch);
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

  // =========================================================
  // AKSI EDIT & FITUR UNGGULAN (AI AUTO-SUBTITLE, SPLIT, DLL)
  // =========================================================
  window.addVideoClipToEditor = async function (url, title = 'Klip Video', existingThumb = '') {
    if (!url) return;
    showToast('Memuat filmstrip ke timeline...', true);
    pushHistory();
    const playableUrl = getPlayableVideoUrl(url);
    const { duration, frames } = await captureClipFilmstrip(url, 5);
    const filmstrip = frames.length ? frames : (existingThumb ? [existingThumb] : []);

    const newClip = {
      id: 'clip_' + Date.now() + Math.random(),
      name: title,
      url: playableUrl,
      frames: filmstrip,
      thumb: filmstrip[0] || existingThumb || '',
      sourceDur: duration,
      trimStart: 0,
      trimEnd: Number(duration.toFixed(1)),
      speed: 1.0,
      zoom: 100,
      mirror: false,
      filter: 'none',
      transition: 'none',
      keyframes: [],
    };
    state.clips.push(newClip);
    state.sel = { kind: 'clip', id: newClip.id };
    state.toolbarMode = 'clip';
    renderTimeline();
    await syncVideoToPlayhead(true);
    showToast(`Masuk timeline: ${title}`);
  };

  window.openItemInEditor = function (url, title, thumb = '') {
    switchTab('editor');
    window.addVideoClipToEditor(url, title, thumb);
  };

  window.sendCurrentStudioVideoToEditor = function () {
    const url = currentVideoUrl || rawVisualVideoUrl;
    if (!url) return;
    switchTab('editor');
    window.addVideoClipToEditor(url, 'Animasi AI');
  };

  window.useMusicInEditor = function (url, title) {
    switchTab('editor');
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

  window.ccHandleVideoUpload = function (input) {
    Array.from(input.files || []).forEach((f) => {
      window.addVideoClipToEditor(URL.createObjectURL(f), f.name.replace(/\.[^/.]+$/, ''));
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
    };
    state.texts.push(txt);
    state.sel = { kind: 'text', id: txt.id };
    document.getElementById('edOverlayText').value = txt.text;
    renderTimeline();
    ccRenderPreview();
    showToast('Teks ditambahkan! Geser langsung di layar video.');
  };

  // FITUR LEBIH BAGUS DARI CAPCUT: AI AUTO-SUBTITLE SPLITTER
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
      });
    });

    renderTimeline();
    ccRenderPreview();
    showToast(`✨ ${parts.length} baris subtitel otomatis tersusun di timeline!`);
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

  window.ccAddSfxBlock = function () {
    const sfxType = document.getElementById('edSfxSelect').value;
    const labels = { boom: '💥 Boom', punch: '👊 Punch', wind: '🍃 Angin', sparkle: '✨ Sparkle' };
    pushHistory();
    const tot = Math.max(5, getTotalDuration());
    const aud = {
      id: 'sfx_' + Date.now(),
      name: labels[sfxType] || 'SFX',
      kind: 'sfx',
      sfxType,
      start: Number(state.playhead.toFixed(1)),
      end: Number(Math.min(tot, state.playhead + 1.8).toFixed(1)),
      volume: 0.85,
    };
    state.audios.push(aud);
    state.sel = { kind: 'audio', id: aud.id };
    renderTimeline();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    playAnimeSfx(sfxType, ctx, ctx.destination, 1.8);
    showToast(`SFX ${aud.name} ditambahkan!`);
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
    renderTimeline();
    showToast(`Kecepatan: ${spd}x`);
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

  window.ccSetAspect = function (ratio) {
    const canvas = document.getElementById('editorCanvas');
    if (ratio === '9:16') { canvas.width = 720; canvas.height = 1280; }
    else if (ratio === '1:1') { canvas.width = 960; canvas.height = 960; }
    else { canvas.width = 1280; canvas.height = 720; }
    ccRenderPreview();
    showToast(`Rasio: ${ratio}`);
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
        const copy = { ...state.clips[idx], id: 'clip_' + Date.now(), keyframes: [] };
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

    await syncVideoToPlayhead(true);
    await vid.play().catch(() => {});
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
      if (seg && vid.src !== seg.clip.url) {
        await syncVideoToPlayhead(true);
        await vid.play().catch(() => {});
      } else {
        ccRenderPreview();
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
    if (vid) vid.pause();
    if (bgm) bgm.pause();
    const icon = document.getElementById('editorPlayIcon');
    if (icon) icon.setAttribute('data-lucide', 'play');
    if (window.lucide) lucide.createIcons();
  };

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
    showToast('Mengekspor proyek CapCut ke Projects & perangkat...', true);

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
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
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
          if (seg && seg.clip.id !== activeId) {
            activeId = seg.clip.id;
            exportVid.src = seg.clip.url;
            await new Promise((r) => { exportVid.onloadeddata = r; exportVid.onerror = r; });
            exportVid.playbackRate = seg.clip.speed;
            exportVid.currentTime = seg.clip.trimStart;
            await exportVid.play().catch(() => {});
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
              playAnimeSfx(s.meta.sfxType, audioCtx, dest, 1.8);
            }
          });

          drawFrameComposited(ctx, exportVid, simT, exportCvs.width, exportCvs.height, true);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      recorder.stop();
      await new Promise((r) => { recorder.onstop = r; });

      const outUrl = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
      const thumb = state.clips[0]?.thumb || '';
      const title = state.texts[0]?.text ? state.texts[0].text.slice(0, 32) : `CapCut Edit (${state.clips.length} Klip)`;
      saveToGallery('video', title, outUrl, thumb);

      const a = document.createElement('a');
      a.href = outUrl;
      a.download = `Galaxora_CapCut_${Date.now()}.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      showToast('Export Selesai! Tersimpan ke Projects & Perangkat.');
    } catch (err) {
      showToast(err.message);
    } finally {
      btn.disabled = false;
      label.textContent = 'Export';
    }
  };

  window.renderEditorTimelineUI = renderTimeline;
  window.syncPreviewVideoToPlayhead = syncVideoToPlayhead;
  renderContextualToolbar();
})();