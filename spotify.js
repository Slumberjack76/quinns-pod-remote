/* Quinn's Pod — Spotify sign-in and player API.
   Runs in the browser. The math helpers also run in Node for tests.
   There is never a secret in this file. Sign-in uses PKCE. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (root) root.PodSpotify = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Exactly these three. Do not add email, profile, library, or playlists.
  var SCOPES = "user-read-currently-playing user-read-playback-state user-modify-playback-state";

  // Characters PKCE allows in a verifier (RFC 7636: unreserved).
  var UNRESERVED = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";

  var AUTHORIZE_URL = "https://accounts.spotify.com/authorize";
  var TOKEN_URL = "https://accounts.spotify.com/api/token";
  var API_ROOT = "https://api.spotify.com/v1";

  // Separate from the pod design (color, stickers, engraving).
  var KEYS = {
    tokens: "quinns-pod-spotify-tokens",
    verifier: "quinns-pod-pkce-verifier",
    state: "quinns-pod-oauth-state",
  };

  // Refresh a minute early so a poll doesn't fail on the exact expiry second.
  var REFRESH_SKEW_MS = 60 * 1000;

  var refreshing = null;

  function base64url(bytes) {
    var arr = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes;
    var str = "";
    for (var i = 0; i < arr.length; i++) str += String.fromCharCode(arr[i]);
    var b64;
    if (typeof btoa === "function") b64 = btoa(str);
    else b64 = Buffer.from(arr).toString("base64");
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  // Rejection sampling so every character is equally likely.
  function randomUnreserved(length) {
    var n = length | 0;
    if (n < 1) n = 1;
    var alphabet = UNRESERVED;
    var limit = 256 - (256 % alphabet.length);
    var out = new Array(n);
    var filled = 0;
    var buf = new Uint8Array(n);
    if (!crypto || !crypto.getRandomValues) {
      throw new Error("This browser can't make a random sign-in code.");
    }
    while (filled < n) {
      crypto.getRandomValues(buf);
      for (var i = 0; i < buf.length && filled < n; i++) {
        if (buf[i] < limit) out[filled++] = alphabet[buf[i] % alphabet.length];
      }
    }
    return out.join("");
  }

  function randomVerifier() {
    // Spotify wants 43–128 characters. 64 is comfortably inside that.
    return randomUnreserved(64);
  }

  function codeChallengeFromVerifier(verifier) {
    var data = new TextEncoder().encode(verifier);
    return crypto.subtle.digest("SHA-256", data).then(function (digest) {
      return base64url(new Uint8Array(digest));
    });
  }

  function buildAuthorizeUrl(opts) {
    var q = new URLSearchParams();
    q.set("client_id", opts.clientId);
    q.set("response_type", "code");
    q.set("redirect_uri", opts.redirectUri);
    q.set("code_challenge_method", "S256");
    q.set("code_challenge", opts.codeChallenge);
    q.set("state", opts.state);
    q.set("scope", SCOPES);
    return AUTHORIZE_URL + "?" + q.toString();
  }

  function isLocalHost(hostname) {
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  }

  function readConfig() {
    var cfg = (typeof window !== "undefined" && window.POD_CONFIG) || {};
    var clientId = String(cfg.CLIENT_ID || "").trim();
    var redirect = String(cfg.REDIRECT_URI || "").trim();
    // The flag is documented in config.js. It never rewrites a public site.
    if (cfg.USE_LOCAL_REDIRECT === true && typeof location !== "undefined" && isLocalHost(location.hostname)) {
      redirect = location.origin + location.pathname;
    }
    var placeholder = !clientId || clientId === "YOUR_SPOTIFY_CLIENT_ID_HERE";
    return { clientId: clientId, redirectUri: redirect, placeholder: placeholder };
  }

  function isPlaceholder() {
    return readConfig().placeholder;
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* private mode can block storage; sign-in just won't stick */
    }
  }

  function storageRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  function readTokens() {
    var raw = storageGet(KEYS.tokens);
    if (!raw) return null;
    try {
      var t = JSON.parse(raw);
      if (!t || typeof t.access_token !== "string") return null;
      return t;
    } catch (e) {
      return null;
    }
  }

  function clearAuth() {
    storageRemove(KEYS.tokens);
    storageRemove(KEYS.verifier);
    storageRemove(KEYS.state);
  }

  function disconnect() {
    clearAuth();
  }

  function hasSession() {
    var t = readTokens();
    if (!t) return false;
    if (typeof t.refresh_token === "string" && t.refresh_token) return true;
    if (t.access_token && Number(t.expires_at) > Date.now()) return true;
    clearAuth();
    return false;
  }

  function saveTokenResponse(data, previousRefresh) {
    if (!data || typeof data.access_token !== "string" || !data.access_token) {
      clearAuth();
      var bad = new Error("sign-in");
      bad.code = "sign-in";
      throw bad;
    }
    var expiresIn = Number(data.expires_in);
    var refresh = typeof data.refresh_token === "string" && data.refresh_token
      ? data.refresh_token
      : previousRefresh || "";
    var stored = {
      access_token: data.access_token,
      refresh_token: refresh,
      expires_at: Date.now() + (Number.isFinite(expiresIn) ? expiresIn : 3600) * 1000,
    };
    storageSet(KEYS.tokens, JSON.stringify(stored));
    return stored;
  }

  function safeEqual(a, b) {
    if (typeof a !== "string" || typeof b !== "string") return false;
    if (a.length !== b.length) return false;
    var diff = 0;
    for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  function cleanUrl() {
    try {
      var url = new URL(location.href);
      url.searchParams.delete("code");
      url.searchParams.delete("state");
      url.searchParams.delete("error");
      history.replaceState({}, "", url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function beginLogin() {
    var cfg = readConfig();
    if (cfg.placeholder || !cfg.redirectUri) {
      return Promise.resolve({ ok: false, reason: "setup" });
    }
    var verifier = randomVerifier();
    var state = randomUnreserved(32);
    return codeChallengeFromVerifier(verifier).then(function (challenge) {
      storageSet(KEYS.verifier, verifier);
      storageSet(KEYS.state, state);
      var url = buildAuthorizeUrl({
        clientId: cfg.clientId,
        redirectUri: cfg.redirectUri,
        codeChallenge: challenge,
        state: state,
      });
      location.assign(url);
      return { ok: true };
    }).catch(function () {
      storageRemove(KEYS.verifier);
      storageRemove(KEYS.state);
      return { ok: false, reason: "network" };
    });
  }

  function finishRedirect() {
    if (typeof location === "undefined" || typeof history === "undefined") {
      return Promise.resolve({ handled: false });
    }
    var params;
    try {
      params = new URLSearchParams(location.search);
    } catch (e) {
      return Promise.resolve({ handled: false });
    }
    var err = params.get("error");
    var code = params.get("code");
    var state = params.get("state");
    if (!err && !code) return Promise.resolve({ handled: false });

    var expected = storageGet(KEYS.state);
    var verifier = storageGet(KEYS.verifier);
    // One try only. Drop the temporary values either way.
    storageRemove(KEYS.state);
    storageRemove(KEYS.verifier);
    cleanUrl();

    if (err) {
      return Promise.resolve({
        handled: true,
        ok: false,
        message: err === "access_denied" ? "Sign-in was cancelled" : "Sign in again",
      });
    }
    if (!code || !verifier || !expected || !safeEqual(String(state || ""), expected)) {
      return Promise.resolve({ handled: true, ok: false, message: "Sign in again" });
    }

    var cfg = readConfig();
    var body = new URLSearchParams();
    body.set("grant_type", "authorization_code");
    body.set("code", code);
    body.set("redirect_uri", cfg.redirectUri);
    body.set("client_id", cfg.clientId);
    body.set("code_verifier", verifier);

    return fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
      credentials: "omit",
    }).then(function (res) {
      if (!res.ok) return { handled: true, ok: false, message: "Sign in again" };
      return res.json().then(function (data) {
        saveTokenResponse(data, "");
        return { handled: true, ok: true };
      });
    }).catch(function () {
      return { handled: true, ok: false, network: true, message: "Can't reach Spotify right now" };
    });
  }

  function actuallyRefresh() {
    var tokens = readTokens();
    if (!tokens || !tokens.refresh_token) {
      clearAuth();
      var missing = new Error("sign-in");
      missing.code = "sign-in";
      throw missing;
    }
    var cfg = readConfig();
    var body = new URLSearchParams();
    body.set("grant_type", "refresh_token");
    body.set("refresh_token", tokens.refresh_token);
    body.set("client_id", cfg.clientId);
    return fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
      credentials: "omit",
    }).then(function (res) {
      if (!res.ok) {
        clearAuth();
        var denied = new Error("sign-in");
        denied.code = "sign-in";
        throw denied;
      }
      return res.json().then(function (data) {
        return saveTokenResponse(data, tokens.refresh_token);
      });
    }).catch(function (err) {
      if (err && err.code === "sign-in") throw err;
      var net = new Error("network");
      net.code = "network";
      throw net;
    });
  }

  function forceRefresh() {
    if (!refreshing) {
      refreshing = Promise.resolve().then(actuallyRefresh).then(function (tokens) {
        refreshing = null;
        return tokens;
      }, function (err) {
        refreshing = null;
        throw err;
      });
    }
    return refreshing;
  }

  function getValidAccessToken() {
    var tokens = readTokens();
    if (!tokens) return Promise.resolve(null);
    if (tokens.access_token && Number(tokens.expires_at) - Date.now() > REFRESH_SKEW_MS) {
      return Promise.resolve(tokens.access_token);
    }
    return forceRefresh().then(function (fresh) {
      return fresh.access_token;
    });
  }

  function failNet() {
    return { ok: false, network: true, message: "Can't reach Spotify right now" };
  }

  function failSignIn() {
    return { ok: false, needsSignIn: true, message: "Sign in again" };
  }

  // Cap a wild Retry-After so the page can't sit silent for days.
  // Normal Spotify values (a few seconds) pass through unchanged.
  function parseRetryAfter(header) {
    if (!header) return 12;
    var seconds = Number(header);
    if (Number.isFinite(seconds)) return Math.max(1, Math.min(seconds, 600));
    var when = Date.parse(header);
    if (Number.isFinite(when)) {
      return Math.max(1, Math.min(600, Math.round((when - Date.now()) / 1000)));
    }
    return 12;
  }

  function readJson(res) {
    return res.json().then(function (data) {
      return data;
    }).catch(function () {
      return null;
    });
  }

  function isPremium(reason, message) {
    return /premium/i.test(String(reason || "") + " " + String(message || ""));
  }

  function api(method, path, allowRetry) {
    return getValidAccessToken().then(function (token) {
      if (!token) return failSignIn();
      return fetch(API_ROOT + path, {
        method: method,
        headers: { Authorization: "Bearer " + token },
        cache: "no-store",
        credentials: "omit",
      }).then(function (res) {
        if (res.status === 401) {
          if (!allowRetry) {
            return forceRefresh().then(function () {
              return api(method, path, true);
            }).catch(function (err) {
              if (err && err.code === "network") return failNet();
              return failSignIn();
            });
          }
          clearAuth();
          return failSignIn();
        }
        if (res.status === 429) {
          return {
            ok: false,
            status: 429,
            rateLimited: true,
            retryAfter: parseRetryAfter(res.headers.get("Retry-After")),
            message: "Spotify needs a breather, slowing down",
          };
        }
        if (res.status === 404 || res.status === 403) {
          return readJson(res).then(function (body) {
            var reason = (body && body.error && body.error.reason) || "";
            var message = (body && body.error && body.error.message) || "";
            if (res.status === 403 && isPremium(reason, message)) {
              return { ok: false, status: 403, reason: reason, message: "Needs Spotify Premium" };
            }
            // No active device, or the player command can't find one.
            if (res.status === 404 && (reason === "NO_ACTIVE_DEVICE" || method !== "GET")) {
              return { ok: false, status: 404, reason: reason, message: "Start a song in Spotify first" };
            }
            if (res.status === 404) {
              return { ok: true, empty: true, status: 404, message: "Start a song in Spotify first" };
            }
            return { ok: false, status: res.status, message: "Can't reach Spotify right now" };
          });
        }
        if (res.status === 204 || res.status === 202) {
          return { ok: true, status: res.status, noContent: true };
        }
        if (!res.ok) return { ok: false, status: res.status, message: "Can't reach Spotify right now" };
        return readJson(res).then(function (data) {
          return { ok: true, status: res.status, data: data };
        });
      });
    }).catch(function (err) {
      if (err && err.code === "sign-in") return failSignIn();
      return failNet();
    });
  }

  function safeHttpsUrl(url) {
    try {
      var u = new URL(url);
      if (u.protocol !== "https:") return "";
      return u.href;
    } catch (e) {
      return "";
    }
  }

  function safeOpenUrl(url) {
    try {
      var u = new URL(url);
      if (u.protocol !== "https:") return "";
      if (u.hostname !== "open.spotify.com") return "";
      return u.href;
    } catch (e) {
      return "";
    }
  }

  function pickCover(images) {
    if (!images || !images.length) return "";
    var best = null;
    var bestScore = Infinity;
    for (var i = 0; i < images.length; i++) {
      var img = images[i];
      if (!img || !img.url) continue;
      var score = Math.abs((img.width || 300) - 300);
      if (score < bestScore) {
        best = img;
        bestScore = score;
      }
    }
    return best ? safeHttpsUrl(best.url) : "";
  }

  function normalizeCurrentlyPlaying(data) {
    if (!data || !data.item) {
      return { ok: true, empty: true, message: "Start a song in Spotify first" };
    }
    var item = data.item;
    // Podcasts and other types are not handled as songs.
    if (item.type !== "track") {
      return {
        ok: true,
        unsupported: true,
        message: "That's not a song. Pick a track in Spotify.",
      };
    }
    var names = [];
    var artists = item.artists || [];
    for (var i = 0; i < artists.length; i++) {
      if (artists[i] && artists[i].name) names.push(artists[i].name);
    }
    var title = item.name || "Untitled";
    var artist = names.join(", ") || "Unknown artist";
    var cover = pickCover(item.album && item.album.images);
    var external = item.external_urls ? safeOpenUrl(item.external_urls.spotify) : "";
    return {
      ok: true,
      track: {
        title: title,
        artists: artist,
        durationMs: item.duration_ms || 0,
        progressMs: data.progress_ms || 0,
        isPlaying: !!data.is_playing,
        coverUrl: cover,
        externalUrl: external,
        key: title + "\n" + artist + "\n" + cover + "\n" + external,
      },
    };
  }

  function getCurrentlyPlaying() {
    return api("GET", "/me/player/currently-playing", false).then(function (result) {
      if (!result.ok) return result;
      if (result.noContent || result.empty || !result.data) {
        return { ok: true, empty: true, message: "Start a song in Spotify first" };
      }
      return normalizeCurrentlyPlaying(result.data);
    });
  }

  function transport(action, isPlaying) {
    var method = "POST";
    var path = "/me/player/next";
    if (action === "prev") {
      path = "/me/player/previous";
    } else if (action === "toggle") {
      method = "PUT";
      path = isPlaying ? "/me/player/pause" : "/me/player/play";
    } else if (action !== "next") {
      return Promise.resolve({ ok: false, message: "Can't reach Spotify right now" });
    }
    return api(method, path, false).then(function (result) {
      if (result.ok) return { ok: true, status: result.status };
      return result;
    });
  }

  return {
    SCOPES: SCOPES,
    UNRESERVED: UNRESERVED,
    base64url: base64url,
    randomVerifier: randomVerifier,
    codeChallengeFromVerifier: codeChallengeFromVerifier,
    buildAuthorizeUrl: buildAuthorizeUrl,
    isPlaceholder: isPlaceholder,
    hasSession: hasSession,
    beginLogin: beginLogin,
    finishRedirect: finishRedirect,
    disconnect: disconnect,
    getCurrentlyPlaying: getCurrentlyPlaying,
    transport: transport,
  };
});
