# 🎯 Easy Setup Guide - No Manual Configuration!

## Vision: One-Click Setup

You want users to just "connect GitHub" and have it work automatically on all their repos. Here's how to achieve that:

## Option 1: GitHub App (Recommended for Production)

### What You Need to Build:

1. **Create a GitHub App** (instead of using webhooks)
   - Go to: https://github.com/settings/apps/new
   - Fill in details:
     - **Name**: AI PR Reviewer
     - **Homepage URL**: https://your-app.vercel.app
     - **Webhook URL**: https://your-app.vercel.app/api/webhook
     - **Permissions**:
       - Repository permissions → Pull requests: Read & write
       - Repository permissions → Contents: Read
       - Repository permissions → Issues: Read & write
     - **Subscribe to events**:
       - Pull request
       - Pull request review
       - Pull request review comment
       - Installation
     - Check "Any account"

2. **Get Credentials**:
   - App ID
   - Client ID
   - Client Secret
   - Generate Private Key (download .pem file)

3. **Update Environment Variables**:
```env
# GitHub App
GITHUB_APP_ID=123456
GITHUB_APP_SLUG=ai-pr-reviewer
GITHUB_CLIENT_ID=Iv1.xxxxx
GITHUB_CLIENT_SECRET=xxxxx
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nxxxxx\n-----END RSA PRIVATE KEY-----"

# OpenAI
OPENAI_API_KEY=sk-xxxxx

# App URL
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app

# Database (Vercel KV - Redis)
KV_URL=xxxxx
KV_REST_API_URL=xxxxx
KV_REST_API_TOKEN=xxxxx
KV_REST_API_READ_ONLY_TOKEN=xxxxx
```

4. **User Flow**:
   ```
   User visits your site
   → Clicks "Connect with GitHub"
   → GitHub OAuth flow
   → User chooses which repos to install on
   → Done! Works automatically on all selected repos
   ```

### Why This is Better:

✅ **One-click installation** - Users just authorize the app
✅ **Works on all repos** - Or user can choose specific repos
✅ **No manual webhook setup** - GitHub handles it automatically
✅ **Per-installation tokens** - More secure, automatic token management
✅ **Professional** - Appears in GitHub Marketplace
✅ **Automatic updates** - When user adds new repos, it works automatically

### Implementation Steps:

The code I started above implements this! You need to:

1. Install dependencies:
```bash
npm install
```

2. Set up Vercel KV (Redis database):
   - Go to your Vercel project
   - Add Integration → Vercel KV
   - It will automatically add environment variables

3. Create your GitHub App and add credentials

4. Deploy and test!

## Option 2: Simpler Approach (For MVP/Testing)

If you want something simpler for now, create an **automated setup wizard**:

### Create `/setup` Page:

```typescript
// src/app/setup/page.tsx
export default function Setup() {
  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1>🚀 Quick Setup</h1>
      
      <div className="space-y-6">
        <section>
          <h2>Step 1: Create GitHub Token</h2>
          <button 
            onClick={() => window.open('https://github.com/settings/tokens/new?scopes=repo&description=AI%20PR%20Reviewer', '_blank')}
            className="btn"
          >
            Create Token on GitHub →
          </button>
          <input 
            type="text" 
            placeholder="Paste your token here"
            className="input"
          />
        </section>

        <section>
          <h2>Step 2: Choose Repositories</h2>
          {/* List user's repos */}
          {/* Checkbox for each */}
        </section>

        <section>
          <h2>Step 3: Auto-Configure Webhooks</h2>
          <button className="btn-primary">
            Configure All Selected Repos
          </button>
          {/* This will use GitHub API to automatically add webhooks */}
        </section>
      </div>
    </div>
  );
}
```

### Auto-Configure Webhooks:

```typescript
// src/app/api/setup/configure/route.ts
export async function POST(request: Request) {
  const { repos, token } = await request.json();
  
  const octokit = new Octokit({ auth: token });
  
  // For each repo, create webhook
  for (const repo of repos) {
    await octokit.repos.createWebhook({
      owner: repo.owner,
      repo: repo.name,
      config: {
        url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook`,
        content_type: 'json',
      },
      events: ['pull_request', 'pull_request_review_comment'],
    });
  }
  
  // Store token securely
  // ...
  
  return Response.json({ success: true });
}
```

## Option 3: Hybrid Approach (Best of Both Worlds)

1. **GitHub App** for the installation flow
2. **Store tokens** in Vercel KV
3. **Auto-configure** everything behind the scenes

This is what enterprise tools like CodeRabbit and Sourcegraph Cody do!

## Recommended: Go with Option 1 (GitHub App)

I've already started implementing this above. To complete it:

### Quick Checklist:

- [ ] Create GitHub App at https://github.com/settings/apps/new
- [ ] Add GitHub App credentials to `.env.local`
- [ ] Set up Vercel KV (one click in Vercel dashboard)
- [ ] Install remaining dependencies (`npm install`)
- [ ] Deploy to Vercel
- [ ] Test the OAuth flow
- [ ] Install on a test repository
- [ ] Open a PR and see it work!

### What Happens:

1. User clicks "Connect with GitHub" on your site
2. GitHub OAuth flow → User authorizes
3. User selects which repos to install on
4. Your app receives installation webhook
5. Stores installation in database
6. When user opens a PR → webhook → review happens automatically!

**Zero manual configuration needed!** 🎉

## Need Help Implementing?

The code structure is there. Main files to complete:

1. `src/lib/github-app.ts` - GitHub App authentication ✅
2. `src/lib/storage.ts` - Vercel KV storage ✅
3. `src/app/api/auth/login/route.ts` - OAuth initiation ✅
4. `src/app/api/auth/callback/route.ts` - OAuth callback ✅
5. `src/app/api/webhook/route.ts` - Handle installations (partially done)
6. `src/lib/reviewer.ts` - Update to use installation tokens (needs fix)
7. Dashboard page - Show user their installations

Would you like me to:
- A) Complete the GitHub App implementation
- B) Create the simpler auto-setup wizard
- C) Provide a different approach?

Let me know and I'll finish it!
