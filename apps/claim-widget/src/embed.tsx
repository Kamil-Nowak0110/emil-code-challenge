import { createRoot, Root } from 'react-dom/client';
import { ClaimWizard } from './ClaimWizard';
import type { WidgetConfig } from './types';
import widgetStyles from './styles.css?inline';

let root: Root | null = null;
let hostElement: HTMLElement | null = null;
let shadowRoot: ShadowRoot | null = null;
let createdHost = false;

function resolveContainer(container?: string | HTMLElement): HTMLElement {
  if (!container) {
    const el = document.createElement('div');
    el.id = 'emil-claim-widget-host';
    document.body.appendChild(el);
    createdHost = true;
    return el;
  }
  if (typeof container === 'string') {
    const el = document.querySelector(container);
    if (!el) throw new Error(`Container '${container}' not found`);
    return el as HTMLElement;
  }
  return container;
}

function init(config: WidgetConfig): void {
  if (!config.apiUrl) throw new Error('apiUrl is required');
  if (!config.userId) throw new Error('userId is required');

  destroy();

  hostElement = resolveContainer(config.container);
  hostElement.classList.add('emil-claim-widget-host');

  shadowRoot =
    hostElement.shadowRoot ?? hostElement.attachShadow({ mode: 'open' });
  shadowRoot.innerHTML = '';

  const style = document.createElement('style');
  style.textContent = widgetStyles;
  shadowRoot.appendChild(style);

  const mount = document.createElement('div');
  mount.className = 'emil-claim-widget';
  shadowRoot.appendChild(mount);

  root = createRoot(mount);
  root.render(<ClaimWizard config={config} />);
}

function destroy(): void {
  root?.unmount();
  root = null;

  const shadow = shadowRoot;
  shadowRoot = null;

  if (hostElement) {
    if (shadow) {
      shadow.innerHTML = '';
    }
    hostElement.classList.remove('emil-claim-widget-host');
    if (createdHost) {
      hostElement.remove();
      createdHost = false;
    }
    hostElement = null;
  }
}

window.EmilClaimWidget = { init, destroy };

export { init, destroy };
