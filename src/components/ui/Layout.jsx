import React from 'react';

/**
 * Grid - Responsive grid layout
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Grid items
 * @param {number} props.columns - Number of columns (1-6)
 * @param {number} props.gap - Gap size (1-8)
 * @param {string} props.className - Additional CSS classes
 */
export function Grid({ children, columns = 3, gap = 4, className = '' }) {
  const colsMap = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
  };

  const gapMap = {
    1: 'gap-1',
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    5: 'gap-5',
    6: 'gap-6',
    8: 'gap-8',
  };

  return (
    <div className={`grid ${colsMap[columns] || colsMap[3]} ${gapMap[gap] || gapMap[4]} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Flex - Flexible box layout
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Flex items
 * @param {string} props.direction - row | column
 * @param {string} props.align - items-start | items-center | items-end | items-stretch
 * @param {string} props.justify - justify-start | justify-center | justify-end | justify-between
 * @param {number} props.gap - Gap size (1-8)
 * @param {boolean} props.wrap - Enable flex-wrap
 * @param {string} props.className - Additional CSS classes
 */
export function Flex({
  children,
  direction = 'row',
  align = 'center',
  justify = 'start',
  gap = 3,
  wrap = false,
  className = ''
}) {
  const dirMap = {
    row: 'flex-row',
    column: 'flex-col',
  };

  const alignMap = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
    baseline: 'items-baseline',
  };

  const justifyMap = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
    evenly: 'justify-evenly',
  };

  const gapMap = {
    0: 'gap-0',
    1: 'gap-1',
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    5: 'gap-5',
    6: 'gap-6',
    8: 'gap-8',
  };

  return (
    <div className={`flex ${dirMap[direction]} ${alignMap[align]} ${justifyMap[justify]} ${gapMap[gap]} ${wrap ? 'flex-wrap' : ''} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Stack - Vertical stack (shorthand for Flex column)
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Stack items
 * @param {number} props.gap - Gap size (1-8)
 * @param {string} props.className - Additional CSS classes
 */
export function Stack({ children, gap = 4, className = '' }) {
  return (
    <Flex direction="column" align="stretch" gap={gap} className={className}>
      {children}
    </Flex>
  );
}

/**
 * Inline - Horizontal inline layout (shorthand for Flex row)
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Inline items
 * @param {number} props.gap - Gap size (1-8)
 * @param {string} props.align - Vertical alignment
 * @param {string} props.className - Additional CSS classes
 */
export function Inline({ children, gap = 2, align = 'center', className = '' }) {
  return (
    <Flex direction="row" align={align} gap={gap} className={className}>
      {children}
    </Flex>
  );
}

/**
 * Divider - Visual separator line
 *
 * @param {Object} props
 * @param {string} props.className - Additional CSS classes
 */
export function Divider({ className = '' }) {
  return <div className={`border-t border-gray-100 ${className}`} />;
}

/**
 * Spacer - Flexible space filler
 */
export function Spacer() {
  return <div className="flex-1" />;
}

/**
 * Center - Center content horizontally and vertically
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Content to center
 * @param {string} props.className - Additional CSS classes
 */
export function Center({ children, className = '' }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      {children}
    </div>
  );
}
