import { FILTER_GROUPS } from './carnet-constants';
import { TabList, TabItem } from '../../../components/ui';

export default function CarnetFilterBar({ value, onChange, counts }) {
  return (
    <div className="sticky bottom-0 flex justify-center py-4 pointer-events-none">
      <div className="pointer-events-auto inline-flex bg-white rounded-2xl p-1.5 shadow-lg border border-[var(--border-secondary)]">
        <TabList value={value} onChange={onChange}>
          {FILTER_GROUPS.map(g => (
            <TabItem key={g.id} value={g.id} count={counts[g.id] || 0}>
              {g.label}
            </TabItem>
          ))}
        </TabList>
      </div>
    </div>
  );
}
