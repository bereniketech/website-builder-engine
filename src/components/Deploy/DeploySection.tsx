'use client';

import { useState } from 'react';
import ConnectVercelButton from './ConnectVercelButton';
import DeployButton from './DeployButton';

interface Props {
  isConnected: boolean;
  getHtml: () => string | null;
}

export default function DeploySection({ isConnected, getHtml }: Props) {
  const [deployedUrl, setDeployedUrl] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Deploy</p>

      <ConnectVercelButton
        isConnected={isConnected}
        onConnect={() => {/* handled by href in button */}}
      />

      <DeployButton
        isConnected={isConnected}
        getHtml={getHtml}
        onDeploySuccess={setDeployedUrl}
      />

      {deployedUrl && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-3">
          <p className="text-xs font-medium text-green-700 mb-1">Deployed!</p>
          <a
            href={deployedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-green-600 hover:text-green-800 underline break-all"
          >
            {deployedUrl}
          </a>
        </div>
      )}
    </div>
  );
}
