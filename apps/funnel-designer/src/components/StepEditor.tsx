import type { FunnelStep, FunnelField, FunnelFieldType } from '../types';
import { FIELD_TYPES, generateId } from '../types';

interface StepEditorProps {
  step: FunnelStep;
  onChange: (step: FunnelStep) => void;
  onDelete: () => void;
}

export function StepEditor({ step, onChange, onDelete }: StepEditorProps) {
  const updateField = (fieldId: string, updates: Partial<FunnelField>) => {
    onChange({
      ...step,
      fields: step.fields.map((f) =>
        f.id === fieldId ? { ...f, ...updates } : f,
      ),
    });
  };

  const addField = () => {
    const id = generateId('field');
    const newField: FunnelField = {
      id,
      name: `field_${id.slice(-6)}`,
      label: 'New field',
      type: 'text',
      required: false,
    };
    onChange({ ...step, fields: [...step.fields, newField] });
  };

  const removeField = (fieldId: string) => {
    onChange({
      ...step,
      fields: step.fields.filter((f) => f.id !== fieldId),
    });
  };

  const moveField = (fieldId: string, direction: -1 | 1) => {
    const idx = step.fields.findIndex((f) => f.id === fieldId);
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= step.fields.length) return;
    const fields = [...step.fields];
    [fields[idx], fields[newIdx]] = [fields[newIdx], fields[idx]];
    onChange({ ...step, fields });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <h3 className="text-lg font-bold text-slate-900">Edit step</h3>
        <button
          type="button"
          onClick={onDelete}
          className="text-sm font-medium text-red-600 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50"
        >
          Delete step
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Title</label>
          <input
            type="text"
            value={step.title}
            onChange={(e) => onChange({ ...step, title: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Description</label>
          <textarea
            value={step.description ?? ''}
            onChange={(e) => onChange({ ...step, description: e.target.value })}
            rows={2}
            className="input-field resize-none"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-slate-900">Fields</h4>
          <button
            type="button"
            onClick={addField}
            className="text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            + Add field
          </button>
        </div>

        {step.fields.length === 0 ? (
          <p className="text-sm text-slate-500 italic py-8 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            No fields — this step acts as a review/summary step
          </p>
        ) : (
          <div className="space-y-3">
            {step.fields.map((field, idx) => (
              <FieldEditor
                key={field.id}
                field={field}
                onChange={(updates) => updateField(field.id, updates)}
                onRemove={() => removeField(field.id)}
                onMoveUp={() => moveField(field.id, -1)}
                onMoveDown={() => moveField(field.id, 1)}
                canMoveUp={idx > 0}
                canMoveDown={idx < step.fields.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface FieldEditorProps {
  field: FunnelField;
  onChange: (updates: Partial<FunnelField>) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

function FieldEditor({
  field,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}: FieldEditorProps) {
  const needsOptions = field.type === 'select' || field.type === 'radio';

  return (
    <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/80 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {field.type}
        </span>
        <div className="flex items-center gap-0.5">
          <button type="button" onClick={onMoveUp} disabled={!canMoveUp} className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white rounded-lg disabled:opacity-30">↑</button>
          <button type="button" onClick={onMoveDown} disabled={!canMoveDown} className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white rounded-lg disabled:opacity-30">↓</button>
          <button type="button" onClick={onRemove} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg ml-0.5">×</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Label</label>
          <input
            type="text"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
            className="input-field !py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Field name</label>
          <input
            type="text"
            value={field.name}
            onChange={(e) => onChange({ name: e.target.value })}
            className="input-field !py-2 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Type</label>
          <select
            value={field.type}
            onChange={(e) => {
              const type = e.target.value as FunnelFieldType;
              const updates: Partial<FunnelField> = { type };
              if ((type === 'select' || type === 'radio') && !field.options) {
                updates.options = [{ label: 'Option 1', value: 'option_1' }];
              }
              onChange(updates);
            }}
            className="input-field !py-2"
          >
            {FIELD_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Placeholder</label>
          <input
            type="text"
            value={field.placeholder ?? ''}
            onChange={(e) => onChange({ placeholder: e.target.value })}
            className="input-field !py-2"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={field.required ?? false}
          onChange={(e) => onChange({ required: e.target.checked })}
          className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        Required field
      </label>

      {needsOptions && (
        <OptionsEditor
          options={field.options ?? []}
          onChange={(options) => onChange({ options })}
        />
      )}
    </div>
  );
}

function OptionsEditor({
  options,
  onChange,
}: {
  options: { label: string; value: string }[];
  onChange: (options: { label: string; value: string }[]) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-500">Options</label>
      {options.map((opt, i) => (
        <div key={i} className="flex gap-2">
          <input
            type="text"
            value={opt.label}
            placeholder="Label"
            onChange={(e) => {
              const next = [...options];
              next[i] = { ...next[i], label: e.target.value };
              onChange(next);
            }}
            className="input-field !py-2 flex-1"
          />
          <input
            type="text"
            value={opt.value}
            placeholder="Value"
            onChange={(e) => {
              const next = [...options];
              next[i] = { ...next[i], value: e.target.value };
              onChange(next);
            }}
            className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded font-mono"
          />
          <button
            type="button"
            onClick={() => onChange(options.filter((_, j) => j !== i))}
            className="text-red-400 hover:text-red-600 px-1"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...options, { label: 'New option', value: `option_${options.length + 1}` }])}
        className="text-xs font-semibold text-brand-600 hover:text-brand-700"
      >
        + Add option
      </button>
    </div>
  );
}
