# Idea Dump

Dump ideas fast by typing or talking. Gemini tidies each one into a title, a category and short points.

- `index.html`: the whole app (blueprint cyber-pop UI). Ideas save on the phone (localStorage).
- `api/tidy.js`: the one server bit. It calls Google Gemini to tidy an idea.
- `manifest.webmanifest`, `sw.js`, `icons/`: make it installable to the home screen and open offline.

## Launch it (about 10 minutes)

### 1. Get a Gemini API key
1. Go to https://aistudio.google.com/apikey and sign in with your Google account.
2. Click **Create API key** and copy it somewhere safe.
3. The free tier is plenty for one person dumping ideas. You only pay if you turn on billing.

### 2. Put it on Vercel
1. Go to https://vercel.com/signup and choose **Continue with GitHub**.
2. Click **Add New… → Project**, find **idea-dump** and click **Import**.
3. Open **Environment Variables** and add two:
   - `GEMINI_API_KEY` = the key from step 1
   - `APP_PASSCODE` = any word only you know (stops strangers using your key)
4. Click **Deploy**. In about a minute you get a link like `idea-dump-abc.vercel.app`.
5. Optional: **Settings → Domains** to pick a nicer name, like `ideadump-sylvy.vercel.app`.

### 3. Put it on your phone
- **iPhone (Safari)**: open the link → Share button → **Add to Home Screen**.
- **Android (Chrome)**: open the link → ⋮ menu → **Install app**.

The first time the app tidies an idea, the app asks for your passcode once. Allow the mic when it asks.

## Good to know
- Ideas live on the phone you use. A different phone or browser starts empty. Cross-device sync (Supabase) can be added later.
- Tidying uses `gemini-3.8-flash`. To use another Gemini model, add `GEMINI_MODEL` in Vercel and redeploy.
- If tidying ever fails, the app quietly keeps your words as they are.
- The mic uses the browser's own speech recognition: Chrome, Edge and Safari support it; Firefox does not, so the mic button hides there.
