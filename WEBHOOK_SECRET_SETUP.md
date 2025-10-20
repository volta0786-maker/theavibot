# How to Get and Set Webhook Secret

## Why You Need It

The webhook secret ensures that webhook requests to your app are actually coming from GitHub and not from a malicious source. **This is required for production.**

## Steps

### 1. Get or Generate the Secret from GitHub

1. Go to your GitHub App settings: https://github.com/settings/apps/ai-pr-reviewer-2
2. Scroll to the **"Webhook"** section
3. You'll see a message: **"There is currently a secret configured for this webhook"**
4. Click **"Change secret"**
5. You have two options:
   - **Option A**: Copy the existing secret (if you saved it when creating the app)
   - **Option B**: Generate a new secret:
     - Use a random string generator
     - Or run this in your terminal: `openssl rand -hex 32`
     - Paste it in the "Webhook secret" field
     - Click "Save changes"

### 2. Add to Local Environment (.env.local)

Add this line to your `.env.local` file:

```bash
GITHUB_WEBHOOK_SECRET=your_secret_here
```

### 3. Add to Vercel Environment Variables

1. Go to Vercel Dashboard: https://vercel.com/dashboard
2. Select your `theavibot` project
3. Go to **Settings** → **Environment Variables**
4. Add new variable:
   - **Name**: `GITHUB_WEBHOOK_SECRET`
   - **Value**: (paste the same secret from step 1)
   - **Environment**: Production (and Preview if needed)
5. Click **Save**

### 4. Redeploy

After adding the environment variable in Vercel:
- Go to **Deployments** tab
- Click the three dots on the latest deployment
- Click **Redeploy**

## Quick Command to Generate a Secret

Run this in PowerShell to generate a secure random secret:

```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
```

Or in Git Bash / WSL:

```bash
openssl rand -hex 32
```

## Verification

After setting up:

1. The webhook secret in GitHub App settings
2. `GITHUB_WEBHOOK_SECRET` in `.env.local` (for local testing)
3. `GITHUB_WEBHOOK_SECRET` in Vercel env vars (for production)
4. Redeployed the app

All three should have the **same value**.

## Security Note

⚠️ **Never commit the webhook secret to git!** It's already in `.gitignore` via `.env.local`.
