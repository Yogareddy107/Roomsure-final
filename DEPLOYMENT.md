# RoomSure Deployment Guide

## Quick Deploy to Vercel (Recommended)

### Prerequisites
1. GitHub account (fork or push this repo)
2. Vercel account (free at vercel.com)
3. Supabase account with your project
4. Google OAuth credentials

### Step 1: Set up Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create/select a project
3. Go to **APIs & Services → Credentials**
4. Create **OAuth 2.0 Client ID** (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3000` (local dev)
   - `https://your-domain.vercel.app` (replace with your Vercel domain)
   - `https://your-domain.vercel.app/auth/callback`
6. Copy **Client ID** and **Client Secret**

### Step 2: Configure Supabase
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Authentication → Providers → Google**
4. Click **Enable Google**
5. Paste Client ID and Client Secret from Google Cloud Console
6. Add redirect URLs:
   - `http://localhost:3000` (local dev)
   - `https://your-domain.vercel.app` (production)
7. Save

### Step 3: Deploy to Vercel
1. Push code to GitHub
2. Go to [Vercel](https://vercel.com) and sign in
3. Click **New Project** → Select your GitHub repo
4. Vercel auto-detects **Vite** framework ✓
5. Before deploying, go to **Settings → Environment Variables** and add:

| Variable Name | Value |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Your Google Client ID |
| `VITE_SUPABASE_URL` | https://ugqbutvminpbhyzecdht.supabase.co |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `GEMINI_API_KEY` | Your Google GenAI API key |

6. Click **Deploy**
7. Once complete, copy your Vercel URL (e.g., `https://roomsure-xyz.vercel.app`)

### Step 4: Update Google OAuth Redirect
1. Back to Google Cloud Console
2. Update authorized redirect URIs to include your actual Vercel URL
3. Save

### Step 5: Test in Production
- Visit your deployed app
- Test **Sign in with Google** → should work without "provider not enabled" error
- Browse listings, profiles, etc.

---

## Local Development

### Setup
```bash
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

### Build & Preview (test before deploy)
```bash
npm run build
npm run preview
```

---

## Environment Variables

See `.env.example` for all required variables:
- `VITE_GOOGLE_CLIENT_ID` — Google OAuth Client ID
- `VITE_SUPABASE_URL` — Your Supabase URL
- `VITE_SUPABASE_ANON_KEY` — Supabase anon public key
- `GEMINI_API_KEY` — Google GenAI API key (for chatbot)

---

## Troubleshooting

### "Unsupported provider: provider is not enabled"
- Google provider not enabled in Supabase
- Missing or incorrect Client Secret in Supabase
- **Fix:** Go to Supabase Auth → Providers → Google and enable with both Client ID + Secret

### "Redirect URI mismatch"
- Deployed URL doesn't match any authorized redirect URIs in Google Cloud Console
- **Fix:** Add exact Vercel URL (e.g., `https://your-app.vercel.app`) to Google OAuth app and Supabase provider

### Build fails on Vercel
- Missing environment variables
- **Fix:** Verify all vars are set in Vercel project settings

### Listings not loading
- Supabase URL/key mismatch
- Network error calling Supabase
- **Fix:** Check browser DevTools → Network/Console for Supabase errors; ensure anon key is correct

---

## Optional Enhancements

### Use Supabase CLI for local backend
```bash
npm install -g supabase
supabase start  # Starts local Postgres + auth
```

### Deploy to Netlify (Alternative)
1. Push to GitHub
2. Go to [Netlify](https://netlify.com) → **New site from Git**
3. Select repo and branch
4. Set build command: `npm run build`
5. Set publish directory: `dist`
6. Add environment variables in **Site settings → Environment**
7. Deploy

---

## CI/CD with GitHub Actions
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

---

For questions or issues, check the [Vite docs](https://vitejs.dev) or [Supabase docs](https://supabase.com/docs).
