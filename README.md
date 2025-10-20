# AI PR Reviewer 🤖

An AI-powered GitHub App that automatically reviews pull requests using OpenAI GPT-4.

## ✨ Features

**🚀 One-Click Installation** - Users just connect their GitHub account, no configuration needed!  
**📝 Automatic PR Summaries** - Comprehensive summaries with high-level walkthrough and release notes  
**🔍 Line-by-line Code Review** - Intelligent reviews focusing on logic, security, and performance  
**📈 Incremental Reviews** - Only reviews new commits to optimize costs  
**💬 Interactive Bot** - Chat with the bot using `@ai-reviewer` mentions  
**� Secure** - Per-installation tokens, works as a proper GitHub App  

## 🎯 For Users

### How to Use

1. **Install the App**: Visit [your-app-url] and click "Connect with GitHub"
2. **Choose Repositories**: Select which repos you want AI reviews on
3. **That's it!**: Open a PR and watch the bot review it automatically ✨

No API keys needed! No manual configuration! Just install and go!

## 🛠 For Developers

### Quick Start

1. **Clone and Install**

```bash
git clone <your-repo>
cd theavibot
npm install
```

2. **Create a GitHub App**

Follow the complete guide: [GITHUB_APP_SETUP.md](./GITHUB_APP_SETUP.md)

Quick summary:
- Go to https://github.com/settings/apps/new
- Set webhook URL to `https://your-app.vercel.app/api/webhook`
- Set callback URL to `https://your-app.vercel.app/api/auth/callback`
- Get App ID, Client ID, Client Secret, and Private Key

3. **Configure Environment Variables**

Create `.env.local`:

```env
# GitHub App (see GITHUB_APP_SETUP.md for details)
GITHUB_APP_ID=123456
GITHUB_APP_SLUG=ai-pr-reviewer
GITHUB_CLIENT_ID=Iv1.xxxxx
GITHUB_CLIENT_SECRET=xxxxx
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"

# OpenAI
OPENAI_API_KEY=sk-proj-xxxxx

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Session (generate random 32-char string)
SESSION_SECRET=your-random-secret-here

# Optional: Vercel KV (for production)
# KV_URL=...
# KV_REST_API_URL=...
# KV_REST_API_TOKEN=...
```

4. **Run Locally**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

5. **Deploy to Vercel**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Connect your GitHub repository
2. Add all environment variables (same as .env.local)
3. Optional: Add Vercel KV integration for persistent storage
4. Deploy!

After deployment, update your GitHub App's:
- Webhook URL to `https://your-app.vercel.app/api/webhook`
- Callback URL to `https://your-app.vercel.app/api/auth/callback`
- Homepage URL to `https://your-app.vercel.app`

## How It Works

1. **PR Opened/Updated** → Bot generates summary and reviews code
2. **GPT-3.5-turbo** → Creates PR summary (cost-effective)
3. **GPT-4** → Performs detailed line-by-line review
4. **Comments Posted** → Summary comment + inline review comments
5. **@mention Bot** → Ask questions about the code

## Usage

### Automatic Reviews

The bot automatically reviews PRs when opened or updated. No action needed!

### Ask Questions

Mention `@ai-reviewer` in any comment:

```
@ai-reviewer Can you explain this function?
@ai-reviewer Is there a better way to handle this error?
```

## Cost Estimation

- **GPT-3.5-turbo** (summaries): ~$0.01 per PR
- **GPT-4** (reviews): ~$0.50-$2.00 per PR
- **Average team (20 devs)**: ~$20/day

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── webhook/
│   │       └── route.ts       # Webhook handler
│   ├── page.tsx               # Landing page
│   └── layout.tsx
├── lib/
│   ├── github.ts              # GitHub API integration
│   ├── openai.ts              # OpenAI API integration
│   └── reviewer.ts            # Review orchestration
└── types/
    └── github.ts              # TypeScript types
```

## API Endpoints

- `GET /api/webhook` - Health check
- `POST /api/webhook` - GitHub webhook handler

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **OpenAI API** - GPT-3.5-turbo & GPT-4
- **Octokit** - GitHub API client
- **Tailwind CSS** - Styling

## Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Testing the Webhook

You can test the webhook endpoint is working:

```bash
curl http://localhost:3000/api/webhook
```

You should see a JSON response with the configuration status.

## Troubleshooting

### Webhook not triggering?
- Check the webhook is configured correctly in GitHub
- Verify environment variables are set
- Check the webhook delivery logs in GitHub settings

### Bot not posting comments?
- Ensure GITHUB_TOKEN has `repo` scope
- Check the bot has write access to the repository
- Verify OPENAI_API_KEY is valid

### Rate limiting?
- Adjust the concurrency limit in `src/lib/reviewer.ts`
- Consider adding delays between API calls

## License

MIT

## Contributing

Contributions welcome! Please open an issue or PR.

---

Built with ❤️ using Next.js, OpenAI GPT-4, and GitHub API
