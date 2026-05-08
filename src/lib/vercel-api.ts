// Vercel Deploy API client

const VERCEL_API_BASE = 'https://api.vercel.com';

export interface VercelDeployment {
  id: string;
  url: string;
  inspectorUrl: string;
  readyState: string;
}

export interface DeployOptions {
  token: string;
  html: string;
  projectName?: string;
}

/**
 * Deploy a single index.html to Vercel via the Deployments API.
 * Uses the user's own Vercel account token (from httpOnly cookie).
 * Returns the deployment URL once the deployment is created.
 */
export async function deployToVercel(options: DeployOptions): Promise<VercelDeployment> {
  const { token, html, projectName = 'wbe-site' } = options;

  // Sanitize project name (Vercel has strict naming rules)
  const safeName = projectName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 52); // Vercel max length

  const response = await fetch(`${VERCEL_API_BASE}/v13/deployments`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: safeName,
      files: [
        {
          file: 'index.html',
          data: html,
          encoding: 'utf-8',
        },
      ],
      projectSettings: {
        framework: null,  // Static site — no framework
      },
      target: 'production',
    }),
  });

  if (response.status === 401) {
    throw new Error('Invalid or expired Vercel token. Reconnect your account.');
  }

  if (response.status === 403) {
    throw new Error('Vercel account does not have permission for this operation.');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({})) as { error?: { message?: string } };
    const msg = errorData?.error?.message ?? `Vercel API returned ${response.status}`;
    throw new Error(msg);
  }

  const deployment = await response.json() as {
    id: string;
    url: string;
    inspectorUrl: string;
    readyState: string;
  };

  return {
    id: deployment.id,
    url: `https://${deployment.url}`,
    inspectorUrl: deployment.inspectorUrl ?? `https://vercel.com`,
    readyState: deployment.readyState,
  };
}

/**
 * Verify a Vercel token is valid by calling the /v2/user endpoint.
 */
export async function verifyVercelToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`${VERCEL_API_BASE}/v2/user`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    return response.ok;
  } catch {
    return false;
  }
}
