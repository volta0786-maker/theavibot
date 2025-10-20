'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Installation {
  installationId: number;
  accountLogin: string;
  accountType: string;
  repositories: string[];
  createdAt: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [installations, setInstallations] = useState<Installation[]>([]);

  useEffect(() => {
    fetch('/api/user/me')
      .then((res) => {
        if (!res.ok) {
          router.push('/');
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) {
          setUser(data.user);
          setInstallations(data.installations || []);
        }
        setLoading(false);
      })
      .catch(() => {
        router.push('/');
      });
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {user?.avatar_url && (
                <img
                  src={user.avatar_url}
                  alt={user.login}
                  className="w-16 h-16 rounded-full"
                />
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Welcome, {user?.login}!
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  AI PR Reviewer Dashboard
                </p>
              </div>
            </div>
            <a
              href="/api/auth/logout"
              className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              Sign Out
            </a>
          </div>
        </div>

        {/* Installations */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Connected Repositories
          </h2>

          {installations.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                No installations yet
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Get started by installing the app on your repositories
              </p>
              <div className="mt-6">
                <a
                  href={`https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG || 'ai-pr-reviewer'}/installations/new`}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Install App
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {installations.map((installation) => (
                <div
                  key={installation.installationId}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                        {installation.accountLogin}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {installation.accountType} •{' '}
                        {installation.repositories.length} repositories
                      </p>
                    </div>
                    <a
                      href={`https://github.com/settings/installations/${installation.installationId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Configure →
                    </a>
                  </div>

                  {installation.repositories.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Repositories:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {installation.repositories.slice(0, 10).map((repo) => (
                          <span
                            key={repo}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                          >
                            {repo}
                          </span>
                        ))}
                        {installation.repositories.length > 10 && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                            +{installation.repositories.length - 10} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Installations
            </div>
            <div className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">
              {installations.length}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Repositories
            </div>
            <div className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">
              {installations.reduce((sum, i) => sum + i.repositories.length, 0)}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Status
            </div>
            <div className="mt-2 text-3xl font-semibold text-green-600">
              Active
            </div>
          </div>
        </div>

        {/* Help */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 dark:text-blue-100 mb-2">
            🎉 All set!
          </h3>
          <p className="text-blue-700 dark:text-blue-300">
            Your repositories are now being monitored. Open a pull request to see
            the AI reviewer in action!
          </p>
          <div className="mt-4">
            <a
              href="/"
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              ← Back to home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
