# Online features: free Firebase setup (≈10 minutes, no credit card)

Sign-in, cloud save and the leaderboard use Firebase's free **Spark** plan.
Never add a billing account and you can never be charged: if the free daily
limits were ever hit, online features would pause until the next day while the
game keeps working offline.

Until you finish these steps the game runs exactly as before (no trophy button).

## 1. Create the project
1. Go to <https://console.firebase.google.com> and sign in with your Google account.
2. **Create a project** → give it a name (e.g. `a2i-game`) → you can turn **off** Google Analytics → **Create**.
3. It starts on the free **Spark** plan. If any screen offers "Upgrade" or asks for billing, skip it.

## 2. Turn on Google sign-in
1. Left menu → **Build → Authentication** → **Get started**.
2. **Sign-in method** tab → **Google** → **Enable** → choose a support email → **Save**.
3. **Settings** tab → **Authorized domains** → **Add domain** → add your live site, e.g. `your-game.vercel.app`
   (`localhost` is already there for local testing).

## 3. Create the database and paste the rules
1. Left menu → **Build → Firestore Database** → **Create database**.
2. Pick a location near you (it can't be changed later) → start in **production mode** → **Create**.
3. Open the **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules) → **Publish**.

## 4. Get the web config
1. Gear icon → **Project settings** → **General** → scroll to **Your apps** → click the **`</>`** (Web) icon.
2. Give it a nickname, leave "Firebase Hosting" **unticked**, → **Register app**.
3. You'll see a `firebaseConfig` block. You need four values: `apiKey`, `authDomain`, `projectId`, `appId`.

## 5. Put the values in the game
**Locally:** copy `.env.example` to `.env.local` and fill it in:

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=a2i-game.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=a2i-game
VITE_FIREBASE_APP_ID=1:1234567890:web:abc123
```

Restart `npm run dev`. A trophy appears in the panel → tap it → tap the Google button.

**On Vercel:** project → **Settings → Environment Variables** → add the same four
names and values (all environments) → **Deployments → Redeploy** (env vars are
baked in at build time).

These values are not secret (every Firebase web app ships them to the browser);
the security comes from the rules you published in step 3.

## How it behaves
- Playing without signing in works exactly as before (progress in this browser only).
- Signing in merges this browser's progress with your cloud save, so you can switch devices.
- The leaderboard ranks by levels solved, then by total solving time. It shows each
  player's **first name** from their Google account. Levels solved before your
  first sign-in count at a flat 60 seconds each.
- It is a *casual* board: the rules block obvious cheating, but because answers
  live in the game's code, a determined player could still fake a score.

## Free limits (Spark plan, roughly)
Firestore: 50,000 reads, 20,000 writes per day; 1 GiB stored. Each solved level
is 2 writes; opening the leaderboard is ~25–100 reads. Plenty for a hobby game.
