import { formsConfig } from '../../config/datasets/forms.config';

describe('forms.config', () => {
  it('has correct identity fields', () => {
    expect(formsConfig.id).toBe('forms');
    expect(formsConfig.entityType).toBe('form');
    expect(formsConfig.label).toBe('Formulaire');
    expect(formsConfig.labelPlural).toBe('Formulaires');
    expect(formsConfig.icon).toBe('FileText');
  });

  it('has correct route paths', () => {
    expect(formsConfig.basePath).toBe('/forms');
    expect(formsConfig.detailPath).toBe('/forms/:id');
  });

  it('has data source configured for apiStore', () => {
    expect(formsConfig.dataSource.store).toBe('apiStore');
    expect(formsConfig.dataSource.dataKey).toBe('forms');
    expect(formsConfig.dataSource.fetchAction).toBe('fetchForms');
    expect(formsConfig.dataSource.deleteAction).toBe('deleteForm');
  });

  it('defines table and grid views', () => {
    expect(formsConfig.views).toHaveLength(2);
    expect(formsConfig.views[0].id).toBe('table');
    expect(formsConfig.views[1].id).toBe('grid');
    expect(formsConfig.views[1].default).toBe(true);
  });

  it('defines expected table columns', () => {
    const columnKeys = formsConfig.columns.map(c => c.key);
    expect(columnKeys).toContain('title');
    expect(columnKeys).toContain('mode');
    expect(columnKeys).toContain('context');
    expect(columnKeys).toContain('status');
    expect(columnKeys).toContain('targetRole');
    expect(columnKeys).toContain('stats.totalResponses');
    expect(columnKeys).toContain('updatedAt');
  });

  it('has sortable columns for title, responses, and updatedAt', () => {
    const sortableKeys = formsConfig.columns.filter(c => c.sortable).map(c => c.key);
    expect(sortableKeys).toContain('title');
    expect(sortableKeys).toContain('stats.totalResponses');
    expect(sortableKeys).toContain('updatedAt');
  });

  it('defines mode, status, and context filters', () => {
    const filterIds = formsConfig.filters.map(f => f.id);
    expect(filterIds).toContain('mode');
    expect(filterIds).toContain('status');
    expect(filterIds).toContain('context');
  });

  it('has mode filter with form/quiz/survey options', () => {
    const modeFilter = formsConfig.filters.find(f => f.id === 'mode');
    const values = modeFilter.options.map(o => o.value);
    expect(values).toEqual(['form', 'quiz', 'survey']);
  });

  it('has status filter with draft/published/archived options', () => {
    const statusFilter = formsConfig.filters.find(f => f.id === 'status');
    const values = statusFilter.options.map(o => o.value);
    expect(values).toEqual(['draft', 'published', 'archived']);
  });

  it('has search configuration targeting title and description', () => {
    expect(formsConfig.search.fields).toEqual(['title', 'description']);
    expect(formsConfig.search.placeholder).toBeTruthy();
  });

  it('has a header action to create new form', () => {
    const addAction = formsConfig.actions.header.find(a => a.id === 'add');
    expect(addAction).toBeDefined();
    expect(addAction.navigateTo).toBe('/forms/new');
  });

  it('has export configuration', () => {
    expect(formsConfig.exportConfig.fields.length).toBeGreaterThan(0);
    const exportKeys = formsConfig.exportConfig.fields.map(f => f.key);
    expect(exportKeys).toContain('title');
    expect(exportKeys).toContain('mode');
    expect(exportKeys).toContain('status');
  });

  it('has a page size defined', () => {
    expect(formsConfig.pageSize).toBe(25);
  });

  it('has mode column with statusBadge render config', () => {
    const modeCol = formsConfig.columns.find(c => c.key === 'mode');
    expect(modeCol.render).toBe('statusBadge');
    expect(modeCol.renderConfig).toHaveProperty('form');
    expect(modeCol.renderConfig).toHaveProperty('quiz');
    expect(modeCol.renderConfig).toHaveProperty('survey');
  });
});
