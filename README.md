# Idea Dump

Dump ideas fast by typing or talking. Claude tidies each one into a title, a category and short points.

- `index.html`: the whole app (blueprint cyber-pop UI). Ideas save on the phone (localStorage).
- `api/tidy.js`: the one server bit. It calls Claude to tidy an idea.
- `manifest.webmanifest`, `sw.js`, `icons/`: make it installable to the home screen and open offline.

## Launch it (about 10 minutes)

### 1. Get a Claude API key
1. Go to https://console.anthropic.com and sign up (this is separate from your claude.ai login).
2. **Billing**: add a small credit, $5 is plenty to start.
3. **Limits**: set a monthly spend limit, for example $5, so it can never surprise you.
4. **API keys** → **Create key** → name it `idea-dump` → copy it somewhere safe. It starts with `sk-ant-`.

### 2. Put it on Vercel
1. Go to https://vercel.com/signup and choose **Continue with GitHub**.
2. Click **Add New… → Project**, find **idea-dump** and click **Import**.
3. Open **Environment Variables** and add two:
   - `ANTHROPIC_API_KEY` = the key from step 1
   - `APP_PASSCODE` = any word only you know (stops strangers using your key)
4. Click **Deploy**. In about a minute you get a link like `idea-dump-abc.vercel.app`.
5. Optional: **Settings → Domains** to pick a nicer name, like `ideadump-sylvy.vercel.app`.

### 3. Put it on your phone
- **iPhone (Safari)**: open the link → Share button → **Add to Home Screen**.
- **Android (Chrome)**: open the link → ⋮ menu → **Install app**.

The first time Claude tidies an idea, the app asks for your passcode once. Allow the mic when it asks.

## Good to know
- Ideas live on the phone you use. A different phone or browser starts empty. Cross-device sync (Supabase) can be added later.
- Each tidy costs well under a cent on Claude Opus 5.5. To make it cheaper, add `CLAUDE_MODEL` = `claude-haiku-5-5` in Vercel and redeploy.
- If Claude ever declines to tidy something, the app quietly keeps your words as they are.
- The mic uses the browser's own speech recognition: Chrome, Edge and Safari support it; Firefox does not, so the mic button hides there.
