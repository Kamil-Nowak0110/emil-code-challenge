import { useCallback, useEffect, useState } from 'react';
import {
  fetchClaims,
  transitionClaim,
  type ClaimRecord,
} from '../api';

const STATUS_STYLES: Record<string, string> = {
  open: 'bg-sky-100 text-sky-800 ring-1 ring-sky-200/60',
  in_review: 'bg-amber-100 text-amber-900 ring-1 ring-amber-200/60',
  closed: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200/60',
};

const NEXT_STATUS: Record<string, { label: string; status: string } | null> = {
  open: { label: 'Start review', status: 'in_review' },
  in_review: { label: 'Close claim', status: 'closed' },
  closed: null,
};

interface ClaimsPanelProps {
  userId?: string;
}

export function ClaimsPanel({ userId = 'demo-user-123' }: ClaimsPanelProps) {
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchClaims(userId);
      setClaims(data.claims);
    } catch {
      setError('Failed to load claims. Is the API running?');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleTransition = async (claimId: string, targetStatus: string) => {
    setActingId(claimId);
    try {
      await transitionClaim(claimId, targetStatus);
      await load();
    } catch {
      setError('Transition failed. Check API key.');
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Claims inbox</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Submissions for <span className="font-mono text-slate-700">{userId}</span>
          </p>
        </div>
        <button type="button" onClick={load} className="btn-secondary text-sm">
          Refresh
        </button>
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-100">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin" />
          </div>
        ) : claims.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="font-medium text-slate-700">No claims yet</p>
            <p className="text-sm text-slate-500 mt-1">Submit a claim via the widget to see it here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <th className="pb-3 px-2 font-semibold">Policy</th>
                  <th className="pb-3 px-2 font-semibold">Type</th>
                  <th className="pb-3 px-2 font-semibold">Status</th>
                  <th className="pb-3 px-2 font-semibold">Submitted</th>
                  <th className="pb-3 px-2 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {claims.map((claim) => {
                  const next = NEXT_STATUS[claim.status];
                  return (
                    <tr key={claim.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-2 font-mono text-xs font-medium text-slate-800">
                        {claim.policyNumber}
                      </td>
                      <td className="py-4 px-2 text-slate-700 capitalize">
                        {claim.claimType.replace(/_/g, ' ')}
                      </td>
                      <td className="py-4 px-2">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[claim.status] ?? ''}`}
                        >
                          {claim.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-4 px-2 text-slate-500 tabular-nums">
                        {new Date(claim.createdAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="py-4 px-2 text-right">
                        {next ? (
                          <button
                            type="button"
                            disabled={actingId === claim.id}
                            onClick={() => handleTransition(claim.id, next.status)}
                            className="btn-primary !py-1.5 !px-3 !text-xs"
                          >
                            {actingId === claim.id ? '…' : next.label}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Complete</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
