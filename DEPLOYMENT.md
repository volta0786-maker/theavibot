# Vercel Deployment Guide

Quick guide to deploy your AI PR Reviewer to Vercel.

## Prerequisites

- GitHub account
- Vercel account (free tier works fine)
- GitHub Personal Access Token
- OpenAI API Key

## Step 1: Prepare Your Repository

Make sure your code is pushed to GitHub:

```bash
git add .
git commit -m "Initial commit - AI PR Reviewer"
git push origin main
```

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Vercel will auto-detect Next.js settings
5. Click **"Deploy"**

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel
```

## Step 3: Configure Environment Variables

After deployment, add environment variables:

1. Go to your project dashboard on Vercel
2. Click **Settings** → **Environment Variables**
3. Add the following:

```
GITHUB_TOKEN=ghp_your_github_token_here
OPENAI_API_KEY=sk-your_openai_api_key_here
```

**Important:** Add these to all environments (Production, Preview, Development)

### Getting Your Tokens

**GitHub Token:**
1. Go to [github.com/settings/tokens](https://github.com/settings/tokens)
2. Click **"Generate new token"** → **"Generate new token (classic)"**
3. Select scopes:
   - ✅ `repo` (Full control of private repositories)
4. Click **"Generate token"**
5. Copy the token (you won't see it again!)

**OpenAI API Key:**
1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Click **"Create new secret key"**
3. Give it a name (e.g., "AI PR Reviewer")
4. Copy the key

## Step 4: Redeploy

After adding environment variables:

1. Go to **Deployments** tab
2. Click on the latest deployment
3. Click **"Redeploy"** (or push a new commit)

## Step 5: Get Your Webhook URL

Your webhook URL will be:
```
https://your-project-name.vercel.app/api/webhook
```

Replace `your-project-name` with your actual Vercel project name.

## Step 6: Test the Deployment

Visit your deployed app:
```
https://your-project-name.vercel.app
```

Test the webhook health endpoint:
```
https://your-project-name.vercel.app/api/webhook
```

You should see:
```json
{
  "status": "ok",
  "service": "AI PR Reviewer",
  "configuration": {
    "github": "configured",
    "openai": "configured"
  }
}
```

## Step 7: Configure GitHub Webhook

Follow the instructions in [WEBHOOK_SETUP.md](./WEBHOOK_SETUP.md) to configure your GitHub repository webhook.

## Troubleshooting

### Environment Variables Not Working?

1. Make sure they're added to the correct environment
2. Redeploy after adding variables
3. Check the Vercel logs for errors

### Deployment Failed?

Check the deployment logs:
1. Go to **Deployments** tab
2. Click on the failed deployment
3. View the build logs

Common issues:
- Missing dependencies (run `npm install` locally first)
- TypeScript errors (run `npm run build` locally)
- Environment variables not set

### Function Timeout?

Vercel has timeout limits:
- **Hobby plan**: 10 seconds
- **Pro plan**: 60 seconds

If reviews timeout:
1. Upgrade to Pro plan
2. Or optimize review concurrency
3. Or use background processing

## Monitoring

### View Logs

1. Go to your project on Vercel
2. Click **Logs** tab
3. Filter by function: `/api/webhook`

### View Analytics

1. Click **Analytics** tab
2. Monitor function invocations
3. Check error rates

## Updating

To deploy updates:

```bash
git add .
git commit -m "Update feature"
git push origin main
```

Vercel automatically deploys on push!

## Custom Domain (Optional)

Add a custom domain:

1. Go to **Settings** → **Domains**
2. Add your domain
3. Update DNS records as instructed
4. Update webhook URL in GitHub

## Cost Estimation

### Vercel Costs
- **Hobby plan**: FREE for personal projects
- **Pro plan**: $20/month (needed for longer timeouts)

### OpenAI API Costs
- See PROJECT_SUMMARY.md for details
- ~$800-$3000/month for 20-developer team

### Total Monthly Cost
- **Hobby + OpenAI**: ~$800-$3000/month
- **Pro + OpenAI**: ~$820-$3020/month

## Best Practices

1. **Use Preview Deployments**: Test changes on preview URLs before merging
2. **Monitor Logs**: Check logs regularly for errors
3. **Set Up Alerts**: Configure Vercel to notify you of errors
4. **Review Costs**: Monitor OpenAI API usage in their dashboard
5. **Optimize**: Use concurrency limits and filters to reduce costs

## Security

1. **Never commit `.env.local`** - Already in .gitignore
2. **Rotate tokens regularly** - Update in Vercel settings
3. **Use webhook secrets** - Add WEBHOOK_SECRET for production
4. **Monitor access logs** - Check for unusual activity

## Support

If you encounter issues:
- Check [Vercel documentation](https://vercel.com/docs)
- Review deployment logs
- Test locally first (`npm run dev`)
- Check environment variables are set

---

Happy deploying! 🚀
