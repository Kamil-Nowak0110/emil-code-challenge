import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClaimWizard } from './ClaimWizard';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-xl mx-auto mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 mb-2">
          Widget preview
        </p>
        <h1 className="text-2xl font-bold text-slate-900">Customer claim experience</h1>
        <p className="text-slate-500 mt-2 text-sm">
          This is how the embeddable widget appears on your policyholder portal.
        </p>
      </div>
      <ClaimWizard
        config={{
          apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
          userId: 'demo-user-123',
          funnelSlug: 'default',
        }}
      />
    </div>
  </StrictMode>,
);
