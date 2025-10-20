export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12 pt-8">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            🤖 AI PR Reviewer
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Automated code reviews powered by OpenAI GPT-4
          </p>
          
          {/* Call to Action */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="/api/auth/login"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-lg shadow-lg transform transition hover:scale-105 flex items-center gap-3"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
              Connect with GitHub
            </a>
            <a
              href="#how-it-works"
              className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-semibold py-4 px-8 rounded-lg shadow-lg border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition"
            >
              Learn More
            </a>
          </div>
        </header>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
            ✨ Features
          </h2>
          <ul className="space-y-3 text-gray-700 dark:text-gray-300">
            <li className="flex items-start">
              <span className="text-green-500 mr-2 text-xl">✓</span>
              <span>
                <strong>One-Click Setup</strong> - Just connect your GitHub account, no configuration needed!
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2 text-xl">✓</span>
              <span>
                <strong>Works on All Repos</strong> - Automatically reviews PRs across all your repositories
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2 text-xl">✓</span>
              <span>
                <strong>Automatic PR summaries</strong> with high-level walkthrough and release notes
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2 text-xl">✓</span>
              <span>
                <strong>Line-by-line code review</strong> focusing on logic, security, and performance
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2 text-xl">✓</span>
              <span>
                <strong>Incremental reviews</strong> - only reviews new commits to save costs
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2 text-xl">✓</span>
              <span>
                <strong>Chat with bot</strong> using <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">@ai-reviewer</code> mentions
              </span>
            </li>
          </ul>
        </div>

        <div id="how-it-works" className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
            🚀 How It Works
          </h2>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 dark:bg-blue-900 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold text-blue-600 dark:text-blue-300">
                1
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Click "Connect with GitHub"</h3>
                <p className="text-gray-600 dark:text-gray-400">Authorize the app to access your repositories</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 dark:bg-blue-900 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold text-blue-600 dark:text-blue-300">
                2
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Choose repositories</h3>
                <p className="text-gray-600 dark:text-gray-400">Select which repos you want AI reviews on (or all of them!)</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 dark:bg-blue-900 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold text-blue-600 dark:text-blue-300">
                3
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">That's it!</h3>
                <p className="text-gray-600 dark:text-gray-400">Open a PR and watch the bot review it automatically ✨</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
            💬 Usage
          </h2>
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <div>
              <h3 className="font-semibold mb-2">Automatic Reviews</h3>
              <p>The bot automatically reviews every PR you open. No action needed!</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Ask Questions</h3>
              <p>Mention <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">@ai-reviewer</code> in any comment to ask questions:</p>
              <pre className="bg-gray-100 dark:bg-gray-900 p-3 rounded mt-2 text-sm">
                @ai-reviewer Can you explain this function?
              </pre>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg p-8 text-white mb-8">
          <h2 className="text-2xl font-semibold mb-4">💰 Simple Pricing</h2>
          <div className="space-y-2">
            <p className="text-lg">
              <strong>Free</strong> to connect and try!
            </p>
            <p className="text-sm opacity-90">
              Uses your GitHub App installation - no API keys required
            </p>
            <p className="text-sm mt-4 opacity-90">
              💡 Powered by OpenAI GPT-4 (costs ~$0.50-$2 per PR review)
            </p>
          </div>
        </div>

        <div className="mt-8 text-center text-gray-600 dark:text-gray-400">
          <p className="mb-4">Built with Next.js, OpenAI GPT-4, and GitHub API</p>
          <a
            href="/api/auth/login"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg"
          >
            Get Started Now
          </a>
        </div>
      </div>
    </div>
  );
}
