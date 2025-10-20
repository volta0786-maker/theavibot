# OAuth Callback URL Fix

## The Error
```
The redirect_uri is not associated with this application
```

## The Solution

### Step 1: Go to your GitHub App Settings
Visit: https://github.com/settings/apps/ai-pr-reviewer-2

### Step 2: Edit the App
Click the "Edit" button

### Step 3: Add Callback URLs

In the **"Callback URL"** field, you need to add BOTH URLs (one per line):

```
https://theavibot.vercel.app/api/auth/callback
http://localhost:3000/api/auth/callback
```

**Important:** 
- Add both URLs separated by a **newline** (press Enter between them)
- DO NOT delete the production URL - keep both
- The app will use the correct URL based on your `NEXT_PUBLIC_APP_URL` environment variable

### Step 4: Save Changes
Click "Save changes" at the bottom

## Important: Vercel Environment Variable

**If you're getting this error on your hosted Vercel app**, you MUST set the environment variable:

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add:
   - **Name**: `NEXT_PUBLIC_APP_URL`
   - **Value**: `https://theavibot.vercel.app`
   - **Environment**: Production
3. Click Save
4. **Redeploy** your application

Without this variable, the app defaults to `http://localhost:3000` even on Vercel!

## Why This Happens

GitHub OAuth requires that you explicitly register all callback URLs in your app settings for security. The URL in your code must match exactly what's registered in GitHub.

## Current Configuration

Your app is configured to use:
- Local: `http://localhost:3000/api/auth/callback`
- Production: Set via `NEXT_PUBLIC_APP_URL` environment variable

## After Fixing

Try logging in again at: http://localhost:3000

The OAuth flow should work correctly!
