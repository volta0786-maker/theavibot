# GitHub Webhook Setup Guide

Follow these steps to configure GitHub webhooks for your AI PR Reviewer.

## Prerequisites

- Your Next.js app deployed (Vercel, AWS, etc.)
- GitHub repository with admin access
- Environment variables configured (`GITHUB_TOKEN` and `OPENAI_API_KEY`)

## Step-by-Step Setup

### 1. Get Your Webhook URL

Your webhook URL will be:
```
https://your-app-domain.vercel.app/api/webhook
```

Replace `your-app-domain` with your actual deployment URL.

### 2. Navigate to Repository Settings

1. Go to your GitHub repository
2. Click **Settings** (top menu)
3. Click **Webhooks** (left sidebar)
4. Click **Add webhook** button

### 3. Configure Webhook

Fill in the following fields:

**Payload URL:**
```
https://your-app-domain.vercel.app/api/webhook
```

**Content type:**
- Select `application/json`

**Secret:** (Optional)
- Leave empty for now, or add a secret for additional security

**SSL verification:**
- Keep "Enable SSL verification" checked

**Which events would you like to trigger this webhook?**
- Select "Let me select individual events"
- Check the following boxes:
  - ✅ **Pull requests**
  - ✅ **Pull request review comments**
  - ✅ **Issue comments** (optional, for @mentions)

**Active:**
- ✅ Keep "Active" checked

### 4. Save Webhook

Click the **Add webhook** button at the bottom.

### 5. Test the Webhook

#### Option 1: Check the Health Endpoint
Visit your webhook URL in a browser:
```
https://your-app-domain.vercel.app/api/webhook
```

You should see JSON response like:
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

#### Option 2: Open a Test PR
1. Create a new branch in your repository
2. Make a small change
3. Open a pull request
4. Wait 10-30 seconds for the bot to respond

### 6. Verify Webhook Deliveries

1. Go back to **Settings** → **Webhooks**
2. Click on your webhook
3. Click **Recent Deliveries** tab
4. You should see webhook events with:
   - ✅ Green checkmark = Success (200 response)
   - ❌ Red X = Failed (check the error message)

### 7. View Webhook Payload (for debugging)

Click on any delivery to see:
- **Request** tab: What GitHub sent to your webhook
- **Response** tab: What your webhook returned
- **Headers**: Request/response headers

## Troubleshooting

### Webhook returns 500 error
- Check your environment variables are set correctly
- View deployment logs in Vercel/your hosting platform
- Ensure `GITHUB_TOKEN` and `OPENAI_API_KEY` are valid

### Webhook returns 401/403 error
- Verify your `GITHUB_TOKEN` has the correct scopes
- Ensure the token has access to the repository

### Bot doesn't post comments
- Check the `GITHUB_TOKEN` has write permissions
- Verify the bot user has access to the repository
- Check webhook is configured for "Pull requests" event

### Bot responds slowly
- Initial responses may take 30-60 seconds
- GPT-4 review can take 1-2 minutes for large PRs
- Check OpenAI API status if timing out

## Advanced: Webhook Security

For production use, secure your webhook:

1. **Generate a secret:**
   ```bash
   openssl rand -hex 32
   ```

2. **Add to GitHub webhook settings:**
   - Paste the secret in the "Secret" field

3. **Add to your environment variables:**
   ```env
   WEBHOOK_SECRET=your_generated_secret
   ```

4. **Update webhook handler** to verify the signature (optional enhancement)

## Multiple Repositories

To use the bot with multiple repositories:

1. Use the same webhook URL for all repos
2. Make sure your `GITHUB_TOKEN` has access to all repos
3. The bot will automatically work with any repository that sends webhooks

## Rate Limits

GitHub has webhook rate limits:
- **5000 webhook deliveries per hour** (per repository)
- If exceeded, webhooks will be temporarily disabled

OpenAI has API rate limits:
- Check your tier at [platform.openai.com](https://platform.openai.com)
- Consider implementing request queuing for high-volume repos

## Support

If you encounter issues:
1. Check webhook Recent Deliveries for error details
2. Check deployment logs in your hosting platform
3. Test the webhook health endpoint
4. Open an issue in the repository

---

Happy reviewing! 🤖
