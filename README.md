# Quinn's Pod

**Add to Home Screen for full-screen mode.** On iPhone: open the page in Safari, tap Share, then **Add to Home Screen**. On Android: open the browser menu and tap **Add to Home screen** or **Install app**. The icon then opens the pod with no browser bars.

A phone-friendly remote for Quinn. It controls whatever is already playing in the Spotify app. With no account, it plays pretend songs so the wheel still works (demo mode).

There is no secret in this project. Sign-in stays in the browser.

## 1. Register a Spotify app (an adult does this)

1. Open [the Spotify developer dashboard](https://developer.spotify.com/dashboard) and sign in.
2. Create an app. The name can be Quinn's Pod.
3. In the app settings, add this Redirect URI exactly, including the slash at the end:

   `https://slumberjack76.github.io/quinns-pod-remote/`

4. If the app is in development mode, add Quinn's Spotify account under User Management. Otherwise Spotify will refuse the sign-in.
5. Copy the Client ID. Spotify also shows a secret on that page. Leave the secret there. Do not paste it into any file.

The page asks only to see the current song, see the player, and pause, play, and skip. It does not ask for email, playlists, or the saved library.

## 2. Add the Client ID

Open `config.js`. Replace `YOUR_SPOTIFY_CLIENT_ID_HERE` with the Client ID. Leave the redirect address as it is for GitHub Pages.

Until that ID is filled in, **Connect Spotify** does not leave the page. It shows: "Setup needed: an adult needs to add the Spotify Client ID".

## 3. Try it on a computer

From this folder:

```bash
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/`

Demo mode works with no Client ID. Finish the color, sticker, theme, and engraving steps, then use the wheel.

To sign in from your computer, set `USE_LOCAL_REDIRECT` to `true` in `config.js` and add this Redirect URI in the Spotify dashboard:

`http://127.0.0.1:8765/`

The flag only changes the address when the page is opened on localhost. Set it back to `false` before GitHub Pages.

Check the sign-in math (no network, no account):

```bash
node tests/pkce.test.js
```

## 4. Put it on GitHub Pages later

1. Create a public repository named `quinns-pod-remote` on the account that matches the redirect address above.
2. Upload these files. Do not add a secret.
3. Turn on GitHub Pages from the main branch, root folder.
4. Open `https://slumberjack76.github.io/quinns-pod-remote/` on the phone and tap **Connect Spotify**.

Play a song in the Spotify app first, then use the wheel. Spotify Premium is required for pause, play, and skip.

## Notes

- Tokens stay in this browser's local storage. **Disconnect** clears them and returns to the pretend songs. Color, stickers, theme, and engraving stay.
- **Start fresh** clears the design only. Tap it twice so it isn't an accident.
- Song words are not part of this page, and there is no song store.
