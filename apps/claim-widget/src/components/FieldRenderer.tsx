import type { FunnelField, ClaimFormData } from '../types';

interface FieldRendererProps {
  field: FunnelField;
  value: string | boolean;
  error?: string;
  onChange: (name: string, value: string | boolean) => void;
  primaryColor: string;
  borderRadius: string;
}

export function FieldRenderer({
  field,
  value,
  error,
  onChange,
  primaryColor,
  borderRadius,
}: FieldRendererProps) {
  const inputClass = error ? 'widget-input-error' : 'widget-input';
  const style = { borderRadius };

  const renderInput = () => {
    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            id={field.id}
            name={field.name}
            value={String(value ?? '')}
            placeholder={field.placeholder}
            rows={4}
            className={inputClass}
            style={style}
            onChange={(e) => onChange(field.name, e.target.value)}
          />
        );
      case 'select':
        return (
          <select
            id={field.id}
            name={field.name}
            value={String(value ?? '')}
            className={`${inputClass} appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat`}
            style={{
              ...style,
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
            }}
            onChange={(e) => onChange(field.name, e.target.value)}
          >
            <option value="">Please select…</option>
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );
      case 'radio':
        return (
          <div className="space-y-2">
            {field.options?.map((opt) => (
              <label
                key={opt.value}
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  value === opt.value
                    ? 'border-brand-500 bg-brand-50/50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name={field.name}
                  value={opt.value}
                  checked={value === opt.value}
                  onChange={() => onChange(field.name, opt.value)}
                  style={{ accentColor: primaryColor }}
                  className="h-4 w-4"
                />
                <span className="text-sm font-medium text-slate-700">{opt.label}</span>
              </label>
            ))}
          </div>
        );
      case 'checkbox':
        return (
          <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
            <input
              type="checkbox"
              id={field.id}
              name={field.name}
              checked={Boolean(value)}
              onChange={(e) => onChange(field.name, e.target.checked)}
              style={{ accentColor: primaryColor }}
              className="h-4 w-4 mt-0.5"
            />
            <span className="text-sm text-slate-700">{field.label}</span>
          </label>
        );
      default:
        return (
          <input
            id={field.id}
            type={field.type}
            name={field.name}
            value={String(value ?? '')}
            placeholder={field.placeholder}
            className={inputClass}
            style={style}
            onChange={(e) => onChange(field.name, e.target.value)}
          />
        );
    }
  };

  if (field.type === 'checkbox') {
    return (
      <div className="mb-5">
        {renderInput()}
        {error && <p className="mt-1.5 text-sm text-red-600 font-medium">{error}</p>}
      </div>
    );
  }

  return (
    <div className="mb-5">
      <label htmlFor={field.id} className="widget-label">
        {field.label}
        {field.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {renderInput()}
      {error && <p className="mt-1.5 text-sm text-red-600 font-medium">{error}</p>}
    </div>
  );
}

interface ReviewStepProps {
  formData: ClaimFormData;
  fields: FunnelField[];
}

export function ReviewStep({ formData, fields }: ReviewStepProps) {
  const allFields = fields.filter((f) => f.type !== 'checkbox');

  return (
    <dl className="divide-y divide-slate-200/80">
      {allFields.map((field) => {
        const val = formData[field.name];
        let display = String(val ?? '—');
        if (field.type === 'select' || field.type === 'radio') {
          display = field.options?.find((o) => o.value === val)?.label ?? display;
        }
        return (
          <div key={field.id} className="flex flex-col sm:flex-row sm:gap-4 py-3 first:pt-0 last:pb-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400 sm:w-2/5 shrink-0">
              {field.label}
            </dt>
            <dd className="text-sm font-medium text-slate-900 sm:w-3/5">{display}</dd>
          </div>
        );
      })}
    </dl>
  );
}
