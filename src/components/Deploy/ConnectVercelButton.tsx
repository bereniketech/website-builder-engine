'use client';

interface Props {
  isConnected: boolean;
  onConnect: () => void;
}

const VERCEL_OAUTH_URL = 'https://vercel.com/oauth/authorize';

export default function ConnectVercelButton({ isConnected, onConnect: _onConnect }: Props) {
  const handleConnect = () => {
    const clientId = process.env.NEXT_PUBLIC_VERCEL_CLIENT_ID;
    const redirectUri = process.env.NEXT_PUBLIC_VERCEL_REDIRECT_URI
      ?? `${window.location.origin}/api/vercel/callback`;

    if (!clientId) {
      alert('Vercel OAuth not configured. Set NEXT_PUBLIC_VERCEL_CLIENT_ID in .env');
      return;
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'user deployments',
    });

    window.location.href = `${VERCEL_OAUTH_URL}?${params.toString()}`;
  };

  if (isConnected) {
    return (
      <div className="flex items-center gap-2 text-sm text-green-700">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
        </svg>
        Vercel Connected
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
    >
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1L24 22H0L12 1Z"/>
      </svg>
      Connect Vercel Account
    </button>
  );
}
