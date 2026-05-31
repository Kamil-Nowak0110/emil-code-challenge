const API_BASE = import.meta.env.VITE_API_URL ?? '';
const ADMIN_API_KEY = import.meta.env.VITE_ADMIN_API_KEY ?? '';

function adminHeaders(): HeadersInit {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (ADMIN_API_KEY) {
    headers['X-API-Key'] = ADMIN_API_KEY;
  }
  return headers;
}

export interface ClaimRecord {
  id: string;
  userId: string;
  policyNumber: string;
  claimType: string;
  status: string;
  createdAt: string;
}

export async function fetchFunnelConfigs() {
  const res = await fetch(`${API_BASE}/api/v1/funnel/configs`);
  if (!res.ok) throw new Error('Failed to load funnel configs');
  return res.json();
}

export async function fetchFunnelConfig(id: string) {
  const res = await fetch(`${API_BASE}/api/v1/funnel/configs/id/${id}`);
  if (!res.ok) throw new Error('Failed to load funnel config');
  return res.json();
}

export async function updateFunnelConfig(
  id: string,
  data: {
    name?: string;
    config?: unknown;
    isActive?: boolean;
    abVariant?: string;
    changelog?: string;
  },
) {
  const res = await fetch(`${API_BASE}/api/v1/funnel/configs/${id}`, {
    method: 'PUT',
    headers: adminHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to save funnel config');
  return res.json();
}

export async function fetchVersionHistory(id: string) {
  const res = await fetch(`${API_BASE}/api/v1/funnel/configs/${id}/versions`);
  if (!res.ok) throw new Error('Failed to load version history');
  return res.json();
}

export async function rollbackFunnel(id: string, version: number) {
  const res = await fetch(
    `${API_BASE}/api/v1/funnel/configs/${id}/rollback/${version}`,
    { method: 'POST', headers: adminHeaders() },
  );
  if (!res.ok) throw new Error('Failed to rollback');
  return res.json();
}

export async function fetchClaims(userId: string) {
  const res = await fetch(
    `${API_BASE}/api/v1/claims?userId=${encodeURIComponent(userId)}`,
  );
  if (!res.ok) throw new Error('Failed to load claims');
  return res.json() as Promise<{ claims: ClaimRecord[]; total: number }>;
}

export async function transitionClaim(claimId: string, targetStatus: string) {
  const res = await fetch(`${API_BASE}/api/v1/claims/${claimId}/transition`, {
    method: 'POST',
    headers: adminHeaders(),
    body: JSON.stringify({ targetStatus }),
  });
  if (!res.ok) throw new Error('Failed to transition claim');
  return res.json();
}
