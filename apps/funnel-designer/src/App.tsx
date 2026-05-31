import { useState, useEffect, useCallback } from 'react';
import {
  fetchFunnelConfigs,
  fetchFunnelConfig,
  updateFunnelConfig,
  fetchVersionHistory,
  rollbackFunnel,
} from './api';
import { StepList } from './components/StepList';
import { StepEditor } from './components/StepEditor';
import { ClaimsPanel } from './components/ClaimsPanel';
import { Layout, MobileNav } from './components/Layout';
import type {
  FunnelConfigEntity,
  FunnelConfigJson,
  FunnelStep,
  FunnelVersionEntity,
} from './types';
import { generateId } from './types';

export default function App() {
  const [configs, setConfigs] = useState<FunnelConfigEntity[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [config, setConfig] = useState<FunnelConfigJson | null>(null);
  const [entityMeta, setEntityMeta] = useState<FunnelConfigEntity | null>(null);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [versions, setVersions] = useState<FunnelVersionEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showVersions, setShowVersions] = useState(false);
  const [changelog, setChangelog] = useState('');
  const [activeView, setActiveView] = useState<'funnel' | 'claims'>('funnel');

  const loadConfigs = useCallback(async () => {
    try {
      const data = await fetchFunnelConfigs();
      setConfigs(data);
      if (data.length > 0 && !selectedId) {
        setSelectedId(data[0].id);
      }
    } catch {
      setMessage({ type: 'error', text: 'Could not connect to API. Is the claim service running?' });
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadConfigs();
  }, [loadConfigs]);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    Promise.all([
      fetchFunnelConfig(selectedId),
      fetchVersionHistory(selectedId),
    ])
      .then(([entity, vers]) => {
        setEntityMeta(entity);
        setConfig(entity.config);
        setVersions(vers);
        setSelectedStepId(entity.config.steps[0]?.id ?? null);
      })
      .catch(() => setMessage({ type: 'error', text: 'Failed to load funnel' }))
      .finally(() => setLoading(false));
  }, [selectedId]);

  const selectedStep = config?.steps.find((s) => s.id === selectedStepId) ?? null;

  const updateSteps = (steps: FunnelStep[]) => {
    if (!config) return;
    setConfig({ ...config, steps });
  };

  const updateStep = (step: FunnelStep) => {
    if (!config) return;
    setConfig({
      ...config,
      steps: config.steps.map((s) => (s.id === step.id ? step : s)),
    });
  };

  const addStep = () => {
    if (!config) return;
    const id = generateId('step');
    const newStep: FunnelStep = {
      id,
      title: 'New step',
      description: '',
      fields: [],
    };
    setConfig({ ...config, steps: [...config.steps, newStep] });
    setSelectedStepId(id);
  };

  const deleteStep = (stepId: string) => {
    if (!config || config.steps.length <= 1) return;
    const steps = config.steps.filter((s) => s.id !== stepId);
    setConfig({ ...config, steps });
    if (selectedStepId === stepId) {
      setSelectedStepId(steps[0]?.id ?? null);
    }
  };

  const handleSave = async () => {
    if (!selectedId || !config || !entityMeta) return;
    setSaving(true);
    setMessage(null);
    try {
      const updated = await updateFunnelConfig(selectedId, {
        name: entityMeta.name,
        config,
        isActive: entityMeta.isActive,
        abVariant: entityMeta.abVariant ?? undefined,
        changelog: changelog || `Updated funnel configuration`,
      });
      setEntityMeta(updated);
      setConfig(updated.config);
      setVersions(await fetchVersionHistory(selectedId));
      setChangelog('');
      setMessage({ type: 'success', text: `Published as version ${updated.version}` });
    } catch {
      setMessage({ type: 'error', text: 'Failed to save. Check API key in .env' });
    } finally {
      setSaving(false);
    }
  };

  const handleRollback = async (version: number) => {
    if (!selectedId) return;
    setSaving(true);
    try {
      const updated = await rollbackFunnel(selectedId, version);
      setEntityMeta(updated);
      setConfig(updated.config);
      setVersions(await fetchVersionHistory(selectedId));
      setMessage({ type: 'success', text: `Restored to version ${version}` });
      setShowVersions(false);
    } catch {
      setMessage({ type: 'error', text: 'Rollback failed' });
    } finally {
      setSaving(false);
    }
  };

  const toolbar = (
    <>
      {activeView === 'funnel' && (
        <>
          <select
            value={selectedId ?? ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="input-field !py-2 !w-auto min-w-[180px] bg-white/10 border-white/10 text-white text-sm [&>option]:text-slate-900"
          >
            {configs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · v{c.version}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowVersions(!showVersions)}
            className="btn-secondary !border-white/10 !bg-white/5 !text-white hover:!bg-white/10 text-sm"
          >
            History · {versions.length}
          </button>
          <button type="button" onClick={handleSave} disabled={saving} className="btn-primary !shadow-lg">
            {saving ? 'Publishing…' : 'Publish'}
          </button>
        </>
      )}
    </>
  );

  if (loading && configs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading workspace…</p>
        </div>
      </div>
    );
  }

  return (
    <Layout activeView={activeView} onViewChange={setActiveView} toolbar={toolbar}>
      <MobileNav activeView={activeView} onViewChange={setActiveView} />

      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.type === 'success' ? '✓' : '!'} {message.text}
        </div>
      )}

      {showVersions && activeView === 'funnel' && (
        <div className="card p-5 mb-4">
          <h3 className="font-semibold text-slate-900 mb-3">Version history</h3>
          <div className="space-y-1 max-h-52 overflow-y-auto">
            {versions.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-slate-50 text-sm"
              >
                <div>
                  <span className="font-semibold text-brand-700">v{v.version}</span>
                  <span className="text-slate-500 ml-2">{v.changelog}</span>
                  <span className="text-slate-400 ml-2 text-xs">
                    {new Date(v.createdAt).toLocaleString()}
                  </span>
                </div>
                {v.version !== entityMeta?.version && (
                  <button
                    type="button"
                    onClick={() => handleRollback(v.version)}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Restore
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeView === 'claims' ? (
        <ClaimsPanel userId="demo-user-123" />
      ) : (
        <div className="grid grid-cols-12 gap-5">
          <aside className="col-span-12 lg:col-span-3 space-y-4">
            <div className="card p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-900">Funnel steps</h2>
                <button type="button" onClick={addStep} className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                  + Add
                </button>
              </div>
              {config && (
                <StepList
                  steps={config.steps}
                  selectedStepId={selectedStepId}
                  onSelectStep={setSelectedStepId}
                  onReorder={updateSteps}
                />
              )}
            </div>

            {config && entityMeta && (
              <div className="card p-4 space-y-4">
                <h2 className="font-semibold text-slate-900">Settings</h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Submit label</label>
                  <input
                    type="text"
                    value={config.submitLabel ?? ''}
                    onChange={(e) => setConfig({ ...config, submitLabel: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Success message</label>
                  <textarea
                    value={config.successMessage ?? ''}
                    onChange={(e) => setConfig({ ...config, successMessage: e.target.value })}
                    rows={2}
                    className="input-field resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Brand color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={config.theme?.primaryColor ?? '#0d9488'}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          theme: { ...config.theme, primaryColor: e.target.value },
                        })
                      }
                      className="h-10 w-14 rounded-lg cursor-pointer border border-slate-200"
                    />
                    <span className="text-xs font-mono text-slate-500">{config.theme?.primaryColor ?? '#0d9488'}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">A/B variant</label>
                  <input
                    type="text"
                    value={entityMeta.abVariant ?? ''}
                    onChange={(e) =>
                      setEntityMeta({ ...entityMeta, abVariant: e.target.value || null })
                    }
                    placeholder="A, B, control…"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Changelog</label>
                  <input
                    type="text"
                    value={changelog}
                    onChange={(e) => setChangelog(e.target.value)}
                    placeholder="What changed?"
                    className="input-field"
                  />
                </div>
              </div>
            )}
          </aside>

          <section className="col-span-12 lg:col-span-5">
            <div className="card p-6 min-h-[520px]">
              {selectedStep ? (
                <StepEditor
                  step={selectedStep}
                  onChange={updateStep}
                  onDelete={() => deleteStep(selectedStep.id)}
                />
              ) : (
                <p className="text-slate-400 text-center py-16">Select a step to edit</p>
              )}
            </div>
          </section>

          <aside className="col-span-12 lg:col-span-4">
            <div className="card p-4 sticky top-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">Live preview</p>
              {config && selectedStep && (
                <div className="rounded-xl border border-slate-100 overflow-hidden bg-gradient-to-b from-slate-50 to-white">
                  <div
                    className="h-1"
                    style={{
                      background: `linear-gradient(90deg, ${config.theme?.primaryColor ?? '#0d9488'} ${((config.steps.findIndex((s) => s.id === selectedStepId) + 1) / config.steps.length) * 100}%, #e2e8f0 0)`,
                    }}
                  />
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-slate-900">{selectedStep.title}</h3>
                    {selectedStep.description && (
                      <p className="text-sm text-slate-500 mt-1">{selectedStep.description}</p>
                    )}
                    <div className="mt-5 space-y-4">
                      {selectedStep.fields.length === 0 ? (
                        <p className="text-sm text-slate-400 italic py-4 text-center rounded-lg bg-white border border-dashed border-slate-200">
                          Review step
                        </p>
                      ) : (
                        selectedStep.fields.map((field) => (
                          <div key={field.id}>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                              {field.label}
                              {field.required && <span className="text-red-500">*</span>}
                            </label>
                            <div className="h-10 rounded-xl bg-white border border-slate-200 px-3 flex items-center text-sm text-slate-400">
                              {field.placeholder ?? field.type}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <button
                      type="button"
                      className="w-full mt-6 py-2.5 rounded-xl text-sm font-semibold text-white"
                      style={{ backgroundColor: config.theme?.primaryColor ?? '#0d9488' }}
                    >
                      {config.submitLabel ?? 'Submit claim'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </Layout>
  );
}
