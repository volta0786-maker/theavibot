# 🎯 Quick Start Checklist

Follow this checklist to get your AI PR Reviewer up and running!

## ✅ Installation

- [x] ~~Clone repository~~
- [x] ~~Run `npm install`~~
- [ ] Copy `.env.example` to `.env.local`
- [ ] Add your `GITHUB_TOKEN` to `.env.local`
- [ ] Add your `OPENAI_API_KEY` to `.env.local`
- [ ] Test locally with `npm run dev`

## ✅ Local Testing

- [ ] Visit http://localhost:3000
- [ ] Check landing page loads correctly
- [ ] Visit http://localhost:3000/api/webhook
- [ ] Verify health check shows "configured" for both services

## ✅ Deployment

- [ ] Push code to GitHub
- [ ] Deploy to Vercel (or your hosting platform)
- [ ] Add environment variables in hosting dashboard:
  - [ ] `GITHUB_TOKEN`
  - [ ] `OPENAI_API_KEY`
- [ ] Redeploy after adding environment variables
- [ ] Note your deployment URL

## ✅ GitHub Webhook Setup

- [ ] Go to repository Settings → Webhooks
- [ ] Click "Add webhook"
- [ ] Set Payload URL: `https://your-app.vercel.app/api/webhook`
- [ ] Set Content type: `application/json`
- [ ] Select events:
  - [ ] Pull requests
  - [ ] Pull request review comments
  - [ ] Issue comments (optional)
- [ ] Save webhook
- [ ] Check "Recent Deliveries" tab for test ping

## ✅ First Test

- [ ] Create a test branch
- [ ] Make a small code change
- [ ] Open a pull request
- [ ] Wait 10-30 seconds
- [ ] Verify bot posts:
  - [ ] Summary comment with walkthrough
  - [ ] (Optional) Inline review comments if issues found
- [ ] Comment `@ai-reviewer Can you explain this?`
- [ ] Verify bot responds to your question

## ✅ Verification

Your bot is working if:
- ✅ Summary comment appears on new PRs
- ✅ Review comments appear on code with issues
- ✅ Bot responds to @ai-reviewer mentions
- ✅ Webhook deliveries show green checkmarks

## 🎉 You're Done!

Your AI PR Reviewer is now:
- ✅ Automatically reviewing all PRs
- ✅ Posting intelligent feedback
- ✅ Answering questions about code
- ✅ Saving your team time!

## 📚 Next Steps

- Read [README.md](./README.md) for detailed documentation
- Check [WEBHOOK_SETUP.md](./WEBHOOK_SETUP.md) for troubleshooting
- Review [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment tips
- See [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) for technical details

## 🐛 Troubleshooting

**Bot not posting comments?**
- Check environment variables are set correctly
- Verify GITHUB_TOKEN has `repo` scope
- Check webhook Recent Deliveries for errors

**Webhook not triggering?**
- Verify webhook URL is correct
- Check webhook is active
- Test with the "Redeliver" button

**Bot posts errors?**
- Check deployment logs
- Verify OpenAI API key is valid
- Check OpenAI account has credits

**Need help?**
- Review the error logs in Vercel
- Check GitHub webhook delivery details
- See WEBHOOK_SETUP.md for common issues

---

**Estimated setup time:** 15-30 minutes

**Ready to review code!** 🚀
