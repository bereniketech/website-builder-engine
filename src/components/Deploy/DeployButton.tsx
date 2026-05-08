'use client';

import { useState } from 'react';

interface Props {
  isConnected: boolean;
  getHtml: () => string | null;
  onDeploySuccess: (url: string) => void;
}

export default function DeployButton({ isConnected, getHtml, onDeploySuccess }: Props) {
  const [isDeploying, setIsDeploying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDeploy = async () => {
    if (!isConnected || isDeploying) return;

    const html = getHtml();
    if (!html) {
      setError('No HTML to deploy. Generate a website first.');
      return;
    }

    setIsDeploying(true);
    setError(null);

    try {
      const response = await fetch('/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html }),
      });

      if (!response.ok) {
        const data = await response.json() as { error?: string };
        if (response.status === 401) {
          setError('Vercel token expired. Reconnect your account.');
          return;
        }
        throw new Error(data.error ?? `Deploy failed with status ${response.status}`);
      }

      const { deploymentUrl } = await response.json() as { deploymentUrl: string; inspectorUrl: string };
      onDeploySuccess(deploymentUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deploy failed. Try again.');
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleDeploy}
        disabled={!isConnected || isDeploying}
        className="w-full py-3 px-4 bg-black text-white font-semibold rounded-lg text-sm
          hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed
          transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
      >
        {isDeploying ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            Deploying...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1L24 22H0L12 1Z"/>
            </svg>
            Deploy to Vercel
          </span>
        )}
      </button>

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
