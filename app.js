(function () {
  "use strict";

  const STORAGE_KEY = "spotifyLiteLibrary";

  /** @typedef {{ id: string, title: string, artist: string, audioUrl: string, coverUrl?: string }} Track */

  /** Shipped catalogue — merged on startup if URLs are missing (restores after clear). */
  const BUILTIN_TRACKS = /** @type {Track[]} */ ([
    {
      id: "builtin-basha-bg-deva-mano",
      title: "Basha (Background Score) — Live",
      artist: "Deva · Mano — Innisai Saaral",
      audioUrl:
        "https://res.cloudinary.com/dp9fqxdqh/video/upload/q_auto/f_auto/v1778501492/Basha_Background_Score_Performed_Live_by_Deva_Mano_Ultimate_Goosebumps_Innisai_Saaral_Concert_clfvj0.mp3",
    },
    {
      id: "builtin-lalaaku-live",
      title: "Lalaaku Dole Dappi Ma — Live",
      artist: "Mano · Priya Jerson · Deva — Innisai Saaral",
      audioUrl:
        "https://res.cloudinary.com/dp9fqxdqh/video/upload/q_auto/f_auto/v1778501488/Lalaaku_Dole_Dappi_Ma_Stage_Live_Performance_by_Mano_Priya_Jerson_Deva_Innisai_Saaral_Concert_dkpgr1.mp3",
    },
    {
      id: "builtin-meenatchi-deva-live",
      title: "Meenatchi Meenatchi — Live Singapore",
      artist: "Deva — Innisai Saaral",
      audioUrl:
        "https://res.cloudinary.com/dp9fqxdqh/video/upload/q_auto/f_auto/v1778501487/Meenatchi_Meenatchi_Stage_Performance_by_deva_Live_in_Concert_Singapore_Innisai_Saaral_wgxzz0.mp3",
    },
    {
      id: "builtin-en-jodi-manja-kuruvi",
      title: "En Jodi Manja Kuruvi — Live Singapore",
      artist: "Ilaiyaraaja · Vikram",
      audioUrl:
        "https://res.cloudinary.com/dp9fqxdqh/video/upload/q_auto/f_auto/v1778501483/%E0%AE%8E%E0%AE%A9_%E0%AE%9C%E0%AE%9F_%E0%AE%AE%E0%AE%9E%E0%AE%9A_%E0%AE%95%E0%AE%B0%E0%AE%B5_-_%E0%AE%B5%E0%AE%95%E0%AE%B0%E0%AE%AE_En_Jodi_Manja_Kuruvi_Vikram_Ilaiyaraaja_Live_In_Concert_Singapore_rl9290.mp3",
    },
    {
      id: "builtin-salomiya-deva-live",
      title: "Salomiya — Live",
      artist: "Deva — Blacksheep / The Deva Deva Concert",
      audioUrl:
        "https://res.cloudinary.com/dp9fqxdqh/video/upload/q_auto/f_auto/v1778501479/VIBE_WITH_SALOMIYA_Salomiya_Live_Performance_Deva_The_Deva_Deva_Concert_Blacksheep_Event_1_qgk1dt.mp3",
    },
    {
      id: "builtin-mutta-kalakki",
      title: "Mutta Kalakki",
      artist: "Youth Ken Karunaas · Suraj Venjaramoodu · GV Prakash Kumar",
      audioUrl:
        "https://res.cloudinary.com/dp9fqxdqh/video/upload/q_auto/f_auto/v1778598388/Mutta_Kalakki_Music_Video_Youth_Ken_Karunaas_Suraj_Venjaramoodu_GV_Prakash_Kumar_otzemn.mp3",
    },
    {
      id: "builtin-pavazha-malli",
      title: "Pavazha Malli",
      artist: "Sai Abhyankkar · Kayadu Lohar · Thejo Bharathwaj",
      audioUrl:
        "https://res.cloudinary.com/dp9fqxdqh/video/upload/q_auto/f_auto/v1778597960/SaiAbhyankkar_-_Pavazha_Malli_Music_Video_Kayadu_Lohar_Thejo_Bharathwaj_Think_Indie_lg8ybq.mp3",
    },
    {
      id: "builtin-jana-nayagan-first-roar",
      title: "Jananayagan - First Roar (Instrumental)",
      artist: "Raj Bharath · Thalapathy Vijay · Anirudh",
      audioUrl:
        "https://res.cloudinary.com/dp9fqxdqh/video/upload/q_auto/f_auto/v1778598047/Jana_Nayagan_-_The_First_Roar_Mass_Bgm_By_Raj_Bharath_Thalapathy_Vijay_Anirudh_Vinoth.H_wkqkey.mp3",
    },
  ]);

  /** @type {Track[]} */
  let library = [];
  let filterText = "";

  /** @type {number[]} queue of library indices */
  let queue = [];
  let queuePos = -1;
  let shuffle = false;
  /** @type {'off' | 'all' | 'one'} */
  let repeatMode = "off";

  let lastLoadedAudioUrl = "";

  const audio = document.getElementById("audio");
  const trackListEl = document.getElementById("track-list");
  const emptyStateEl = document.getElementById("empty-state");
  const libraryCountEl = document.getElementById("library-count");
  const filterInput = document.getElementById("filter-input");
  const btnMenu = document.getElementById("btn-menu");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");

  const btnPlay = document.getElementById("btn-play");
  const iconPlay = btnPlay.querySelector(".icon-play");
  const iconPause = btnPlay.querySelector(".icon-pause");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnShuffle = document.getElementById("btn-shuffle");
  const btnRepeat = document.getElementById("btn-repeat");

  const playerTitle = document.getElementById("player-title");
  const playerArtist = document.getElementById("player-artist");
  const playerCover = document.getElementById("player-cover");
  const playerError = document.getElementById("player-error");
  const timeCurrent = document.getElementById("time-current");
  const timeDuration = document.getElementById("time-duration");
  const timeline = document.getElementById("timeline");
  const timelineProgress = document.getElementById("timeline-progress");

  const btnMute = document.getElementById("btn-mute");
  const volSlider = document.getElementById("volume-slider");
  const volFill = document.getElementById("volume-fill");
  const volHighIcon = btnMute.querySelector(".vol-high");
  const volLowIcon = btnMute.querySelector(".vol-low");
  const volMuteIcon = btnMute.querySelector(".vol-mute");

  const VOLUME_KEY = "vibzVolume";
  const volState = (function loadVol() {
    try {
      const raw = localStorage.getItem(VOLUME_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p.volume === "number" && typeof p.muted === "boolean") return p;
      }
    } catch {}
    return { volume: 0.8, muted: false };
  })();

  const DEFAULT_COVER = "default-cover.png";

  function newId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
    return "t-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function loadLibrary() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        library = [];
        return;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        library = [];
        return;
      }
      library = parsed
        .filter((t) => t && typeof t === "object")
        .map((t) => ({
          id: String(t.id || newId()),
          title: String(t.title || "").trim(),
          artist: String(t.artist || "").trim(),
          audioUrl: String(t.audioUrl || "").trim(),
          coverUrl: t.coverUrl ? String(t.coverUrl).trim() : "",
        }))
        .filter((t) => t.title && t.artist && t.audioUrl);
    } catch {
      library = [];
    }
  }

  /** Append built-in catalogue entries when those URLs are not already present. */
  function mergeBuiltinTracks() {
    const seen = new Set(library.map(function (t) {
      return t.audioUrl;
    }));
    let added = false;
    for (let i = 0; i < BUILTIN_TRACKS.length; i++) {
      const bt = BUILTIN_TRACKS[i];
      const url = String(bt.audioUrl || "").trim();
      if (!url || seen.has(url)) continue;
      library.push({
        id: String(bt.id || newId()),
        title: String(bt.title || "").trim(),
        artist: String(bt.artist || "").trim(),
        audioUrl: url,
        coverUrl: bt.coverUrl ? String(bt.coverUrl).trim() : "",
      });
      seen.add(url);
      added = true;
    }
    if (added) saveLibrary();
  }

  function saveLibrary() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
  }

  function normalizeFilter() {
    return filterText.trim().toLowerCase();
  }

  function getFilteredIndices() {
    const q = normalizeFilter();
    if (!q) return library.map((_, i) => i);
    return library
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => {
        return (
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q)
        );
      })
      .map(({ i }) => i);
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildQueue(startLibIndex) {
    const filtered = getFilteredIndices();
    if (filtered.length === 0) {
      queue = [];
      queuePos = -1;
      return;
    }
    if (shuffle) {
      queue = shuffleArray(filtered);
      if (typeof startLibIndex === "number" && filtered.includes(startLibIndex)) {
        const at = queue.indexOf(startLibIndex);
        if (at > 0) {
          const head = queue.slice(at);
          const tail = queue.slice(0, at);
          queue = head.concat(tail);
        }
      }
    } else {
      queue = filtered.slice();
      if (typeof startLibIndex === "number" && filtered.includes(startLibIndex)) {
        const at = queue.indexOf(startLibIndex);
        if (at > 0) {
          const head = queue.slice(at);
          const tail = queue.slice(0, at);
          queue = head.concat(tail);
        }
      }
    }
    queuePos = 0;
  }

  function getCurrentLibIndex() {
    if (queuePos < 0 || queuePos >= queue.length) return null;
    return queue[queuePos];
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  function setPlayButtonState(playing) {
    if (playing) {
      iconPlay.setAttribute("hidden", "");
      iconPause.removeAttribute("hidden");
      btnPlay.setAttribute("aria-label", "Pause");
    } else {
      iconPause.setAttribute("hidden", "");
      iconPlay.removeAttribute("hidden");
      btnPlay.setAttribute("aria-label", "Play");
    }
  }

  function updatePlayerChrome() {
    const idx = getCurrentLibIndex();
    if (idx === null || !library[idx]) {
      playerTitle.textContent = "Nothing playing";
      playerArtist.textContent = "—";
      playerCover.src = DEFAULT_COVER;
      playerCover.alt = "";
      return;
    }
    const t = library[idx];
    playerTitle.textContent = t.title;
    playerArtist.textContent = t.artist;
    playerCover.src = t.coverUrl || DEFAULT_COVER;
    playerCover.alt = "";
    playerCover.onerror = function () {
      this.src = DEFAULT_COVER;
      this.alt = "";
    };
  }

  function updateNavDisabled() {
    const hasQueue = queue.length > 0;
    btnPlay.disabled = !hasQueue;
    const atFirst = queuePos <= 0;
    const atLast = hasQueue && queuePos >= queue.length - 1;
    btnPrev.disabled =
      !hasQueue || (atFirst && repeatMode !== "all");
    btnNext.disabled =
      !hasQueue ||
      (atLast && repeatMode === "off");
  }

  function renderTrackList() {
    const q = normalizeFilter();
    const filtered = library
      .map((t, libIndex) => ({ t, libIndex }))
      .filter(({ t }) => {
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q)
        );
      });

    libraryCountEl.textContent =
      filtered.length === library.length
        ? `${library.length} song${library.length === 1 ? "" : "s"}`
        : `${filtered.length} of ${library.length} songs`;

    const showEmpty = library.length === 0;
    emptyStateEl.hidden = !showEmpty;
    trackListEl.hidden = showEmpty;

    trackListEl.innerHTML = "";
    const current = getCurrentLibIndex();

    filtered.forEach(({ t, libIndex }) => {
      const li = document.createElement("li");
      const row = document.createElement("button");
      row.type = "button";
      row.className = "track-row" + (libIndex === current ? " track-row--active" : "");
      row.dataset.libIndex = String(libIndex);

      const thumb = document.createElement("div");
      thumb.className = "track-row__thumb";
      const img = document.createElement("img");
      img.src = t.coverUrl || DEFAULT_COVER;
      img.alt = "";
      img.loading = "lazy";
      img.onerror = function () {
        this.src = DEFAULT_COVER;
      };
      thumb.appendChild(img);

      const body = document.createElement("div");
      body.className = "track-row__body";
      const titleEl = document.createElement("p");
      titleEl.className = "track-row__title";
      titleEl.textContent = t.title;
      const artistEl = document.createElement("p");
      artistEl.className = "track-row__artist";
      artistEl.textContent = t.artist;
      body.appendChild(titleEl);
      body.appendChild(artistEl);

      row.appendChild(thumb);
      row.appendChild(body);

      row.addEventListener("click", function () {
        playLibraryIndex(libIndex);
      });

      li.appendChild(row);
      trackListEl.appendChild(li);
    });
  }

  function removeTrack(libIndex) {
    const id = library[libIndex]?.id;
    library.splice(libIndex, 1);
    saveLibrary();

    queue = queue
      .map((i) => {
        if (i === libIndex) return null;
        if (i > libIndex) return i - 1;
        return i;
      })
      .filter((i) => i !== null);

    if (queuePos >= queue.length) queuePos = queue.length - 1;
    if (queue.length === 0) {
      clearPlayback();
      queuePos = -1;
    } else {
      if (queuePos >= queue.length) queuePos = queue.length - 1;
      if (queuePos < 0) queuePos = 0;
      const curIx = queue[queuePos];
      if (
        typeof curIx !== "number" ||
        curIx < 0 ||
        curIx >= library.length ||
        !library[curIx]
      ) {
        clearPlayback();
        queuePos = -1;
      } else loadCurrentTrackIntoAudio(false);
    }

    refreshUI();
  }

  function clearPlayback() {
    audio.pause();
    lastLoadedAudioUrl = "";
    audio.removeAttribute("src");
    audio.load();
    setPlayButtonState(false);
    updatePlayerChrome();
  }

  function loadCurrentTrackIntoAudio(autoplay) {
    const idx = getCurrentLibIndex();
    playerError.textContent = "";
    if (idx === null || !library[idx]) {
      updatePlayerChrome();
      return;
    }
    const t = library[idx];
    const nextSrc = t.audioUrl;
    audio.src = nextSrc;
    lastLoadedAudioUrl = nextSrc;
    audio.load();
    updatePlayerChrome();
    if (autoplay) {
      audio.play().catch(function () {
        playerError.textContent =
          "Could not play. Check the URL or try a static server — some hosts block playback.";
      });
    }
  }

  function ensureQueueCursor() {
    if (queue.length > 0 && queuePos < 0) queuePos = 0;
  }

  function playLibraryIndex(libIndex) {
    const filtered = getFilteredIndices();
    if (!filtered.includes(libIndex)) {
      filterInput.value = "";
      filterText = "";
    }
    buildQueue(libIndex);
    queuePos = 0;
    loadCurrentTrackIntoAudio(true);
    refreshUI();
  }

  function togglePlayPause() {
    if (queue.length === 0) return;
    ensureQueueCursor();
    const idx = getCurrentLibIndex();
    if (idx === null || !library[idx]) return;
    const url = library[idx].audioUrl;
    if (!url) return;

    const needsLoad = url !== lastLoadedAudioUrl || !audio.getAttribute("src");
    if (needsLoad && audio.paused) {
      loadCurrentTrackIntoAudio(true);
      return;
    }

    if (audio.paused) {
      audio.play().catch(function () {
        playerError.textContent = "Playback failed.";
      });
    } else {
      audio.pause();
    }
  }

  function playNext() {
    if (queue.length === 0) return;
    if (queuePos < queue.length - 1) {
      queuePos++;
      loadCurrentTrackIntoAudio(true);
    } else if (repeatMode === "all") {
      queuePos = 0;
      loadCurrentTrackIntoAudio(true);
    } else if (repeatMode === "one") {
      audio.currentTime = 0;
      audio.play().catch(function () {});
    }
    refreshUI();
  }

  function playPrev() {
    if (queue.length === 0) return;
    if (repeatMode === "one" && audio.currentTime > 2) {
      audio.currentTime = 0;
      return;
    }
    if (queuePos > 0) {
      queuePos--;
      loadCurrentTrackIntoAudio(true);
    } else if (repeatMode === "all") {
      queuePos = queue.length - 1;
      loadCurrentTrackIntoAudio(true);
    }
    refreshUI();
  }

  function refreshUI() {
    renderTrackList();
    updateNavDisabled();
  }

  function syncQueueAfterFilter() {
    const filtered = getFilteredIndices();

    const curLibIdx =
      queue.length > 0 && queuePos >= 0 && queuePos < queue.length
        ? queue[queuePos]
        : null;

    if (!filtered.length) {
      queue = [];
      queuePos = -1;
      clearPlayback();
      return;
    }

    if (
      typeof curLibIdx === "number" &&
      curLibIdx >= 0 &&
      curLibIdx < library.length &&
      !filtered.includes(curLibIdx)
    ) {
      clearPlayback();
      playerError.textContent = "";
      queue = shuffle ? shuffleArray(filtered) : filtered.slice();
      queuePos = -1;
      return;
    }

    if (
      !(typeof curLibIdx === "number" && filtered.includes(curLibIdx))
    ) {
      queue = shuffle ? shuffleArray(filtered) : filtered.slice();
      queuePos = -1;
      return;
    }

    /** @type {number} */
    const keep = curLibIdx;

    if (shuffle) {
      queue = shuffleArray(filtered);
      const at = queue.indexOf(keep);
      if (at > 0) queue = queue.slice(at).concat(queue.slice(0, at));
      queuePos = 0;
    } else {
      queue = filtered.slice();
      queuePos = Math.max(0, queue.indexOf(keep));
    }
  }

  function toggleShuffle() {
    shuffle = !shuffle;
    btnShuffle.setAttribute("aria-pressed", shuffle ? "true" : "false");
    const cur = getCurrentLibIndex();
    const filtered = getFilteredIndices();
    if (!filtered.length) {
      queue = [];
      queuePos = -1;
      return;
    }
    if (cur !== null) buildQueue(cur);
    else syncQueueAfterFilter();
    renderTrackList();
    updateNavDisabled();
  }

  function cycleRepeat() {
    if (repeatMode === "off") repeatMode = "all";
    else if (repeatMode === "all") repeatMode = "one";
    else repeatMode = "off";
    btnRepeat.dataset.mode = repeatMode;
    const labels = { off: "Repeat off", all: "Repeat queue", one: "Repeat one song" };
    btnRepeat.setAttribute("aria-label", labels[repeatMode]);
    btnRepeat.setAttribute(
      "aria-pressed",
      repeatMode === "off" ? "false" : "true"
    );
    updateNavDisabled();
  }

  function saveVolume() {
    localStorage.setItem(VOLUME_KEY, JSON.stringify({ volume: volState.volume, muted: volState.muted }));
  }

  function syncVolumeIcons() {
    const v = volState.muted ? 0 : volState.volume;
    volHighIcon.hidden = v > 0.5 ? null : "";
    volLowIcon.hidden = v > 0 && v <= 0.5 ? null : "";
    volMuteIcon.hidden = v > 0 ? null : "";
    btnMute.setAttribute("aria-pressed", volState.muted ? "true" : "false");
    btnMute.setAttribute("aria-label", volState.muted ? "Unmute" : "Mute");
  }

  function syncVolumeSlider() {
    const v = volState.muted ? 0 : volState.volume;
    volFill.style.width = (v * 100) + "%";
    volSlider.setAttribute("aria-valuenow", String(Math.round(v * 100)));
    volSlider.setAttribute("aria-valuetext", volState.muted ? "Muted" : Math.round(v * 100) + "%");
    audio.volume = v;
  }

  function syncVolumeUI() {
    syncVolumeIcons();
    syncVolumeSlider();
  }

  function setVolume(val) {
    const clamped = Math.min(1, Math.max(0, val));
    volState.volume = clamped;
    volState.muted = false;
    syncVolumeUI();
    saveVolume();
  }

  function toggleMute() {
    volState.muted = !volState.muted;
    syncVolumeUI();
    saveVolume();
  }

  function volumeFromClientX(clientX) {
    const track = volSlider.querySelector(".volume-slider__track");
    if (!track) return;
    const tr = track.getBoundingClientRect();
    const w = tr.width;
    if (!(w > 0)) return;
    return Math.min(1, Math.max(0, (clientX - tr.left) / w));
  }

  function bufferedEnd() {
    if (!audio.buffered || audio.buffered.length === 0) return NaN;
    try {
      return audio.buffered.end(audio.buffered.length - 1);
    } catch {
      return NaN;
    }
  }

  function durationForTimeline() {
    const d = audio.duration;
    if (Number.isFinite(d) && d > 0 && d !== Infinity) return d;
    try {
      if (audio.seekable && audio.seekable.length > 0) {
        const end = audio.seekable.end(audio.seekable.length - 1);
        if (Number.isFinite(end) && end > 0 && end !== Infinity) return end;
      }
    } catch (e) {
      /* ignore */
    }
    const buf = bufferedEnd();
    const cur = audio.currentTime;
    if (Number.isFinite(buf) && buf > 0)
      return Math.max(buf, Number.isFinite(cur) ? cur : 0);
    return NaN;
  }

  /** @param {number} ratio */
  function seekRatioToTime(ratio) {
    const dur = durationForTimeline();
    if (Number.isFinite(dur) && dur > 0) return ratio * dur;
    const buf = bufferedEnd();
    if (Number.isFinite(buf) && buf > 0) return ratio * buf;
    return NaN;
  }

  function syncProgressFromAudio() {
    const rawDur = audio.duration;
    const d = durationForTimeline();
    const c = audio.currentTime;
    if (Number.isFinite(d) && d > 0) {
      timelineProgress.style.width = Math.min(100, (100 * c) / d) + "%";
      timeDuration.textContent = formatTime(d);
    } else if (rawDur === Infinity) {
      timeDuration.textContent = "∞";
      timelineProgress.style.width = "0%";
    } else {
      timeDuration.textContent = "—";
      timelineProgress.style.width = "0%";
    }
    timeCurrent.textContent = formatTime(c);
    updateNavDisabled();
  }

  /** Keep play glyph in sync; do not derive from frequent events (progress etc.) — those can reorder around pause/play. */
  function syncPlayButtonFromAudioState() {
    setPlayButtonState(!audio.paused);
  }

  function toggleDrawer(open) {
    if (window.matchMedia("(min-width: 961px)").matches) return;
    if (open) {
      sidebar.classList.add("sidebar-drawer");
      overlay.hidden = false;
      sidebar.setAttribute("aria-modal", "true");
      btnMenu.setAttribute("aria-expanded", "true");
      document.body.classList.add("drawer-open");
    } else {
      sidebar.classList.remove("sidebar-drawer");
      overlay.hidden = true;
      sidebar.removeAttribute("aria-modal");
      btnMenu.setAttribute("aria-expanded", "false");
      document.body.classList.remove("drawer-open");
    }
  }

  function init() {
    loadLibrary();
    mergeBuiltinTracks();

    filterInput.addEventListener("input", function () {
      filterText = filterInput.value;
      syncQueueAfterFilter();
      renderTrackList();
      updateNavDisabled();
    });

    btnPlay.addEventListener("click", togglePlayPause);
    btnNext.addEventListener("click", playNext);
    btnPrev.addEventListener("click", playPrev);

    btnShuffle.addEventListener("click", toggleShuffle);
    btnRepeat.addEventListener("click", cycleRepeat);
    btnRepeat.dataset.mode = "off";

    btnMenu.addEventListener("click", function () {
      const open = btnMenu.getAttribute("aria-expanded") !== "true";
      toggleDrawer(open);
    });
    overlay.addEventListener("click", function () {
      toggleDrawer(false);
    });
    window.addEventListener(
      "resize",
      function () {
        if (window.matchMedia("(min-width: 961px)").matches) {
          toggleDrawer(false);
        }
      },
      { passive: true }
    );

    audio.addEventListener("timeupdate", syncProgressFromAudio);
    audio.addEventListener("durationchange", syncProgressFromAudio);
    audio.addEventListener("loadedmetadata", syncProgressFromAudio);
    audio.addEventListener("progress", syncProgressFromAudio);
    audio.addEventListener("seeked", syncProgressFromAudio);

    audio.addEventListener("play", syncPlayButtonFromAudioState);
    audio.addEventListener("playing", syncPlayButtonFromAudioState);
    audio.addEventListener("pause", syncPlayButtonFromAudioState);
    audio.addEventListener("emptied", syncPlayButtonFromAudioState);
    audio.addEventListener("ended", function () {
      if (repeatMode === "one") {
        audio.currentTime = 0;
        audio.play().catch(function () {});
        return;
      }
      if (queuePos < queue.length - 1) {
        queuePos++;
        loadCurrentTrackIntoAudio(true);
      } else if (repeatMode === "all" && queue.length) {
        queuePos = 0;
        loadCurrentTrackIntoAudio(true);
      } else {
        syncPlayButtonFromAudioState();
      }
      renderTrackList();
      updateNavDisabled();
    });
    audio.addEventListener("error", function () {
      playerError.textContent =
        "Audio failed to load (CORS, bad URL, or network).";
      syncPlayButtonFromAudioState();
    });

    btnMute.addEventListener("click", toggleMute);

    let volDragging = false;
    function volFromMove(ev) {
      const v = volumeFromClientX(ev.clientX);
      if (v !== undefined) {
        setVolume(v);
        volState.muted = false;
        syncVolumeUI();
        saveVolume();
      }
    }
    volSlider.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType === "mouse" && ev.button !== 0) return;
      volDragging = true;
      try { volSlider.setPointerCapture(ev.pointerId); } catch {}
      volFromMove(ev);
      ev.preventDefault();
    });
    volSlider.addEventListener("pointermove", function (ev) {
      if (!volDragging) return;
      volFromMove(ev);
    });
    volSlider.addEventListener("pointerup", function () { volDragging = false; });
    volSlider.addEventListener("pointercancel", function () { volDragging = false; });

    volSlider.addEventListener("keydown", function (ev) {
      if (ev.code === "ArrowUp" || ev.code === "ArrowRight") {
        ev.preventDefault();
        setVolume(Math.min(1, volState.volume + 0.05));
      }
      if (ev.code === "ArrowDown" || ev.code === "ArrowLeft") {
        ev.preventDefault();
        setVolume(Math.max(0, volState.volume - 0.05));
      }
      if (ev.code === "KeyM") {
        ev.preventDefault();
        toggleMute();
      }
    });

    syncVolumeUI();

    let timelineDragging = false;
    function seekFromClientX(clientX) {
      const track = timeline.querySelector(".timeline__track");
      if (!track) return;
      const tr = track.getBoundingClientRect();
      const w = tr.width;
      if (!(w > 0)) return;
      const ratio = Math.min(1, Math.max(0, (clientX - tr.left) / w));
      const t = seekRatioToTime(ratio);
      if (Number.isFinite(t) && t >= 0) {
        try {
          audio.currentTime = t;
        } catch (e) {
          /* seek may reject for unsupported streams */
        }
      }
    }
    timeline.addEventListener("click", function (ev) {
      seekFromClientX(ev.clientX);
    });
    timeline.addEventListener(
      "pointerdown",
      function (ev) {
        if (ev.pointerType === "mouse" && ev.button !== 0) return;
        timelineDragging = true;
        try {
          timeline.setPointerCapture(ev.pointerId);
        } catch (e) {
          /* ignore */
        }
        seekFromClientX(ev.clientX);
        ev.preventDefault();
      }
    );
    timeline.addEventListener("pointermove", function (ev) {
      if (!timelineDragging) return;
      seekFromClientX(ev.clientX);
    });
    timeline.addEventListener("pointerup", function () {
      timelineDragging = false;
    });
    timeline.addEventListener("pointercancel", function () {
      timelineDragging = false;
    });

    window.addEventListener("keydown", function (ev) {
      if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement)
        return;
      if (ev.code === "Space") {
        ev.preventDefault();
        togglePlayPause();
      }
      if (ev.code === "ArrowUp") {
        ev.preventDefault();
        setVolume(Math.min(1, volState.volume + 0.05));
      }
      if (ev.code === "ArrowDown") {
        ev.preventDefault();
        setVolume(Math.max(0, volState.volume - 0.05));
      }
      if (ev.code === "KeyM") {
        ev.preventDefault();
        toggleMute();
      }
    });

    renderTrackList();
    updatePlayerChrome();
    syncProgressFromAudio();
    updateNavDisabled();
    syncPlayButtonFromAudioState();
  }

  init();
})();
