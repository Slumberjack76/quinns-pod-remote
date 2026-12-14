/* PKCE checks for Quinn's Pod. No installs.
   Run from the project folder: node tests/pkce.test.js */
"use strict";

const assert = require("assert");
const path = require("path");
const spotify = require(path.join(__dirname, "..", "spotify.js"));

// RFC 7636 appendix B.
const RFC_VERIFIER = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const RFC_CHALLENGE = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

function main() {
  return spotify.codeChallengeFromVerifier(RFC_VERIFIER).then(function (challenge) {
    assert.strictEqual(challenge, RFC_CHALLENGE);
    assert.ok(!/[+/=]/.test(challenge), "challenge should be base64url");

    assert.strictEqual(spotify.base64url(Uint8Array.of(0xff)), "_w");
    const messy = spotify.base64url(Uint8Array.of(0xfb, 0xff, 0xbf));
    assert.ok(!messy.includes("+") && !messy.includes("/") && !messy.includes("="));

    assert.strictEqual(
      spotify.UNRESERVED,
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~"
    );

    const samples = new Set();
    for (let i = 0; i < 5; i++) {
      const v = spotify.randomVerifier();
      assert.ok(v.length >= 64, "verifier should be at least 64 characters");
      assert.ok(/^[A-Za-z0-9\-._~]+$/.test(v), "verifier should use only unreserved characters");
      samples.add(v);
    }
    assert.ok(samples.size > 1, "verifiers should not all be identical");

    assert.strictEqual(
      spotify.SCOPES,
      "user-read-currently-playing user-read-playback-state user-modify-playback-state"
    );
    assert.strictEqual(spotify.SCOPES.split(" ").length, 3);

    const url = spotify.buildAuthorizeUrl({
      clientId: "abc123",
      redirectUri: "https://example.com/callback",
      codeChallenge: challenge,
      state: "xyz",
      client_secret: "should-not-appear",
    });
    const parsed = new URL(url);
    assert.strictEqual(parsed.origin + parsed.pathname, "https://accounts.spotify.com/authorize");
    assert.strictEqual(parsed.searchParams.get("code_challenge_method"), "S256");
    assert.strictEqual(parsed.searchParams.get("response_type"), "code");
    assert.strictEqual(parsed.searchParams.get("code_challenge"), RFC_CHALLENGE);
    assert.strictEqual(parsed.searchParams.get("scope"), spotify.SCOPES);
    assert.ok(url.includes("code_challenge_method=S256"));
    assert.strictEqual(url.includes("client_secret"), false);
    assert.strictEqual(url.includes("should-not-appear"), false);
    assert.ok(![...parsed.searchParams.keys()].includes("client_secret"));

    console.log("All PKCE tests passed.");
  });
}

main().catch(function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
