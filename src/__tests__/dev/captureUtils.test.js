// src/__tests__/dev/captureUtils.test.js
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ConsoleBuffer, NetworkInterceptor, getReactFiber, getComponentInfo } from '../../components/dev/captureUtils';

describe('ConsoleBuffer', () => {
  let buffer;
  let originalConsole;

  beforeEach(() => {
    originalConsole = {
      log: console.log,
      warn: console.warn,
      error: console.error,
    };
    buffer = new ConsoleBuffer(5); // max 5 entries for testing
  });

  afterEach(() => {
    buffer.detach();
    console.log = originalConsole.log;
    console.warn = originalConsole.warn;
    console.error = originalConsole.error;
  });

  it('captures console.error calls', () => {
    buffer.attach();
    console.error('test error');
    const entries = buffer.getEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0].level).toBe('error');
    expect(entries[0].message).toBe('test error');
    expect(entries[0].timestamp).toBeDefined();
  });

  it('captures console.warn calls', () => {
    buffer.attach();
    console.warn('test warning');
    const entries = buffer.getEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0].level).toBe('warn');
  });

  it('respects max size (ring buffer)', () => {
    buffer.attach();
    for (let i = 0; i < 7; i++) {
      console.log(`msg ${i}`);
    }
    const entries = buffer.getEntries();
    expect(entries).toHaveLength(5);
    expect(entries[0].message).toBe('msg 2');
    expect(entries[4].message).toBe('msg 6');
  });

  it('clears entries', () => {
    buffer.attach();
    console.error('err');
    buffer.clear();
    expect(buffer.getEntries()).toHaveLength(0);
  });

  it('detaches cleanly', () => {
    buffer.attach();
    buffer.detach();
    console.error('should not be captured');
    expect(buffer.getEntries()).toHaveLength(0);
  });
});

describe('NetworkInterceptor', () => {
  let interceptor;
  let originalFetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    interceptor = new NetworkInterceptor(5);
  });

  afterEach(() => {
    interceptor.detach();
    globalThis.fetch = originalFetch;
  });

  it('captures failed fetch calls (status >= 400)', async () => {
    interceptor.attach();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      url: '/api/grades',
      clone: () => ({ json: () => Promise.resolve({}) }),
    });

    await fetch('/api/grades');
    const errors = interceptor.getErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0].url).toBe('/api/grades');
    expect(errors[0].status).toBe(500);
  });

  it('does not capture successful requests', async () => {
    interceptor.attach();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      url: '/api/students',
      clone: () => ({ json: () => Promise.resolve({}) }),
    });

    await fetch('/api/students');
    expect(interceptor.getErrors()).toHaveLength(0);
  });

  it('respects max size', async () => {
    interceptor.attach();
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      url: '/api/test',
      clone: () => ({ json: () => Promise.resolve({}) }),
    });
    globalThis.fetch = mockFetch;

    for (let i = 0; i < 7; i++) {
      await fetch(`/api/test-${i}`);
    }
    expect(interceptor.getErrors()).toHaveLength(5);
  });
});

describe('getReactFiber', () => {
  it('returns null for non-React elements', () => {
    const div = document.createElement('div');
    expect(getReactFiber(div)).toBeNull();
  });

  it('returns fiber when __reactFiber$ key exists', () => {
    const div = document.createElement('div');
    const fakeFiber = { type: 'div', memoizedProps: {} };
    div['__reactFiber$abc123'] = fakeFiber;
    expect(getReactFiber(div)).toBe(fakeFiber);
  });
});

describe('getComponentInfo', () => {
  it('returns fallback info for non-React elements', () => {
    const div = document.createElement('div');
    div.className = 'my-class';
    const info = getComponentInfo(div);
    expect(info.name).toBe('DIV');
    expect(info.file).toBeNull();
    expect(info.props).toEqual({});
  });

  it('extracts component name from fiber', () => {
    const div = document.createElement('div');
    function TabItem() {}
    const fakeFiber = {
      return: {
        type: TabItem,
        memoizedProps: { label: 'Grades', active: true },
        _debugSource: { fileName: 'src/components/ui/Tabs.jsx', lineNumber: 42 },
        return: null,
      },
    };
    div['__reactFiber$abc123'] = fakeFiber;
    const info = getComponentInfo(div);
    expect(info.name).toBe('TabItem');
    expect(info.props).toEqual({ label: 'Grades', active: true });
    expect(info.file).toBe('src/components/ui/Tabs.jsx');
  });

  it('skips host fibers (div, span) to find nearest component', () => {
    const div = document.createElement('div');
    function MyComponent() {}
    const fakeFiber = {
      type: 'span',
      return: {
        type: 'div',
        return: {
          type: MyComponent,
          memoizedProps: { id: 1 },
          _debugSource: null,
          return: null,
        },
      },
    };
    div['__reactFiber$abc123'] = fakeFiber;
    const info = getComponentInfo(div);
    expect(info.name).toBe('MyComponent');
  });
});

import { buildPayload } from '../../components/dev/captureUtils';

describe('buildPayload', () => {
  it('builds a bug payload with all fields', () => {
    const payload = buildPayload({
      type: 'bug',
      description: 'Button does not work',
      screenshot: 'data:image/jpeg;base64,abc123',
      component: { name: 'Button', file: 'src/components/ui/Button.jsx', props: { disabled: false }, storeSlice: null },
      consoleEntries: [{ level: 'error', message: 'TypeError', timestamp: '2026-04-04T10:00:00Z' }],
      networkErrors: [{ method: 'GET', url: '/api/data', status: 500, timestamp: '2026-04-04T10:00:00Z' }],
    });

    expect(payload.type).toBe('bug');
    expect(payload.url).toBeDefined();
    expect(payload.description).toBe('Button does not work');
    expect(payload.screenshot).toBe('data:image/jpeg;base64,abc123');
    expect(payload.component.name).toBe('Button');
    expect(payload.console).toHaveLength(1);
    expect(payload.network).toHaveLength(1);
    expect(payload.viewport).toBeDefined();
    expect(payload.timestamp).toBeDefined();
  });

  it('builds a feature payload without component/console/network', () => {
    const payload = buildPayload({
      type: 'feature',
      description: 'Add export button',
      screenshot: 'data:image/jpeg;base64,xyz',
    });

    expect(payload.type).toBe('feature');
    expect(payload.component).toBeUndefined();
    expect(payload.console).toBeUndefined();
    expect(payload.network).toBeUndefined();
    expect(payload.screenshot).toBe('data:image/jpeg;base64,xyz');
  });
});
