import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs, Tab, TabPanel, TabList, TabItem } from '../../components/ui/Tabs';

describe('Tabs + Tab', () => {
  it('renders tabs with correct active state', () => {
    render(
      <Tabs value="b" onChange={() => {}}>
        <Tab value="a">Tab A</Tab>
        <Tab value="b">Tab B</Tab>
      </Tabs>
    );
    const tabA = screen.getByText('Tab A');
    const tabB = screen.getByText('Tab B');
    expect(tabB.className).toContain('border-[var(--accent-primary)]');
    expect(tabA.className).toContain('border-transparent');
  });

  it('calls onChange with tab value on click', () => {
    const handler = vi.fn();
    render(
      <Tabs value="a" onChange={handler}>
        <Tab value="a">Tab A</Tab>
        <Tab value="b">Tab B</Tab>
      </Tabs>
    );
    fireEvent.click(screen.getByText('Tab B'));
    expect(handler).toHaveBeenCalledWith('b');
  });

  it('renders tab with count badge', () => {
    render(
      <Tabs value="a" onChange={() => {}}>
        <Tab value="a" count={5}>Items</Tab>
      </Tabs>
    );
    expect(screen.getByText('5')).toBeInTheDocument();
  });
});

describe('TabPanel', () => {
  it('renders content when value matches activeValue', () => {
    render(<TabPanel value="x" activeValue="x">Panel content</TabPanel>);
    expect(screen.getByText('Panel content')).toBeInTheDocument();
  });

  it('renders nothing when value does not match', () => {
    const { container } = render(<TabPanel value="x" activeValue="y">Hidden</TabPanel>);
    expect(container.firstChild).toBeNull();
  });
});

describe('TabList + TabItem', () => {
  it('renders pill-style tabs with active state', () => {
    render(
      <TabList value="grid" onChange={() => {}}>
        <TabItem value="list">List</TabItem>
        <TabItem value="grid">Grid</TabItem>
      </TabList>
    );
    const grid = screen.getByText('Grid');
    const list = screen.getByText('List');
    expect(grid.className).toContain('bg-[var(--accent-primary)]');
    expect(list.className).not.toContain('bg-[var(--accent-primary)]');
  });

  it('calls onChange on TabItem click', () => {
    const handler = vi.fn();
    render(
      <TabList value="list" onChange={handler}>
        <TabItem value="list">List</TabItem>
        <TabItem value="grid">Grid</TabItem>
      </TabList>
    );
    fireEvent.click(screen.getByText('Grid'));
    expect(handler).toHaveBeenCalledWith('grid');
  });
});
