# 🎯 Simpler Solution: Auto-Setup Script

Since you want ZERO manual configuration, here's the simplest approach:

## The Problem

Currently, users need to:
1. Deploy the app
2. Get GitHub token
3. Get OpenAI key
4. Manually configure webhooks for each repo

**This sucks!** 😫

## The Solution: Auto-Setup Wizard

Create a setup page that does everything automatically:

### Step 1: User provides API keys once

```
┌─────────────────────────────────────┐
│  🔑 One-Time Setup                  │
├─────────────────────────────────────┤
│  GitHub Token:  [__________________]│
│  (We'll create this for you →)      │
│                                      │
│  OpenAI Key:    [__________________]│
│  (Get from platform.openai.com →)   │
│                                      │
│  [Save & Continue]                   │
└─────────────────────────────────────┘
```

### Step 2: Auto-fetch repos

```
┌─────────────────────────────────────┐
│  📁 Select Repositories             │
├─────────────────────────────────────┤
│  ☑ All repositories (recommended)   │
│  ☐ Select specific repos:           │
│    ☑ my-awesome-project             │
│    ☑ another-repo                   │
│    ☐ old-archived-repo              │
│                                      │
│  [Configure Selected Repos]          │
└─────────────────────────────────────┘
```

### Step 3: Auto-configure webhooks

```
┌─────────────────────────────────────┐
│  ⚙️  Configuring...                 │
├─────────────────────────────────────┤
│  ✅ my-awesome-project               │
│  ✅ another-repo                     │
│  ⏳ configuring webhooks...          │
│                                      │
└─────────────────────────────────────┘
```

### Step 4: Done!

```
┌─────────────────────────────────────┐
│  🎉 All Set!                        │
├─────────────────────────────────────┤
│  Your repos are now being monitored │
│  Open a PR to see it in action!     │
│                                      │
│  [Go to Dashboard]                   │
└─────────────────────────────────────┘
```

## Implementation

Create `src/app/setup/page.tsx`:

```typescript
'use client';

import { useState } from 'react';

export default function SetupPage() {
  const [step, setStep] = useState(1);
  const [githubToken, setGithubToken] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [repos, setRepos] = useState([]);
  const [selectedRepos, setSelectedRepos] = useState<string[]>([]);
  
  const handleSaveKeys = async () => {
    // Save to database
    await fetch('/api/setup/save-keys', {
      method: 'POST',
      body: JSON.stringify({ githubToken, openaiKey }),
    });
    
    // Fetch repos
    const response = await fetch('/api/setup/list-repos', {
      headers: { Authorization: `token ${githubToken}` },
    });
    const data = await response.json();
    setRepos(data.repositories);
    setStep(2);
  };
  
  const handleConfigureRepos = async () => {
    setStep(3);
    
    // Auto-configure webhooks for each repo
    for (const repo of selectedRepos) {
      await fetch('/api/setup/configure-webhook', {
        method: 'POST',
        body: JSON.stringify({ repo, githubToken }),
      });
    }
    
    setStep(4);
  };
  
  return (
    <div className="max-w-2xl mx-auto p-8">
      {step === 1 && (
        <div>
          <h1>🔑 One-Time Setup</h1>
          <input 
            type="password"
            placeholder="GitHub Token"
            value={githubToken}
            onChange={(e) => setGithubToken(e.target.value)}
          />
          <input 
            type="password"
            placeholder="OpenAI API Key"
            value={openaiKey}
            onChange={(e) => setOpenaiKey(e.target.value)}
          />
          <button onClick={handleSaveKeys}>Save & Continue</button>
        </div>
      )}
      
      {step === 2 && (
        <div>
          <h1>📁 Select Repositories</h1>
          {repos.map(repo => (
            <label key={repo.full_name}>
              <input 
                type="checkbox"
                checked={selectedRepos.includes(repo.full_name)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedRepos([...selectedRepos, repo.full_name]);
                  } else {
                    setSelectedRepos(selectedRepos.filter(r => r !== repo.full_name));
                  }
                }}
              />
              {repo.full_name}
            </label>
          ))}
          <button onClick={handleConfigureRepos}>Configure</button>
        </div>
      )}
      
      {step === 3 && <div>⚙️ Configuring...</div>}
      
      {step === 4 && (
        <div>
          <h1>🎉 All Set!</h1>
          <p>Your repos are now being monitored</p>
          <a href="/dashboard">Go to Dashboard</a>
        </div>
      )}
    </div>
  );
}
```

## API Routes

### `/api/setup/configure-webhook/route.ts`:

```typescript
export async function POST(request: Request) {
  const { repo, githubToken } = await request.json();
  const [owner, name] = repo.split('/');
  
  const octokit = new Octokit({ auth: githubToken });
  
  try {
    await octokit.repos.createWebhook({
      owner,
      repo: name,
      config: {
        url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook`,
        content_type: 'json',
        secret: process.env.WEBHOOK_SECRET,
      },
      events: ['pull_request', 'pull_request_review_comment', 'issue_comment'],
    });
    
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
```

## The Result

**User experience:**
1. Visit your app
2. Enter GitHub token and OpenAI key (once!)
3. Select repos
4. Click one button
5. Done! ✅

No manual webhook configuration!
No YAML files!
No deployment setup!

**This is what you want!** 🎉

## Alternative: GitHub OAuth

Even better - don't make users create tokens manually:

```typescript
// User clicks "Connect GitHub"
// → GitHub OAuth flow
// → You get a token automatically
// → Auto-configure everything

// Zero manual steps!
```

This is the GitHub App approach I showed earlier.

## Which Should You Use?

**For MVP/Testing**: Setup wizard (this file)
**For Production**: GitHub App (EASY_SETUP_GUIDE.md)

Both achieve the same goal: **zero manual configuration!**

Want me to implement either one completely?
