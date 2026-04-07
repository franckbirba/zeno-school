/**
 * Smoke test — Landing page post-refactor (Issue #17)
 *
 * Validates:
 *  1. All JSON data files (landing.json, comparisons.json, modules.json, pricing.json) parse correctly
 *  2. JSON data files have expected top-level structure
 *  3. All .md doc files referenced from the landing page exist on disk
 *  4. Local asset files referenced from the landing HTML exist (favicons, logo, images)
 *  5. The landing HTML itself and its companion pages exist
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// ── Paths ──────────────────────────────────────────────────────────────────────
const ROOT = path.resolve(__dirname, '..', '..', '..');
const DOCS_DESIGN = path.join(ROOT, 'docs', 'design');
const DATA_DIR = path.join(DOCS_DESIGN, 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');

// ── Helpers ────────────────────────────────────────────────────────────────────
function readJSON(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw);
}

// ── 1. JSON data files parse correctly ─────────────────────────────────────────
describe('JSON data files are valid', () => {
  const jsonFiles = [
    'landing.json',
    'comparisons.json',
    'modules.json',
    'pricing.json',
  ];

  it.each(jsonFiles)('%s exists in docs/design/data/', (file) => {
    const filePath = path.join(DATA_DIR, file);
    expect(fs.existsSync(filePath), `${file} should exist`).toBe(true);
  });

  it.each(jsonFiles)('%s parses as valid JSON', (file) => {
    const filePath = path.join(DATA_DIR, file);
    expect(() => readJSON(filePath)).not.toThrow();
  });
});

// ── 2. JSON structure checks ───────────────────────────────────────────────────
describe('landing.json has expected structure', () => {
  let data;

  beforeAll(() => {
    data = readJSON(path.join(DATA_DIR, 'landing.json'));
  });

  it('has meta section with title and version', () => {
    expect(data.meta).toBeDefined();
    expect(data.meta.title).toBeTruthy();
    expect(data.meta.version).toBeTruthy();
  });

  it('has stats array with at least 1 entry', () => {
    expect(Array.isArray(data.stats)).toBe(true);
    expect(data.stats.length).toBeGreaterThan(0);
    expect(data.stats[0]).toHaveProperty('value');
    expect(data.stats[0]).toHaveProperty('label');
  });

  it('has hero section', () => {
    expect(data.hero).toBeDefined();
    expect(data.hero.badge).toBeTruthy();
    expect(data.hero.titleLine1).toBeTruthy();
  });

  it('has features section with domains', () => {
    expect(data.features).toBeDefined();
    expect(Array.isArray(data.features.domains)).toBe(true);
    expect(data.features.domains.length).toBeGreaterThan(0);
  });

  it('has gallery section with slides', () => {
    expect(data.gallery).toBeDefined();
    expect(Array.isArray(data.gallery.slides)).toBe(true);
    expect(data.gallery.slides.length).toBeGreaterThan(0);
  });

  it('has integrations section with production array', () => {
    expect(data.integrations).toBeDefined();
    expect(Array.isArray(data.integrations.production)).toBe(true);
    expect(data.integrations.production.length).toBeGreaterThan(0);
  });

  it('has architecture section', () => {
    expect(data.architecture).toBeDefined();
    expect(Array.isArray(data.architecture.pipeline)).toBe(true);
    expect(data.architecture.pipeline.length).toBeGreaterThan(0);
  });

  it('has limits array', () => {
    expect(Array.isArray(data.limits)).toBe(true);
    expect(data.limits.length).toBeGreaterThan(0);
  });

  it('has roadmap array', () => {
    expect(Array.isArray(data.roadmap)).toBe(true);
    expect(data.roadmap.length).toBeGreaterThan(0);
  });

  it('has footer section', () => {
    expect(data.footer).toBeDefined();
    expect(data.footer.tagline).toBeTruthy();
  });
});

describe('comparisons.json has expected structure', () => {
  let data;

  beforeAll(() => {
    data = readJSON(path.join(DATA_DIR, 'comparisons.json'));
  });

  it('is an array of comparisons', () => {
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
  });

  it('each comparison has required fields', () => {
    for (const comp of data) {
      expect(comp.id).toBeTruthy();
      expect(comp.tabLabel).toBeTruthy();
      expect(comp.title).toBeTruthy();
      expect(comp.competitor).toBeTruthy();
      expect(Array.isArray(comp.rows)).toBe(true);
      expect(comp.rows.length).toBeGreaterThan(0);
      expect(comp.verdict).toBeDefined();
    }
  });
});

describe('modules.json has expected structure', () => {
  let data;

  beforeAll(() => {
    data = readJSON(path.join(DATA_DIR, 'modules.json'));
  });

  it('is an array of module groups', () => {
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
  });

  it('each group has a group name and rows array', () => {
    for (const group of data) {
      expect(group.group).toBeTruthy();
      expect(Array.isArray(group.rows)).toBe(true);
      expect(group.rows.length).toBeGreaterThan(0);
    }
  });

  it('each row has category, feature, statusText and description', () => {
    for (const group of data) {
      for (const row of group.rows) {
        expect(row.category).toBeTruthy();
        expect(row.feature).toBeTruthy();
        expect(row.statusText).toBeTruthy();
        expect(row.description).toBeTruthy();
      }
    }
  });
});

describe('pricing.json has expected structure', () => {
  let data;

  beforeAll(() => {
    data = readJSON(path.join(DATA_DIR, 'pricing.json'));
  });

  it('has zeno pricing config', () => {
    expect(data.zeno).toBeDefined();
    expect(data.zeno.baseMonthly).toBeGreaterThan(0);
    expect(data.zeno.weights).toBeDefined();
    expect(Array.isArray(data.zeno.hosting)).toBe(true);
  });

  it('has saas pricing config with known competitors', () => {
    expect(data.saas).toBeDefined();
    const expectedCompetitors = ['hubspot', 'make', 'brevo', 'fillout', 'calendly', 'pandadoc', 'lemlist', 'powerbi', 'odoo'];
    for (const key of expectedCompetitors) {
      expect(data.saas[key], `saas.${key} should exist`).toBeDefined();
    }
  });
});

// ── 3. Referenced .md doc files exist ──────────────────────────────────────────
describe('Referenced doc files exist on disk', () => {
  // These are the .md files linked from the landing page (zeno-vs-stack.html)
  // via md-viewer.html?src=/docs/... or directly referenced
  const docFiles = [
    'docs/guides/ONBOARDING.md',
    'docs/guides/CLAUDE_COMMANDS.md',
    'docs/architecture/DESIGN_GUIDELINES.md',
    'docs/guides/CONTRIBUTING.md',
    'docs/BACKLOG.md',
  ];

  it.each(docFiles)('%s exists', (docPath) => {
    const fullPath = path.join(ROOT, docPath);
    expect(fs.existsSync(fullPath), `${docPath} should exist`).toBe(true);
  });
});

// ── 4. Landing HTML files exist ────────────────────────────────────────────────
describe('Landing page HTML files exist', () => {
  const htmlFiles = [
    'docs/design/zeno-vs-stack.html',   // main landing page
    'docs/design/onboarding-dev.html',  // developer onboarding page
    'docs/design/md-viewer.html',       // markdown viewer used by doc links
  ];

  it.each(htmlFiles)('%s exists', (htmlPath) => {
    const fullPath = path.join(ROOT, htmlPath);
    expect(fs.existsSync(fullPath), `${htmlPath} should exist`).toBe(true);
  });
});

// ── 5. Local asset files referenced from HTML exist ────────────────────────────
describe('Local assets referenced from landing page exist', () => {
  // Favicons and logo referenced via ../public/ from docs/design/
  const publicAssets = [
    'favicon.ico',
    'favicon-32x32.png',
    'apple-touch-icon.png',
    'zeno-logo.svg',
  ];

  it.each(publicAssets)('public/%s exists', (asset) => {
    const fullPath = path.join(PUBLIC_DIR, asset);
    expect(fs.existsSync(fullPath), `public/${asset} should exist`).toBe(true);
  });
});

// ── 6. Gallery screen images referenced in landing.json ────────────────────────
describe('Gallery image paths in landing.json are relative and non-empty', () => {
  let data;

  beforeAll(() => {
    data = readJSON(path.join(DATA_DIR, 'landing.json'));
  });

  it('all gallery slide images have non-empty img paths', () => {
    for (const slide of data.gallery.slides) {
      expect(slide.img).toBeTruthy();
      expect(typeof slide.img).toBe('string');
    }
  });

  it('all gallery extraScreens have non-empty img paths', () => {
    for (const screen of data.gallery.extraScreens) {
      expect(screen.img).toBeTruthy();
      expect(typeof screen.img).toBe('string');
    }
  });

  it('gallery images use consistent path prefix (screens/)', () => {
    const allImages = [
      ...data.gallery.slides.map((s) => s.img),
      ...data.gallery.extraScreens.map((s) => s.img),
    ];
    for (const img of allImages) {
      expect(img.startsWith('screens/'), `Image "${img}" should start with "screens/"`).toBe(true);
    }
  });
});

// ── 7. Integration favicons use valid URL pattern ──────────────────────────────
describe('Integration entries have valid favicon references', () => {
  let data;

  beforeAll(() => {
    data = readJSON(path.join(DATA_DIR, 'landing.json'));
  });

  it('all production integrations have a fav domain', () => {
    for (const item of data.integrations.production) {
      expect(item.fav).toBeTruthy();
      expect(item.url).toBeTruthy();
      expect(item.name).toBeTruthy();
    }
  });

  it('all production integrations have name, url, and fav', () => {
    for (const item of data.integrations.production) {
      expect(item.name).toBeTruthy();
      expect(item.url).toBeTruthy();
      expect(item.fav).toBeTruthy();
    }
  });
});

// ── 8. Cross-check: JSON fetch paths match actual file locations ───────────────
describe('Landing page fetches match actual JSON file locations', () => {
  // The landing page (zeno-vs-stack.html) fetches these relative paths:
  //   fetch('data/comparisons.json')
  //   fetch('data/modules.json')
  //   fetch('data/landing.json')
  //   fetch('data/pricing.json')
  // These are relative to docs/design/ where the HTML lives

  const fetchPaths = [
    'data/landing.json',
    'data/comparisons.json',
    'data/modules.json',
    'data/pricing.json',
  ];

  it.each(fetchPaths)('fetch("%s") resolves to an existing file relative to docs/design/', (fetchPath) => {
    const fullPath = path.join(DOCS_DESIGN, fetchPath);
    expect(fs.existsSync(fullPath), `${fetchPath} should resolve relative to docs/design/`).toBe(true);
  });
});
