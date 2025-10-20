# Webhook Debugging Guide

## Step 1: Test Webhook Endpoint is Accessible

Visit this URL in your browser:
```
https://theavibot.vercel.app/api/webhook
```

You should see:
```json
{
  "status": "ok",
  "service": "AI PR Reviewer (GitHub App)",
  "configuration": {
    "github": "configured",
    "openai": "configured"
  },
  "timestamp": "2025-10-20T..."
}
```

## Step 2: Check GitHub App Event Subscriptions

1. Go to: https://github.com/settings/apps/ai-pr-reviewer-2
2. Scroll to **"Subscribe to events"** section
3. **Make sure these are checked:**
   - ☑️ **Installation target** (when app is installed/uninstalled)
   - ☑️ **Pull request** (when PRs are opened/updated)
   - ☑️ **Pull request review** (for reviews)
   - ☑️ **Pull request review comment** (for inline comments)
   - ☑️ **Issue comment** (for @mentions in PR comments)

4. **Save changes** at the bottom if you made any changes

## Step 3: Check Webhook Deliveries

1. In your GitHub App settings, scroll to **"Recent Deliveries"**
2. You should see webhook delivery attempts when you:
   - Installed the app
   - Opened a PR
   - Commented on a PR

3. Click on any delivery to see:
   - ✅ Green checkmark = successful (200 response)
   - ❌ Red X = failed (check the error)

## Step 4: Manually Trigger Test Events

### Test Installation Event:
1. Go to one of your repos
2. Settings → GitHub Apps → Configure your app
3. Uncheck "All repositories" then check it again
4. This will trigger an `installation_repositories` event

### Test PR Event:
1. Create a test PR in any repo where the app is installed
2. Check Vercel logs immediately
3. You should see: `🔔 Webhook received!` and `✅ Received GitHub event: pull_request`

## Step 5: Check Vercel Logs

1. Go to: https://vercel.com/dashboard
2. Select your `theavibot` project
3. Click on **"Logs"** tab
4. Filter by:
   - Function: `/api/webhook`
   - Time: Last 1 hour

Look for:
- `🔔 Webhook received!`
- `✅ Received GitHub event: pull_request`
- `✅ Installation created and saved:`
- Any errors

## Common Issues

### Issue: No webhooks in Vercel logs
**Solution:** 
- Check that webhook URL is correct: `https://theavibot.vercel.app/api/webhook`
- Check that webhook is **Active** (checkbox checked)
- Check that events are subscribed in GitHub App settings

### Issue: Webhook signature verification failed
**Solution:**
- The webhook secret in GitHub App must match `GITHUB_WEBHOOK_SECRET` in Vercel env vars
- If you don't have this set, we'll skip verification (but log a warning)

### Issue: Installations not showing on dashboard
**Solution:**
- Re-install the app on your repos
- Check that `installation` events are subscribed
- Sign out and sign in again to refresh

## Quick Test

Run this in your terminal to test the webhook endpoint:
```bash
curl https://theavibot.vercel.app/api/webhook
```

Should return JSON with `"status": "ok"`
