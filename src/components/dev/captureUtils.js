import html2canvas from 'html2canvas';

/**
 * Ring buffer that intercepts console.log/warn/error.
 * Dev-only — never imported in production builds.
 */
export class ConsoleBuffer {
  constructor(maxSize = 50) {
    this._max = maxSize;
    this._entries = [];
    this._originals = {};
    this._attached = false;
  }

  attach() {
    if (this._attached) return;
    this._attached = true;
    ['log', 'warn', 'error'].forEach((level) => {
      const original = console[level];
      this._originals[level] = typeof original === 'function' ? original.bind(console) : null;
      console[level] = (...args) => {
        this._push({ level, message: args.map(String).join(' '), timestamp: new Date().toISOString() });
        if (typeof this._originals[level] === 'function') {
          this._originals[level](...args);
        }
      };
    });
  }

  detach() {
    if (!this._attached) return;
    ['log', 'warn', 'error'].forEach((level) => {
      if (this._originals[level]) console[level] = this._originals[level];
    });
    this._originals = {};
    this._attached = false;
  }

  _push(entry) {
    this._entries.push(entry);
    if (this._entries.length > this._max) {
      this._entries.shift();
    }
  }

  getEntries() {
    return [...this._entries];
  }

  clear() {
    this._entries = [];
  }
}

/**
 * Intercepts fetch() and records responses with status >= 400.
 * Uses a property descriptor so that even if globalThis.fetch is
 * reassigned after attach() (e.g. by a test mock), every call still
 * flows through the interceptor.
 */
export class NetworkInterceptor {
  constructor(maxSize = 50) {
    this._max = maxSize;
    this._errors = [];
    this._underlying = null;
    this._descriptor = null;
    this._attached = false;
  }

  attach() {
    if (this._attached) return;
    this._attached = true;

    // Save the original fetch bound to globalThis (native fetch requires correct `this`)
    this._underlying = globalThis.fetch.bind(globalThis);
    this._descriptor = Object.getOwnPropertyDescriptor(globalThis, 'fetch');

    const self = this;
    Object.defineProperty(globalThis, 'fetch', {
      configurable: true,
      enumerable: true,
      get() {
        // Return a function that wraps whatever _underlying currently is
        return async function interceptedFetch(...args) {
          const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || String(args[0]);
          const method = args[1]?.method || 'GET';
          const response = await self._underlying(...args);
          if (response.status >= 400) {
            self._push({
              method,
              url,
              status: response.status,
              statusText: response.statusText,
              timestamp: new Date().toISOString(),
            });
          }
          return response;
        };
      },
      set(newFetch) {
        // When someone reassigns globalThis.fetch (e.g. a test mock),
        // capture it as the new underlying implementation
        self._underlying = typeof newFetch === 'function' ? newFetch.bind(globalThis) : newFetch;
      },
    });
  }

  detach() {
    if (!this._attached) return;
    // Restore original property descriptor or just set the value back
    if (this._descriptor) {
      Object.defineProperty(globalThis, 'fetch', this._descriptor);
    } else {
      delete globalThis.fetch;
      globalThis.fetch = this._underlying;
    }
    this._underlying = null;
    this._descriptor = null;
    this._attached = false;
  }

  _push(entry) {
    this._errors.push(entry);
    if (this._errors.length > this._max) {
      this._errors.shift();
    }
  }

  getErrors() {
    return [...this._errors];
  }

  clear() {
    this._errors = [];
  }
}

/**
 * Find the React fiber attached to a DOM element.
 * React 19 attaches fibers as __reactFiber$<random> properties.
 */
export function getReactFiber(element) {
  if (!element) return null;
  const key = Object.keys(element).find((k) => k.startsWith('__reactFiber$'));
  return key ? element[key] : null;
}

/**
 * Walk up the fiber tree from a DOM element to find the nearest
 * React component (function or class) and extract its info.
 */
export function getComponentInfo(element) {
  const fallback = {
    name: element?.tagName || 'UNKNOWN',
    file: null,
    props: {},
    storeSlice: null,
  };

  try {
    let fiber = getReactFiber(element);
    if (!fiber) return fallback;

    // Walk up to find nearest function/class component (skip host fibers like 'div', 'span')
    let current = fiber;
    while (current) {
      if (typeof current.type === 'function') {
        const name = current.type.displayName || current.type.name || 'Anonymous';
        const file = current._debugSource?.fileName || null;
        const props = _safeCloneProps(current.memoizedProps);
        return { name, file, props, storeSlice: null };
      }
      current = current.return;
    }

    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Shallow-clone props, omitting children and functions to keep payload small.
 */
function _safeCloneProps(props) {
  if (!props) return {};
  const clone = {};
  for (const [key, value] of Object.entries(props)) {
    if (key === 'children') continue;
    if (typeof value === 'function') continue;
    if (typeof value === 'object' && value !== null) {
      clone[key] = '[Object]';
    } else {
      clone[key] = value;
    }
  }
  return clone;
}

/**
 * Capture the current viewport as a compressed JPEG base64 string.
 */
export async function takeScreenshot() {
  try {
    const canvas = await html2canvas(document.body, {
      useCORS: true,
      scale: 1,
      logging: false,
      width: Math.min(window.innerWidth, 1920),
    });
    return canvas.toDataURL('image/jpeg', 0.7);
  } catch {
    return null;
  }
}

/**
 * Build a structured payload for the orchestrator.
 */
export function buildPayload({ type, description, screenshot, component, consoleEntries, networkErrors }) {
  const base = {
    type,
    url: window.location.pathname + window.location.search,
    screenshot,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    description,
    timestamp: new Date().toISOString(),
  };

  if (type === 'bug') {
    base.component = component || undefined;
    base.console = consoleEntries || undefined;
    base.network = networkErrors || undefined;
  }

  return base;
}
