// === CONFIG: edit these two values after registering the Spotify developer app ===
window.POD_CONFIG = {
  CLIENT_ID: "de51969116564e9197425350efaf890d",
  REDIRECT_URI: "https://slumberjack76.github.io/quinns-pod-remote/",
};

// --------------------------------------------------------------------
// LOCAL TESTING ONLY. Leave this false for the real site.
//
// Set USE_LOCAL_REDIRECT to true only when an adult is trying the page
// on this computer. It takes effect ONLY if the page is opened from
// localhost or 127.0.0.1 (or ::1). Then Spotify is sent back to this
// exact page (origin + path, no query string) instead of REDIRECT_URI.
// On any other website the flag is ignored.
//
// The same address must be listed as a Redirect URI in the Spotify
// dashboard, for example: http://127.0.0.1:8765/
// Set the flag back to false before hosting on GitHub Pages.
// --------------------------------------------------------------------
window.POD_CONFIG.USE_LOCAL_REDIRECT = false;
