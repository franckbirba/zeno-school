import React from 'react';

export function Table({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl overflow-hidden ${className}`}>
      <table className="w-full">
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children }) {
  return (
    <thead className="bg-gray-50">
      {children}
    </thead>
  );
}

export function TableBody({ children }) {
  return (
    <tbody className="divide-y divide-gray-100">
      {children}
    </tbody>
  );
}

export function TableRow({ children, onClick, className = '' }) {
  return (
    <tr
      className={`hover:bg-gray-50 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

export function TableHeader({ children, align = 'left', className = '' }) {
  return (
    <th className={`py-3 px-4 text-xs font-medium text-gray-500 text-${align} ${className}`}>
      {children}
    </th>
  );
}

export function TableCell({ children, align = 'left', className = '' }) {
  return (
    <td className={`py-2.5 px-4 text-sm text-${align} ${className}`}>
      {children}
    </td>
  );
}
