# 🚀 Complete GitHub App Setup Guide

This guide will walk you through creating a GitHub App so users can install your AI PR Reviewer with one click!

## Why GitHub App?

✅ **One-click installation** - Users just authorize and select repos  
✅ **Automatic token management** - No manual token creation  
✅ **Works on all repos** - Or user can choose specific ones  
✅ **Professional** - Appears in GitHub Marketplace  
✅ **Secure** - Per-installation tokens, automatic rotation  

## Prerequisites

- Deployed Next.js app (Vercel, AWS, etc.)
- OpenAI API key
- GitHub account

## Step 1: Create GitHub App

1. **Go to GitHub App creation page:**
   - Personal account: https://github.com/settings/apps/new
   - Organization: `https://github.com/organizations/YOUR_ORG/settings/apps/new`

2. **Fill in Basic Information:**
   ```
   GitHub App name: AI PR Reviewer
   Description: Automated code reviews powered by AI
   Homepage URL: https://your-app.vercel.app
   ```

3. **Callback URL (Important!):**
   ```
   https://your-app.vercel.app/api/auth/callback
   ```

4. **Setup URL (Optional):**
   ```
   https://your-app.vercel.app/dashboard
   ```

5. **Webhook Configuration:**
   ```
   ✅ Active
   Webhook URL: https://your-app.vercel.app/api/webhook
   Webhook secret: (generate with: openssl rand -hex 32)
   ```

6. **Permissions:**
   
   **Repository permissions:**
   - Contents: **Read-only** (to read code)
   - Pull requests: **Read and write** (to comment on PRs)
   - Issues: **Read and write** (for PR comments)
   - Metadata: **Read-only** (automatically selected)

   **Organization permissions:** None needed

   **Account permissions:** None needed

7. **Subscribe to events:**
   - ✅ Installation
   - ✅ Installation repositories
   - ✅ Issue comment
   - ✅ Pull request
   - ✅ Pull request review comment

8. **Where can this GitHub App be installed?**
   - Select: **Any account**

9. **Click "Create GitHub App"**

## Step 2: Get Your Credentials

After creating the app:

### 2.1 Get App ID
- Look at the top of your app's settings page
- You'll see: `App ID: 123456`
- Copy this number

### 2.2 Get Client ID and Secret
- Scroll down to "OAuth credentials" section
- **Client ID**: Copy this
- **Client secrets**: Click "Generate a new client secret"
  - ⚠️ Copy it immediately - you can't see it again!

### 2.3 Generate Private Key
- Scroll down to "Private keys" section
- Click "Generate a private key"
- Downloads a `.pem` file
- **Convert to environment variable format:**

```bash
# On Mac/Linux:
awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' your-app.pem

# On Windows (PowerShell):
(Get-Content your-app.pem -Raw) -replace "`r`n","\n"
```

- This gives you a single line with `\n` instead of actual newlines
- Copy this entire string

### 2.4 Get App Slug
- The slug is the URL-friendly name you chose
- It's in your app URL: `https://github.com/apps/YOUR-SLUG`
- Example: if name is "AI PR Reviewer", slug might be `ai-pr-reviewer`

## Step 3: Configure Environment Variables

Add these to your `.env.local` (development) and Vercel (production):

```env
# GitHub App Configuration
GITHUB_APP_ID=123456
GITHUB_APP_SLUG=ai-pr-reviewer
GITHUB_CLIENT_ID=Iv1.abc123def456
GITHUB_CLIENT_SECRET=your_secret_here
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nMIIE...\n-----END RSA PRIVATE KEY-----"

# OpenAI
OPENAI_API_KEY=sk-proj-xxxxx

# App URL
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app

# Optional: Webhook secret (same as you entered in GitHub App)
WEBHOOK_SECRET=your_webhook_secret_here
```

**⚠️ Important Notes:**
- Private key must be wrapped in quotes
- Use the converted single-line version with `\n`
- Don't commit `.env.local` to git!

## Step 4: Deploy to Vercel

### 4.1 Connect Repository
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Vercel auto-detects Next.js settings ✅

### 4.2 Add Environment Variables
1. Go to project Settings → Environment Variables
2. Add all variables from Step 3
3. Select all environments (Production, Preview, Development)
4. Click "Save"

### 4.3 Set up Vercel KV (Optional but Recommended)
1. Go to your project → Storage tab
2. Click "Create Database" → "KV"
3. Name it (e.g., "ai-pr-reviewer-kv")
4. Click "Create"
5. KV environment variables are added automatically! ✅

### 4.4 Deploy
1. Click "Deploy"
2. Wait for deployment to complete
3. Copy your deployment URL (e.g., `https://your-app.vercel.app`)

## Step 5: Update GitHub App URLs

⚠️ **Important:** Go back to your GitHub App settings and update:

1. **Homepage URL**: `https://your-app.vercel.app`
2. **Callback URL**: `https://your-app.vercel.app/api/auth/callback`
3. **Webhook URL**: `https://your-app.vercel.app/api/webhook`

Click "Save changes"

## Step 6: Test the Installation

### 6.1 Test OAuth Flow
1. Visit `https://your-app.vercel.app`
2. Click "Connect with GitHub"
3. Should redirect to GitHub for authorization
4. Should redirect back to `/dashboard`

### 6.2 Install on a Test Repository
1. Go to `https://github.com/apps/YOUR-SLUG`
2. Click "Install"
3. Select repositories
4. Click "Install"

### 6.3 Test PR Review
1. Open a pull request in your test repository
2. Wait 10-30 seconds
3. Bot should post:
   - Summary comment
   - Inline review comments (if issues found)

### 6.4 Test @mentions
1. Comment on the PR: `@ai-reviewer explain this code`
2. Bot should respond with an explanation

## Step 7: Verify Everything Works

✅ **Checklist:**
- [ ] OAuth login works
- [ ] Dashboard shows installation
- [ ] Opening PR triggers review
- [ ] Bot posts summary comment
- [ ] Bot posts review comments
- [ ] @mentions work
- [ ] Webhook health check returns "configured"

Visit: `https://your-app.vercel.app/api/webhook` to check status

## Troubleshooting

### "GitHub App not configured" error
- Check all environment variables are set
- Redeploy after adding variables
- Verify private key format (should have `\n` escapes)

### OAuth redirect fails
- Check callback URL matches exactly
- Ensure NEXT_PUBLIC_APP_URL is set correctly

### Webhooks not received
- Check webhook URL in GitHub App settings
- View webhook deliveries: GitHub App → Advanced → Recent Deliveries
- Look for error messages

### Bot doesn't comment
- Check installation is saved in database
- View Vercel logs for errors
- Ensure OPENAI_API_KEY is valid

### Database errors
- If using Vercel KV, check it's properly connected
- Check KV_ environment variables are set
- For local development, in-memory storage is used automatically

## Going to Production

### 1. Make App Public
- GitHub App settings → Make public (optional)
- Add to GitHub Marketplace (optional)

### 2. Monitor Usage
- Vercel: View logs and analytics
- OpenAI: Monitor API usage at platform.openai.com
- GitHub: Check webhook delivery success rate

### 3. Set Up Alerts
- Vercel: Enable error notifications
- Set up monitoring (Sentry, etc.)

### 4. Rate Limiting
The app includes concurrency limits (3 concurrent reviews)
- Adjust in `src/lib/reviewer-v2.ts` if needed

## Cost Estimation

### Vercel
- **Hobby**: FREE (includes KV database)
- **Pro**: $20/month (for teams)

### OpenAI API
- **GPT-3.5-turbo**: ~$0.01 per PR
- **GPT-4**: ~$0.50-$2 per PR
- **Average team (20 devs, 50 PRs/day)**: $800-$3000/month

### Total Monthly Cost
- Small team (5 devs): ~$200-$500/month
- Medium team (20 devs): ~$800-$3000/month
- Large team (50+ devs): Consider batch processing & caching

## Next Steps

1. **Customize prompts** in `src/lib/openai.ts`
2. **Add file filters** for your project structure
3. **Configure review settings** per user/org
4. **Add analytics** to track usage
5. **Create landing page** with demo video

## Support

- **Documentation**: Check README.md and other guides
- **GitHub Issues**: Report bugs or request features
- **Community**: Share your experience!

---

**Congratulations!** 🎉 Your AI PR Reviewer is now live and users can install it with one click!

**Installation URL:** `https://github.com/apps/YOUR-SLUG`

Share this with your team and watch the magic happen! ✨
