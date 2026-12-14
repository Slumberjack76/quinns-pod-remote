/* Quinn's Pod
   A little music remote you design yourself.
   Read this file from top to bottom. Each part has a short note.
   The wheel is TAP BUTTONS only. It does not drag, spin, or swipe the music. */

(function () {
  "use strict";

  var COLORS = [
    { name: "Classic White", hex: "#f2f2ee", dark: false },
    { name: "Jet Black", hex: "#222226", dark: true },
    { name: "Cherry Red", hex: "#e0262e", dark: false },
    { name: "Sky Blue", hex: "#2f74e6", dark: false },
    { name: "Bubblegum Pink", hex: "#ff8fc2", dark: false },
    { name: "Chrome Silver", hex: "#b8bec8", dark: false },
    { name: "Lime Green", hex: "#35b95c", dark: false },
    { name: "Grape Purple", hex: "#8b52e6", dark: false },
  ];

  var STICKER_CHOICES = [
    { e: "⭐", n: "Star" },
    { e: "⚡", n: "Lightning" },
    { e: "🏎️", n: "Race car" },
    { e: "🔥", n: "Flame" },
    { e: "😀", n: "Smiley" },
    { e: "❤️", n: "Heart" },
    { e: "💀", n: "Skull" },
    { e: "👑", n: "Crown" },
    { e: "🎵", n: "Music note" },
    { e: "🚀", n: "Rocket" },
    { e: "🌈", n: "Rainbow" },
    { e: "🦄", n: "Unicorn" },
  ];

  var MAX_STICKERS = 20;
  var MAX_ENGRAVE = 24;

  // Spots in the border around the screen and the wheel. One sticker each.
  var STICKER_SPOTS = [
    { x: 8, y: 96.8 }, { x: 92, y: 96.8 }, { x: 41, y: 96.8 }, { x: 59, y: 96.8 },
    { x: 5.5, y: 13 }, { x: 5.5, y: 25 }, { x: 5.5, y: 37 }, { x: 5.5, y: 47 },
    { x: 94.5, y: 13 }, { x: 94.5, y: 25 }, { x: 94.5, y: 37 }, { x: 94.5, y: 47 },
    { x: 14, y: 51.2 }, { x: 86, y: 51.2 },
    { x: 7, y: 66 }, { x: 93, y: 66 },
    { x: 7, y: 84 }, { x: 93, y: 84 },
    { x: 25, y: 96.8 }, { x: 75, y: 96.8 },
  ];

  // Sticker spots on the full-screen player body: side gutters, the gap
  // between the display and the wheel, the space beside the wheel, and the
  // bottom band under the controls.
  var FULL_STICKER_SPOTS = [
    { x: 5, y: 13 }, { x: 5, y: 21 }, { x: 5, y: 29 }, { x: 5, y: 37 }, { x: 5, y: 45 },
    { x: 95, y: 13 }, { x: 95, y: 21 }, { x: 95, y: 29 }, { x: 95, y: 37 }, { x: 95, y: 45 },
    { x: 20, y: 48.3 }, { x: 80, y: 48.3 }, { x: 50, y: 48.3 },
    { x: 5.5, y: 58 }, { x: 5.5, y: 68 }, { x: 5.5, y: 78 },
    { x: 94.5, y: 58 }, { x: 94.5, y: 68 }, { x: 94.5, y: 78 },
    { x: 50, y: 98.6 },
  ];

  var THEMES = [
    { id: "classic", name: "Classic", bg: "#eceff1", text: "#1f2933", sub: "#52606d", accent: "#6b7785", track: "#c5ccd3", headerBg: "#cfd5db", headerText: "#33404d", labelBg: "transparent", border: "2px solid #9aa5b1", deco: "♪", glow: false, darkScreen: false },
    { id: "kitty", name: "Cute Kitty", bg: "linear-gradient(180deg,#fff0f6,#ffd3e6)", text: "#8a2a5c", sub: "#b5527f", accent: "#ff6fa8", track: "#ffc2dc", headerBg: "#ffc2dc", headerText: "#8a2a5c", labelBg: "transparent", border: "2px dashed #ff8fbd", deco: "🎀", glow: false, darkScreen: false },
    { id: "neon", name: "Neon Night", bg: "#0a0620", text: "#f4e9ff", sub: "#7ff3ff", accent: "#ff2bd6", track: "#2a1a5e", headerBg: "#160a3a", headerText: "#00f0ff", labelBg: "transparent", border: "2px solid #00f0ff", deco: "✦", glow: true, darkScreen: true },
    { id: "racing", name: "Racing", bg: "#ffffff", text: "#0b3fa8", sub: "#4a5a7a", accent: "#ff7a00", track: "#d6e2ff", headerBg: "repeating-conic-gradient(#111 0% 25%, #fff 0% 50%) 0 0 / 14px 14px", headerText: "#0b3fa8", labelBg: "#ffffff", border: "2px solid #0b3fa8", deco: "🏁", glow: false, darkScreen: false },
    { id: "ocean", name: "Ocean", bg: "linear-gradient(180deg,#c9f2ff,#4fb3e8)", text: "#05324f", sub: "#0a4f7a", accent: "#00a6b7", track: "rgba(255,255,255,0.6)", headerBg: "#2b8fd0", headerText: "#ffffff", labelBg: "transparent", border: "2px solid #1b6fa8", deco: "🌊", glow: false, darkScreen: false },
  ];

  // Pretend songs for demo mode. Nothing here is a real recording.
  var DEMOS = [
    { title: "Sunset Skateboard", artist: "The Paper Comets", dur: 192, bg: "#ff8a3d", fg: "#ffe1a8", ink: "#3a2418" },
    { title: "Pixel Rain", artist: "Nova Kid", dur: 175, bg: "#3a2ea3", fg: "#7ee0ff", ink: "#f4f0ff" },
    { title: "Turbo Tuesday", artist: "Gear Garden", dur: 210, bg: "#ff7a00", fg: "#fff3d6", ink: "#1b2a4a" },
    { title: "Midnight Pancakes", artist: "Lola Static", dur: 160, bg: "#2b2148", fg: "#ffd56a", ink: "#fff6e0" },
    { title: "Jelly Moon", artist: "The Marshmallow Pilots", dur: 224, bg: "#ff8fc2", fg: "#fff", ink: "#6a2458" },
    { title: "Robot Dance Party", artist: "Bleep and Bloop", dur: 150, bg: "#143d3a", fg: "#5dffb0", ink: "#e8fff6" },
  ];

  var SAVE_KEY = "quinns-pod-v1";
  var SLOT = 72;
  var POLL_MS = 6000;
  var POLL_SLOW_MS = 12000;
  var POLL_NET_MS = 15000;
  var SETUP_MSG = "Setup needed: an adult needs to add the Spotify Client ID";

  var app = document.getElementById("app");

  var S = {
    step: 0,
    colorIdx: 0,
    themeIdx: 0,
    stickerIdx: 0,
    stickers: [],
    nextStickerId: 1,
    engraving: "",
    done: false,
    customizing: false,
    notice: "",
    freshArmed: false,
    demoIndex: 0,
    demoElapsed: 0,
    demoPlaying: true,
    connected: false,
    spotifyTrack: null,
    progressMs: 0,
    durationMs: 0,
    isPlaying: false,
    progressAt: 0,
    status: "",
    warn: false,
  };

  var bounceNow = false;
  var keyboardNav = false;
  var transportLock = false;
  var pollOn = false;
  var session = 0;
  var pollTimer = 0;
  var polling = false;
  var pollAgain = false;
  var slowLeft = 0;
  var lastTick = 0;
  var audioCtx = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmt(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function cleanEngraving(s) {
    return String(s || "").replace(/[\u0000-\u001F\u007F]/g, "").slice(0, MAX_ENGRAVE);
  }

  function emojiName(e) {
    for (var i = 0; i < STICKER_CHOICES.length; i++) {
      if (STICKER_CHOICES[i].e === e) return STICKER_CHOICES[i].n;
    }
    return "sticker";
  }

  function playTick(pitch) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.value = pitch;
      var t = audioCtx.currentTime;
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) {}
  }

  // Only buzz right after a finger tap. A keyboard press, or a script calling
  // click(), is not a user gesture, and phones ignore vibrate then.
  var lastPointerAt = 0;

  function buzz() {
    if (Date.now() - lastPointerAt > 800) return;
    try {
      if (typeof navigator.vibrate === "function") navigator.vibrate(10);
    } catch (e) {}
  }

  function savePod() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        colorIdx: S.colorIdx,
        themeIdx: S.themeIdx,
        stickers: S.stickers,
        engraving: S.engraving,
        done: S.done,
        step: S.step,
      }));
    } catch (e) {}
  }

  function normalizeStickers(list) {
    var allowed = {};
    STICKER_CHOICES.forEach(function (s) { allowed[s.e] = true; });
    var out = [];
    var used = {};
    var maxId = 0;
    if (!Array.isArray(list)) return { stickers: out, nextId: 1 };
    for (var i = 0; i < list.length && out.length < MAX_STICKERS; i++) {
      var st = list[i];
      if (!st || !allowed[st.e]) continue;
      var slot = Number(st.slot);
      if (!Number.isInteger(slot) || slot < 0 || slot >= STICKER_SPOTS.length || used[slot]) {
        slot = 0;
        while (used[slot] && slot < STICKER_SPOTS.length) slot++;
      }
      if (slot >= STICKER_SPOTS.length) continue;
      used[slot] = true;
      var id = Number(st.id) > 0 ? Number(st.id) : out.length + 1;
      if (id > maxId) maxId = id;
      var rot = Number(st.rot);
      out.push({
        id: id,
        e: st.e,
        slot: slot,
        rot: Number.isFinite(rot) ? Math.max(-40, Math.min(40, rot)) : 0,
      });
    }
    return { stickers: out, nextId: maxId + 1 };
  }

  function loadPod() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (typeof s.colorIdx === "number" && s.colorIdx >= 0 && s.colorIdx < COLORS.length) S.colorIdx = s.colorIdx | 0;
      if (typeof s.themeIdx === "number" && s.themeIdx >= 0 && s.themeIdx < THEMES.length) S.themeIdx = s.themeIdx | 0;
      if (typeof s.engraving === "string") S.engraving = cleanEngraving(s.engraving);
      var stick = normalizeStickers(s.stickers);
      S.stickers = stick.stickers;
      S.nextStickerId = stick.nextId;
      S.done = !!s.done;
      var step = Number(s.step);
      if (!Number.isInteger(step) || step < 0 || step > 4) step = S.done ? 4 : 0;
      if (step === 4 && !S.done) step = 0;
      S.step = step;
      S.customizing = S.done && S.step < 4;
    } catch (e) {}
  }

  function color() { return COLORS[S.colorIdx]; }
  function theme() { return THEMES[S.themeIdx]; }
  function demoSong() { return DEMOS[S.demoIndex]; }

  function playingNow() {
    return S.connected ? !!S.isPlaying : !!S.demoPlaying;
  }

  function currentSpotifyMs() {
    var ms = S.progressMs;
    if (S.isPlaying) ms += performance.now() - S.progressAt;
    if (S.durationMs > 0) return Math.max(0, Math.min(S.durationMs, ms));
    return Math.max(0, ms);
  }

  function currentTimes() {
    if (S.connected && S.spotifyTrack) {
      return { elapsed: currentSpotifyMs() / 1000, dur: (S.durationMs || S.spotifyTrack.durationMs || 0) / 1000 };
    }
    if (!S.connected) return { elapsed: S.demoElapsed, dur: demoSong().dur };
    return { elapsed: 0, dur: 0 };
  }

  function statusText() {
    if (S.status) return S.status;
    if (!S.connected && S.step === 4) return "Back, skip, and play are on the wheel.";
    return "";
  }

  function showLegal() {
    return !!(S.connected && S.spotifyTrack);
  }

  function announcement() {
    if (S.step !== 4) return "";
    if (S.connected && S.spotifyTrack) {
      return "Connected. " + (S.isPlaying ? "Playing" : "Paused") + " " + S.spotifyTrack.title + " by " + S.spotifyTrack.artists + ".";
    }
    if (S.connected) return S.status || "Connected.";
    var song = demoSong();
    var base = "Demo mode. " + (S.demoPlaying ? "Playing" : "Paused") + " " + song.title + " by " + song.artist + ".";
    return S.status ? S.status + ". " + base : base;
  }

  function demoCover(song, i) {
    var bits = song.title.split(" ");
    var letters = (bits[0] || "?").charAt(0) + (bits[1] ? bits[1].charAt(0) : "");
    var cx = 18 + (i % 3) * 8;
    return '<svg class="cover-svg" viewBox="0 0 80 80" aria-hidden="true">' +
      '<rect width="80" height="80" rx="12" fill="' + song.bg + '"/>' +
      '<circle cx="' + cx + '" cy="24" r="14" fill="' + song.fg + '"/>' +
      '<rect x="8" y="48" width="' + (34 + i * 4) + '" height="16" rx="8" fill="' + song.fg + '" opacity="0.9"/>' +
      '<text x="48" y="36" text-anchor="middle" font-size="16" font-family="Georgia, serif" font-weight="700" fill="' + song.ink + '">' +
      esc(letters) + "</text></svg>";
  }

  function screenStyle(t) {
    return "background:" + t.bg + ";color:" + t.text + ";border:" + t.border +
      ";--accent:" + t.accent + ";--sub:" + t.sub + ";--track:" + t.track +
      ";--header-bg:" + t.headerBg + ";--header-text:" + t.headerText +
      ";--label-bg:" + t.labelBg + ";";
  }

  function topHtml() {
    var text = S.engraving.trim();
    if (text) return '<div class="pod-top"><span class="engraving">' + esc(text) + "</span></div>";
    if (!S.stickers.length) return '<div class="pod-top"><span class="brand">QUINN\'S POD</span></div>';
    return '<div class="pod-top"></div>';
  }

  function stickersHtml(full) {
    return S.stickers.map(function (s) {
      var spots = full ? FULL_STICKER_SPOTS : STICKER_SPOTS;
      var spot = spots[s.slot] || spots[0];
      var style = "left:" + spot.x + "%;top:" + spot.y + "%;--rot:" + s.rot + "deg";
      return '<button type="button" class="sticker" style="' + style + '" data-action="remove-sticker" data-id="' +
        s.id + '" aria-label="Remove ' + esc(emojiName(s.e)) + ' sticker">' + s.e + "</button>";
    }).join("");
  }

  function wheelHtml(active) {
    if (!active) {
      return '<div class="wheel wheel-fake" aria-hidden="true"><div class="wheel-dot"></div></div>';
    }
    var playing = playingNow();
    return '<div class="wheel" role="group" aria-label="Playback">' +
      '<button type="button" class="wheel-btn wheel-side wheel-prev" data-action="transport" data-dir="prev" aria-label="Previous song"><span aria-hidden="true">◀◀</span></button>' +
      '<button type="button" class="wheel-btn wheel-side wheel-next" data-action="transport" data-dir="next" aria-label="Next song"><span aria-hidden="true">▶▶</span></button>' +
      '<button type="button" class="wheel-btn wheel-center" data-action="transport" data-dir="toggle" aria-label="' +
      (playing ? "Pause" : "Play") + '" aria-pressed="' + (playing ? "true" : "false") + '">' +
      '<span class="icon-play"' + (playing ? " hidden" : "") + "></span>" +
      '<span class="icon-pause"' + (playing ? "" : " hidden") + "><i></i><i></i></span>" +
      "</button></div>";
  }

  function podHtml(mode) {
    var c = color();
    var preview = mode !== "player";
    var style = "--pod-color:" + c.hex + ";";
    return '<div class="pod' + (preview ? " is-preview" : "") + '" data-dark="' + (c.dark ? "true" : "false") + '" style="' + style + '">' +
      topHtml() +
      (preview ? "" : toolbarHtml()) +
      (preview ? previewScreenHtml() : screenHtml()) +
      '<div class="wheel-wrap">' + wheelHtml(!preview) + "</div>" +
      (preview ? "" : '<div class="pod-controls">' + actionsHtml() + "</div>") +
      stickersHtml(!preview) +
      "</div>";
  }

  function previewScreenHtml() {
    var t = theme();
    var border = t.border.replace("2px", "1px");
    return '<div class="screen is-preview" style="background:' + t.bg + ";border:" + border + '"></div>';
  }

  function screenHtml() {
    var t = theme();
    var track = S.connected ? S.spotifyTrack : {
      title: demoSong().title,
      artists: demoSong().artist,
      externalUrl: "",
      coverUrl: "",
    };
    var hasTrack = S.connected ? !!S.spotifyTrack : true;
    var times = currentTimes();
    var pct = times.dur > 0 ? Math.min(100, (times.elapsed / times.dur) * 100) : 0;
    var head = hasTrack ? "Now Playing" : "Waiting";
    var body;
    if (!hasTrack) {
      body = '<p class="empty-note">' + esc(S.status || "Start a song in Spotify first") + "</p>";
    } else if (S.connected && track.coverUrl) {
      body = '<div class="cover-wrap"><img class="cover" alt="" draggable="false" crossorigin="anonymous" referrerpolicy="no-referrer" src="' +
        esc(track.coverUrl) + '"></div>' +
        '<div class="song-title">' + esc(track.title) + "</div>" +
        '<div class="song-artist">' + esc(track.artists) + "</div>";
    } else if (!S.connected) {
      body = '<div class="cover-wrap">' + demoCover(demoSong(), S.demoIndex) + "</div>" +
        '<div class="song-title">' + esc(track.title) + "</div>" +
        '<div class="song-artist">' + esc(track.artists) + "</div>";
    } else {
      body = '<div class="song-title">' + esc(track.title) + "</div>" +
        '<div class="song-artist">' + esc(track.artists) + "</div>";
    }
    var bar = hasTrack
      ? '<div class="progress-block"><div class="progress" aria-hidden="true"><div class="progress-fill" style="width:' +
        pct.toFixed(2) + '%"></div></div><div class="times"><span class="time-elapsed">' + fmt(times.elapsed) +
        '</span><span class="time-total">' + fmt(times.dur) + "</span></div></div>"
      : "";
    var link = S.connected && S.spotifyTrack && S.spotifyTrack.externalUrl
      ? '<a class="open-link" href="' + esc(S.spotifyTrack.externalUrl) + '" target="_blank" rel="noopener noreferrer">Open in Spotify</a>'
      : "";
    return '<div class="screen' + (t.glow ? " is-glow" : "") + (t.darkScreen ? " is-dark" : "") + '" style="' + screenStyle(t) + '">' +
      '<div class="screen-head"><span aria-hidden="true">' + t.deco + '</span><span class="screen-label">' +
      esc(head) + '</span><span aria-hidden="true">' + t.deco + "</span></div>" +
      '<div class="screen-body">' + body + "</div>" +
      bar +
      '<p class="status-line' + (S.warn ? " is-warn" : "") + '" role="status">' + esc(statusText()) + "</p>" +
      link +
      "</div>";
  }

  function tinyPlayer(screenBg, screenBorder) {
    var c = color();
    var screen = '<div class="mini-screen"' +
      (screenBg ? ' style="background:' + screenBg + ";" + (screenBorder ? "border:" + screenBorder + ";" : "") + '"' : "") +
      "></div>";
    return '<div class="mini' + (c.dark ? " is-dark" : "") + '" style="--pod-color:' + c.hex + '">' +
      screen + '<div class="mini-wheel"><div class="mini-center"></div></div></div>';
  }

  function carouselHtml(label, items, index) {
    var n = items.length;
    var spots = [-2, -1, 0, 1, 2].map(function (off) {
      var idx = ((index + off) % n + n) % n;
      return { off: off, idx: idx, item: items[idx] };
    });
    var cells = spots.map(function (s) {
      var center = s.off === 0;
      var scale = center ? "1" : "0.68";
      var bounce = center && bounceNow ? " is-bounce" : "";
      var left = "calc(50% + " + (s.off * SLOT - SLOT / 2) + "px)";
      return '<button type="button" class="car-item" data-go data-off="' + s.off + '" data-idx="' + s.idx +
        '" data-focus-key="car-item" aria-label="' + esc(s.item.aria) + '" aria-current="' + (center ? "true" : "false") +
        '" style="left:' + left + '"><span class="car-art' + bounce + '" style="transform:scale(' + scale + ')">' +
        s.item.art + "</span></button>";
    }).join("");
    var labels = spots.map(function (s) {
      var center = s.off === 0;
      var left = "calc(50% + " + (s.off * SLOT - SLOT / 2) + "px)";
      var text = esc(s.item.label) + (s.item.picked ? " ✓" : "");
      return '<div class="car-label' + (center ? " is-center" : "") + '" data-off="' + s.off + '" style="left:' + left + '">' + text + "</div>";
    }).join("");
    bounceNow = false;
    return '<div class="carousel" data-carousel tabindex="0" data-focus-key="carousel" role="group" aria-label="' +
      esc(label) + '"><div class="car-frame" aria-hidden="true"></div>' + cells + labels + "</div>";
  }

  function actionsHtml() {
    if (S.step === 4) {
      var main = S.connected
        ? '<button type="button" class="btn btn-ghost" data-action="disconnect" data-focus-key="disconnect">Disconnect</button>'
        : '<button type="button" class="btn btn-primary" data-action="connect" data-focus-key="connect">Connect Spotify</button>';
      var customClass = S.connected ? "btn btn-primary" : "btn btn-ghost";
      return '<div class="actions">' + main +
        '<button type="button" class="' + customClass + '" data-action="customize" data-focus-key="customize">Customize</button></div>' +
        '<p class="legal" aria-hidden="' + (showLegal() ? "false" : "true") + '">Powered by Spotify</p>' +
        '<div class="fresh-row"><button type="button" class="text-btn" data-action="start-fresh">' +
        (S.freshArmed ? "Really reset?" : "Start fresh") + "</button></div>";
    }
    var left = "";
    if (S.step === 0 && S.customizing) {
      left = '<button type="button" class="btn btn-ghost" data-action="back-player" data-focus-key="back">Back to player</button>';
    } else if (S.step > 0) {
      left = '<button type="button" class="btn btn-ghost" data-action="back" data-focus-key="back">Back</button>';
    }
    var rightLabel = S.step === 3 ? (S.customizing ? "Done" : "Next") : "Next";
    return '<div class="actions">' + left +
      '<button type="button" class="btn btn-primary" data-action="next" data-focus-key="next">' + rightLabel + "</button></div>";
  }

  function phoneBar() {
    return '<div class="phone-bar" aria-hidden="true"><span class="bars"><i></i><i></i><i></i><i></i></span><span class="pill"></span></div>';
  }

  function pickShell(title, hint, extra, carousel) {
    return '<div class="shell pick-shell"><section class="pick" aria-label="' + esc(title) + '">' +
      phoneBar() +
      '<div class="pick-mid"><h1 class="pick-title" tabindex="-1">' + esc(title) + "</h1>" +
      '<p class="hint">' + esc(hint) + "</p>" + (extra || "") + "</div>" +
      (carousel || "") +
      "</section>" + actionsHtml() + "</div>";
  }

  function colorItems() {
    return COLORS.map(function (c, i) {
      var art = '<div class="mini' + (c.dark ? " is-dark" : "") + '" style="--pod-color:' + c.hex + '">' +
        '<div class="mini-screen"></div><div class="mini-wheel"><div class="mini-center"></div></div></div>';
      return { label: c.name, aria: c.name + (i === S.colorIdx ? ", selected" : ""), art: art, picked: false };
    });
  }

  function stickerItems() {
    return STICKER_CHOICES.map(function (s) {
      var on = S.stickers.some(function (st) { return st.e === s.e; });
      var art = '<span class="stk-art' + (on ? " is-on" : "") + '">' + s.e +
        (on ? '<span class="stk-check" aria-hidden="true">✓</span>' : "") + "</span>";
      return {
        label: s.n,
        aria: "Add " + s.n + " sticker" + (on ? ", already on the player" : ""),
        art: art,
        picked: on,
      };
    });
  }

  function themeItems() {
    var cName = color().name;
    return THEMES.map(function (t, i) {
      var border = t.border.replace("2px", "1px");
      return {
        label: t.name,
        aria: t.name + " theme on " + cName + (i === S.themeIdx ? ", selected" : ""),
        art: tinyPlayer(t.bg, border),
        picked: false,
      };
    });
  }

  function view() {
    if (S.step === 0) {
      return pickShell(
        "Pick your color!",
        "Swipe the row, or tap a color.",
        "",
        carouselHtml("Colors", colorItems(), S.colorIdx)
      );
    }
    if (S.step === 1) {
      var extra = podHtml("preview") +
        '<div class="sticker-tools"><span class="sticker-count">' + S.stickers.length + " / " + MAX_STICKERS +
        ' stickers</span><button type="button" class="tiny-btn" data-action="clear-stickers"' +
        (S.stickers.length ? "" : " disabled") + ">Clear</button></div>" +
        '<p class="notice" role="status">' + esc(S.notice) + "</p>";
      return pickShell(
        "Pick your stickers!",
        "Tap the big sticker to add it. Tap one on the player to peel it off.",
        extra,
        carouselHtml("Stickers", stickerItems(), S.stickerIdx)
      );
    }
    if (S.step === 2) {
      return pickShell(
        "Pick your theme!",
        "Swipe the row, or tap a theme.",
        "",
        carouselHtml("Themes", themeItems(), S.themeIdx)
      );
    }
    if (S.step === 3) {
      var eng = '<label class="sr-only" for="engrave">Engraving text</label>' +
        '<input id="engrave" class="engrave-input" type="text" maxlength="' + MAX_ENGRAVE +
        '" autocomplete="off" enterkeyhint="done" aria-describedby="engrave-count" placeholder="Your name or quote" value="' +
        esc(S.engraving) + '">' +
        '<div class="engrave-count" id="engrave-count" data-engrave-count>' + S.engraving.length + " / " + MAX_ENGRAVE + "</div>" +
        podHtml("preview");
      return pickShell(
        "Engrave it!",
        "Type a name or a short quote. You can leave it blank.",
        eng,
        ""
      );
    }
    var pill = S.connected
      ? '<p class="mode-pill is-on">Connected</p>'
      : '<p class="mode-pill">Demo mode</p>';
    playerPill = pill;
    return '<div class="shell player-shell"><div class="player-stage">' + podHtml("player") + "</div></div>";
  }

  var playerPill = "";
  function toolbarHtml() {
    return '<div class="pod-toolbar"><h1 class="player-heading" tabindex="-1">Quinn\'s Pod</h1>' + playerPill + "</div>";
  }

  function render(opts) {
    document.body.classList.toggle("is-player", S.step === 4);
    document.body.classList.toggle("is-picking", S.step !== 4);
    paintBody();
    app.innerHTML = view() + '<p id="np-live" class="sr-only" aria-live="polite"></p>';
    if (typeof maybeShowTip === "function") maybeShowTip();
    var live = document.getElementById("np-live");
    if (live && S.step === 4) live.textContent = announcement();
    bindCarousel();
    updateCoverGlow();
    if (opts && opts.focus && keyboardNav) {
      var el = document.querySelector(opts.focus);
      if (el) el.focus();
    }
  }

  function paintProgress() {
    var bar = document.querySelector(".progress-fill");
    if (!bar) return;
    var times = currentTimes();
    var pct = times.dur > 0 ? Math.min(100, (times.elapsed / times.dur) * 100) : 0;
    bar.style.width = pct + "%";
    var a = document.querySelector(".time-elapsed");
    var b = document.querySelector(".time-total");
    if (a) a.textContent = fmt(times.elapsed);
    if (b) b.textContent = fmt(times.dur);
  }

  function paintPlayIcon() {
    var btn = document.querySelector(".wheel-center");
    if (!btn) return;
    var playing = playingNow();
    btn.setAttribute("aria-label", playing ? "Pause" : "Play");
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    var play = btn.querySelector(".icon-play");
    var pause = btn.querySelector(".icon-pause");
    if (play) play.hidden = playing;
    if (pause) pause.hidden = !playing;
  }

  function paintStatus() {
    var el = document.querySelector(".status-line");
    if (!el) return;
    el.textContent = statusText();
    el.classList.toggle("is-warn", !!S.warn);
    var live = document.getElementById("np-live");
    if (live) live.textContent = announcement();
  }

  function currentKind() {
    if (S.step === 0) return "color";
    if (S.step === 1) return "sticker";
    if (S.step === 2) return "theme";
    return "";
  }

  function currentIndex() {
    if (S.step === 0) return S.colorIdx;
    if (S.step === 1) return S.stickerIdx;
    return S.themeIdx;
  }

  function countFor(kind) {
    if (kind === "color") return COLORS.length;
    if (kind === "sticker") return STICKER_CHOICES.length;
    return THEMES.length;
  }

  function goToIndex(kind, index) {
    var n = countFor(kind);
    var target = ((index % n) + n) % n;
    var cur = kind === "color" ? S.colorIdx : kind === "sticker" ? S.stickerIdx : S.themeIdx;
    if (target === cur) return;
    if (kind === "color") S.colorIdx = target;
    else if (kind === "sticker") S.stickerIdx = target;
    else S.themeIdx = target;
    bounceNow = true;
    var pitch = kind === "color" ? 1500 : kind === "sticker" ? 1200 : 1300;
    playTick(pitch);
    buzz();
    savePod();
    render({ focus: "[data-carousel]" });
  }

  function goBy(delta) {
    var kind = currentKind();
    if (!kind) return;
    goToIndex(kind, currentIndex() + delta);
  }

  function bindCarousel() {
    var car = document.querySelector("[data-carousel]");
    if (!car) return;
    var down = false;
    var startX = 0;
    var dragX = 0;

    function place(px) {
      var nodes = car.querySelectorAll("[data-off]");
      for (var i = 0; i < nodes.length; i++) {
        var off = Number(nodes[i].getAttribute("data-off"));
        nodes[i].style.left = "calc(50% + " + (off * SLOT - SLOT / 2 + px) + "px)";
      }
    }

    car.addEventListener("pointerdown", function (e) {
      if (e.button && e.button !== 0) return;
      down = true;
      startX = e.clientX;
      dragX = 0;
      car.classList.add("is-dragging");
      try { car.setPointerCapture(e.pointerId); } catch (err) {}
    });
    car.addEventListener("pointermove", function (e) {
      if (!down) return;
      dragX = e.clientX - startX;
      place(dragX);
    });
    function end() {
      if (!down) return;
      down = false;
      car.classList.remove("is-dragging");
      var dx = dragX;
      dragX = 0;
      var steps = Math.round(-dx / SLOT);
      var swiped = Math.abs(dx) > 8;
      car.dataset.swiped = swiped ? "1" : "0";
      if (Math.abs(dx) >= 36 && steps !== 0) goBy(steps);
      else if (dx <= -36) goBy(1);
      else if (dx >= 36) goBy(-1);
      else place(0);
    }
    car.addEventListener("pointerup", end);
    car.addEventListener("pointercancel", end);
    car.addEventListener("click", function (e) {
      if (car.dataset.swiped === "1") {
        e.preventDefault();
        e.stopPropagation();
        car.dataset.swiped = "0";
        return;
      }
      var btn = e.target.closest("[data-go]");
      if (!btn || !car.contains(btn)) return;
      var off = Number(btn.getAttribute("data-off"));
      if (off === 0) {
        if (S.step === 1) addSticker();
      } else {
        goToIndex(currentKind(), Number(btn.getAttribute("data-idx")));
      }
    });
    car.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goBy(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goBy(-1); }
    });
  }

  function addSticker() {
    if (S.stickers.length >= MAX_STICKERS) {
      S.notice = "The front is full. Tap a sticker on the player to peel it off.";
      playTick(500);
      render({ focus: "[data-carousel]" });
      return;
    }
    var choice = STICKER_CHOICES[S.stickerIdx];
    var used = {};
    S.stickers.forEach(function (s) { used[s.slot] = true; });
    var slot = 0;
    while (used[slot]) slot++;
    S.stickers.push({
      id: S.nextStickerId++,
      e: choice.e,
      slot: slot,
      rot: Math.round(Math.random() * 30 - 15),
    });
    S.notice = "";
    playTick(1100);
    buzz();
    savePod();
    render({ focus: "[data-carousel]" });
  }

  function removeSticker(id) {
    S.stickers = S.stickers.filter(function (s) { return s.id !== id; });
    S.notice = "";
    playTick(700);
    savePod();
    render();
  }

  function clearStickers() {
    if (!S.stickers.length) return;
    S.stickers = [];
    S.notice = "";
    playTick(600);
    savePod();
    render();
  }

  function goNext() {
    S.freshArmed = false;
    if (S.step < 3) {
      S.step += 1;
      S.notice = "";
      savePod();
      render({ focus: ".pick-title" });
      return;
    }
    if (!S.done) {
      S.demoIndex = 0;
      S.demoElapsed = 0;
      S.demoPlaying = true;
    }
    S.done = true;
    S.customizing = false;
    S.step = 4;
    savePod();
    render({ focus: ".player-heading" });
    syncPolling();
  }

  function goBack() {
    if (S.step <= 0 || S.step > 3) return;
    S.step -= 1;
    S.notice = "";
    savePod();
    render({ focus: ".pick-title" });
  }

  function openCustomize() {
    S.freshArmed = false;
    S.customizing = true;
    S.notice = "";
    S.step = 0;
    playTick(1200);
    stopPolling();
    savePod();
    render({ focus: ".pick-title" });
  }

  function backToPlayer() {
    S.customizing = false;
    S.step = 4;
    savePod();
    render({ focus: ".player-heading" });
    syncPolling();
  }

  function startFresh() {
    if (!S.freshArmed) {
      S.freshArmed = true;
      render();
      return;
    }
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    S.colorIdx = 0;
    S.themeIdx = 0;
    S.stickerIdx = 0;
    S.stickers = [];
    S.nextStickerId = 1;
    S.engraving = "";
    S.done = false;
    S.customizing = false;
    S.freshArmed = false;
    S.notice = "";
    S.demoIndex = 0;
    S.demoElapsed = 0;
    S.demoPlaying = true;
    S.step = 0;
    stopPolling();
    render({ focus: ".pick-title" });
  }

  function demoTransport(dir) {
    var n = DEMOS.length;
    if (dir === "toggle") {
      S.demoPlaying = !S.demoPlaying;
      paintPlayIcon();
      var live = document.getElementById("np-live");
      if (live) live.textContent = announcement();
      return;
    }
    if (dir === "next") {
      S.demoIndex = (S.demoIndex + 1) % n;
      S.demoElapsed = 0;
    } else if (dir === "prev") {
      if (S.demoElapsed > 3) S.demoElapsed = 0;
      else {
        S.demoIndex = (S.demoIndex - 1 + n) % n;
        S.demoElapsed = 0;
      }
    }
    render();
  }

  function chooseDelay(result) {
    if (result && result.rateLimited) {
      slowLeft = 3;
      var ra = Math.max(1, Number(result.retryAfter) || 12) * 1000;
      return Math.max(POLL_SLOW_MS, ra);
    }
    if (result && result.network) return POLL_NET_MS;
    if (result && result.ok === false && result.message === "Can't reach Spotify right now") return POLL_NET_MS;
    if (slowLeft > 0) {
      slowLeft--;
      return POLL_SLOW_MS;
    }
    return POLL_MS;
  }

  function stopPolling() {
    pollOn = false;
    session++;
    clearTimeout(pollTimer);
  }

  function schedule(ms, token) {
    clearTimeout(pollTimer);
    pollTimer = setTimeout(function () { poll(token); }, ms);
  }

  function poll(token) {
    if (!pollOn || token !== session) return;
    if (document.hidden || S.step !== 4 || !S.connected) return;
    if (polling) { pollAgain = true; return; }
    polling = true;
    PodSpotify.getCurrentlyPlaying().then(function (result) {
      return result;
    }).catch(function () {
      return { ok: false, network: true, message: "Can't reach Spotify right now" };
    }).then(function (result) {
      polling = false;
      if (!pollOn || token !== session) return;
      applySpotify(result);
      if (pollAgain) {
        pollAgain = false;
        poll(token);
        return;
      }
      if (!pollOn || token !== session) return;
      if (document.hidden || S.step !== 4 || !S.connected) return;
      schedule(chooseDelay(result), token);
    });
  }

  function startPolling() {
    if (!S.connected || S.step !== 4) return;
    pollOn = true;
    var token = ++session;
    clearTimeout(pollTimer);
    poll(token);
  }

  function syncPolling() {
    if (S.connected && S.step === 4 && !document.hidden) startPolling();
    else stopPolling();
  }

  function applySpotify(result) {
    if (!result) return;
    if (!result.ok) {
      if (result.needsSignIn) {
        S.connected = false;
        S.spotifyTrack = null;
        S.status = "Sign in again";
        S.warn = true;
        stopPolling();
        render();
        return;
      }
      S.status = result.message || "Can't reach Spotify right now";
      S.warn = true;
      paintStatus();
      return;
    }
    if (result.empty || result.unsupported) {
      var msg = result.message || "Start a song in Spotify first";
      var changed = !!S.spotifyTrack || S.status !== msg;
      S.spotifyTrack = null;
      S.isPlaying = false;
      S.status = msg;
      S.warn = true;
      if (changed) render();
      else paintStatus();
      return;
    }
    var t = result.track;
    var same = S.spotifyTrack && S.spotifyTrack.key === t.key;
    S.spotifyTrack = t;
    S.progressMs = t.progressMs;
    S.durationMs = t.durationMs;
    S.isPlaying = t.isPlaying;
    S.progressAt = performance.now();
    var hadError = S.warn || !!S.status;
    S.status = "";
    S.warn = false;
    if (!same || hadError) render();
    else {
      paintProgress();
      paintPlayIcon();
    }
  }

  function releaseTransport() {
    setTimeout(function () { transportLock = false; }, 450);
  }

  function onTransport(dir) {
    if (transportLock) return;
    transportLock = true;
    if (S.freshArmed) {
      S.freshArmed = false;
      var freshBtn = document.querySelector("[data-action='start-fresh']");
      if (freshBtn) freshBtn.textContent = "Start fresh";
    }
    buzz();
    playTick(980);
    if (!S.connected) {
      demoTransport(dir);
      releaseTransport();
      return;
    }
    var wasPlaying = !!S.isPlaying;
    if (dir === "toggle") {
      S.isPlaying = !wasPlaying;
      S.progressMs = currentSpotifyMs();
      S.progressAt = performance.now();
      paintPlayIcon();
    }
    clearTimeout(pollTimer);
    PodSpotify.transport(dir, wasPlaying).then(function (result) {
      return result;
    }).catch(function () {
      return { ok: false, network: true, message: "Can't reach Spotify right now" };
    }).then(function (result) {
      var followWait = 600;
      if (!result.ok) {
        if (dir === "toggle") {
          S.isPlaying = wasPlaying;
          S.progressAt = performance.now();
          paintPlayIcon();
        }
        S.status = result.message || "Can't reach Spotify right now";
        S.warn = true;
        if (result.rateLimited) {
          slowLeft = 3;
          followWait = Math.max(600, (Number(result.retryAfter) || 12) * 1000);
        }
        if (result.needsSignIn) {
          S.connected = false;
          S.spotifyTrack = null;
          stopPolling();
          render();
          releaseTransport();
          return;
        }
        paintStatus();
      } else if (S.warn) {
        S.status = "";
        S.warn = false;
        paintStatus();
      }
      // Give Spotify a moment, then read the player again.
      setTimeout(function () {
        if (S.connected && S.step === 4 && !document.hidden) {
          if (!pollOn) startPolling();
          else poll(session);
        }
      }, followWait);
      releaseTransport();
    });
  }

  function onConnect() {
    S.freshArmed = false;
    if (!window.PodSpotify || PodSpotify.isPlaceholder()) {
      S.status = SETUP_MSG;
      S.warn = true;
      render();
      return;
    }
    PodSpotify.beginLogin().then(function (res) {
      if (res && res.ok === false) {
        S.status = res.reason === "setup" ? SETUP_MSG : "Can't reach Spotify right now";
        S.warn = true;
        render();
      }
    });
  }

  function onDisconnect() {
    PodSpotify.disconnect();
    S.connected = false;
    S.spotifyTrack = null;
    S.status = "";
    S.warn = false;
    S.freshArmed = false;
    stopPolling();
    render();
  }

  function paintEngraving() {
    var text = S.engraving.trim();
    var top = document.querySelector(".pod.is-preview .pod-top");
    if (top) {
      top.replaceChildren();
      if (text) {
        var span = document.createElement("span");
        span.className = "engraving";
        span.textContent = text;
        top.appendChild(span);
      } else if (!S.stickers.length) {
        var brand = document.createElement("span");
        brand.className = "brand";
        brand.textContent = "QUINN'S POD";
        top.appendChild(brand);
      }
    }
    var count = document.querySelector("[data-engrave-count]");
    if (count) count.textContent = S.engraving.length + " / " + MAX_ENGRAVE;
  }

  function onAppClick(e) {
    var btn = e.target.closest("[data-action]");
    if (!btn || !app.contains(btn) || btn.disabled) return;
    var action = btn.getAttribute("data-action");
    if (action === "next") goNext();
    else if (action === "back") goBack();
    else if (action === "back-player") backToPlayer();
    else if (action === "customize") openCustomize();
    else if (action === "start-fresh") startFresh();
    else if (action === "connect") onConnect();
    else if (action === "disconnect") onDisconnect();
    else if (action === "clear-stickers") clearStickers();
    else if (action === "remove-sticker") removeSticker(Number(btn.getAttribute("data-id")));
    else if (action === "transport") onTransport(btn.getAttribute("data-dir"));
  }

  function onTick() {
    var now = performance.now();
    var dt = Math.min(1, (now - lastTick) / 1000);
    lastTick = now;
    if (document.hidden || S.step !== 4) return;
    if (S.connected) {
      if (S.spotifyTrack && S.isPlaying) paintProgress();
      return;
    }
    if (!S.demoPlaying) return;
    S.demoElapsed += dt;
    if (S.demoElapsed >= demoSong().dur) {
      S.demoIndex = (S.demoIndex + 1) % DEMOS.length;
      S.demoElapsed = 0;
      render();
      return;
    }
    paintProgress();
  }

  function boot() {
    loadPod();
    lastTick = performance.now();
    render();
    if (typeof maybeShowTip === "function") maybeShowTip();
    PodSpotify.finishRedirect().then(function (auth) {
      if (auth && auth.handled) {
        S.step = 4;
        S.done = true;
        S.customizing = false;
        if (auth.ok) {
          S.connected = true;
          S.status = "Checking Spotify…";
          S.warn = false;
        } else {
          S.connected = false;
          S.status = auth.message || "Sign in again";
          S.warn = true;
        }
        savePod();
      } else if (PodSpotify.hasSession()) {
        S.connected = true;
        if (S.step === 4 && !S.status) {
          S.status = "Checking Spotify…";
          S.warn = false;
        }
      }
      render();
      syncPolling();
    }).catch(function () {
      S.status = "Can't reach Spotify right now";
      S.warn = true;
      render();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        clearTimeout(pollTimer);
        lastTick = performance.now();
        return;
      }
      lastTick = performance.now();
      if (S.connected && S.step === 4) {
        if (!pollOn) startPolling();
        else poll(session);
      }
    });

    window.addEventListener("storage", function (e) {
      if (!e.key || e.key.indexOf("quinns-pod-spotify") === -1) return;
      var was = S.connected;
      S.connected = PodSpotify.hasSession();
      if (!S.connected) {
        S.spotifyTrack = null;
        stopPolling();
      }
      if (was !== S.connected) render();
      syncPolling();
    });

    setInterval(onTick, 250);
  }

  document.addEventListener("keydown", function (e) {
    var key = e.key || "";
    if (key === "Tab" || key.indexOf("Arrow") === 0 || key === "Enter" || key === " ") keyboardNav = true;
  }, true);
  document.addEventListener("pointerdown", function () {
  keyboardNav = false;
  lastPointerAt = Date.now();
}, true);

  app.addEventListener("click", onAppClick);
  app.addEventListener("input", function (e) {
    if (!e.target || e.target.id !== "engrave") return;
    S.engraving = cleanEngraving(e.target.value);
    if (e.target.value !== S.engraving) e.target.value = S.engraving;
    paintEngraving();
    savePod();
  });
  app.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.id === "engrave") {
      e.preventDefault();
      goNext();
    }
  });
  app.addEventListener("pointerdown", function (e) {
    var btn = e.target.closest(".wheel-btn");
    if (!btn) return;
    btn.classList.add("is-pressed");
  });
  function clearPressed() {
    var pressed = document.querySelectorAll(".wheel-btn.is-pressed");
    for (var i = 0; i < pressed.length; i++) pressed[i].classList.remove("is-pressed");
  }
  app.addEventListener("pointerup", clearPressed);
  app.addEventListener("pointercancel", clearPressed);
  app.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || !img.classList || !img.classList.contains("cover")) return;
    var wrap = img.parentNode;
    if (!wrap) return;
    wrap.replaceChildren();
    wrap.insertAdjacentHTML("afterbegin", demoCover({ title: "Music", artist: "", bg: "#d7dde6", fg: "#ffffff", ink: "#334" }, 0));
  }, true);

  // Paint the whole page in the pod's body color (or the theme on the theme step).
  function paintBody() {
    var c = color();
    var bg = c.hex;
    var dark = !!c.dark;
    if (S.step === 2) {
      var t = theme();
      bg = t.bg;
      dark = !!t.darkScreen;
    }
    document.body.style.setProperty("--body-bg", bg);
    document.body.classList.toggle("body-dark", dark);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", c.hex);
  }

  // One-time tip: add to the home screen for full-screen mode.
  var TIP_KEY = "quinns-pod-homescreen-tip";
  function maybeShowTip() {
    if (document.querySelector(".hs-tip")) return;
    var standalone = false;
    try {
      standalone = window.navigator.standalone === true ||
        (window.matchMedia && window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches);
    } catch (e) {}
    var seen = false;
    try { seen = localStorage.getItem(TIP_KEY) === "1"; } catch (e) {}
    if (standalone || seen) return;
    var tip = document.createElement("div");
    tip.className = "hs-tip";
    tip.setAttribute("role", "status");
    tip.innerHTML = '<span>Add to Home Screen for full-screen mode.</span><button type="button">Got it</button>';
    tip.querySelector("button").addEventListener("click", function () {
      try { localStorage.setItem(TIP_KEY, "1"); } catch (e) {}
      tip.remove();
    });
    document.body.appendChild(tip);
  }

  // No pinch zoom or double-tap zoom on the wheel (tap buttons still work).
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (name) {
    document.addEventListener(name, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener("touchmove", function (e) {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  // Double-tap zoom is off via touch-action: manipulation, so fast repeat taps still skip.


  // ---------- album-color glow around the cover ----------
  // Samples the cover on a tiny canvas, picks a vivid color, and shows it
  // as a soft glow behind the cover. Cached per image. Never throws.
  var glowCache = {};
  var glowToken = 0;
  var lastGlow = "";

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var l = (max + min) / 2, h = 0, sat = 0;
    if (max !== min) {
      var d = max - min;
      sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, sat, l];
  }

  function dominantColor(data) {
    try {
      var buckets = {};
      var best = null;
      for (var i = 0; i < data.length; i += 4) {
        var r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 128) continue;
        var hsl = rgbToHsl(r, g, b);
        var sat = hsl[1], l = hsl[2];
        if (l < 0.12 || l > 0.9 || sat < 0.22) continue; // skip near-black, near-white, gray
        var key = Math.floor(hsl[0] * 12) + ":" + (l < 0.5 ? 0 : 1);
        var bk = buckets[key] || (buckets[key] = { n: 0, r: 0, g: 0, b: 0, score: 0 });
        bk.n++; bk.r += r; bk.g += g; bk.b += b;
        bk.score += sat * (1 - Math.abs(l - 0.5));
        if (!best || bk.score > best.score) best = bk;
      }
      if (!best) return null;
      return [Math.round(best.r / best.n), Math.round(best.g / best.n), Math.round(best.b / best.n)];
    } catch (e) {
      return null;
    }
  }

  function sampleImage(img) {
    try {
      var c = document.createElement("canvas");
      c.width = 32; c.height = 32;
      var ctx = c.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, 32, 32);
      return dominantColor(ctx.getImageData(0, 0, 32, 32).data);
    } catch (e) {
      return null; // tainted canvas / CORS
    }
  }

  function themeGlow() {
    var accent = "";
    try { accent = theme().accent || ""; } catch (e) {}
    return accent ? accent : "#8a8f99";
  }

  function applyGlow(wrap, color) {
    if (!wrap) return;
    var value = color || themeGlow();
    wrap.style.setProperty("--glow", value);
    wrap.classList.add("has-glow");
    lastGlow = value;
  }

  function updateCoverGlow() {
    try {
      if (S.step !== 4) return;
      var wrap = document.querySelector(".player-stage .cover-wrap");
      if (!wrap) return;
      var token = ++glowToken;
      // Keep the previous color while the new one is sampled, so it fades smoothly.
      if (lastGlow) { wrap.style.setProperty("--glow", lastGlow); wrap.classList.add("has-glow"); }
      var key, start;
      var pic = wrap.querySelector("img.cover");
      var svg = wrap.querySelector("svg.cover-svg");
      if (pic) {
        key = pic.getAttribute("src") || "";
        start = function (done) {
          var img = new Image();
          img.crossOrigin = "anonymous";
          img.referrerPolicy = "no-referrer";
          img.onload = function () { done(sampleImage(img)); };
          img.onerror = function () { done(null); };
          img.src = key;
        };
      } else if (svg) {
        key = "demo:" + S.demoIndex;
        start = function (done) {
          try {
            var clone = svg.cloneNode(true);
            clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            clone.setAttribute("width", "80");
            clone.setAttribute("height", "80");
            var text = new XMLSerializer().serializeToString(clone);
            var img = new Image();
            img.onload = function () { done(sampleImage(img)); };
            img.onerror = function () { done(null); };
            img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text);
          } catch (e) { done(null); }
        };
      } else {
        return;
      }
      if (Object.prototype.hasOwnProperty.call(glowCache, key)) {
        applyGlow(wrap, glowCache[key]);
        return;
      }
      start(function (rgb) {
        try {
          var color = rgb ? "rgb(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ")" : null;
          glowCache[key] = color;
          if (token !== glowToken) return;
          var w = document.querySelector(".player-stage .cover-wrap");
          applyGlow(w, color);
        } catch (e) {}
      });
    } catch (e) {}
  }

  if (!window.PodSpotify) {
    app.textContent = "This page didn't finish loading. Try refreshing.";
  } else {
    boot();
  }
})();
