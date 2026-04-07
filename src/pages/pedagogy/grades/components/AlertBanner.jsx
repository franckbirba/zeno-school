import React from 'react';
import { AlertTriangle, Ghost, Clock } from 'lucide-react';

export default function AlertBanner({ alerts }) {
  if (!alerts?.length) return null;

  const iconMap = {
    ghost: Ghost,
    stale: Clock,
    failure: AlertTriangle,
  };

  const colorMap = {
    ghost: 'text-red-600 bg-red-50',
    stale: 'text-amber-600 bg-amber-50',
    failure: 'text-orange-600 bg-orange-50',
  };

  return (
    <div className="space-y-1.5 mb-4">
      {alerts.map((alert, i) => {
        const Icon = iconMap[alert.type] || AlertTriangle;
        const color = colorMap[alert.type] || 'text-gray-600 bg-gray-50';
        return (
          <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${color}`}>
            <Icon size={16} className="shrink-0" />
            <span>{alert.message}</span>
          </div>
        );
      })}
    </div>
  );
}
