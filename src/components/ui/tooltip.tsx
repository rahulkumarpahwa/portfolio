'use client';

import * as React from 'react';

interface TooltipProps {
  children: React.ReactNode;
  label: string;
  delay?: number;
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  function Tooltip({ children, label, delay = 150 }, ref) {
    const [visible, setVisible] = React.useState(false);
    const [timeoutId, setTimeoutId] = React.useState<ReturnType<typeof setTimeout> | null>(null);
    const [placed, setPlaced] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

    const show = () => {
      if (timeoutId) clearTimeout(timeoutId);
      const id = setTimeout(() => setVisible(true), delay);
      setTimeoutId(id);
    };

    const hide = () => {
      if (timeoutId) clearTimeout(timeoutId);
      setVisible(false);
    };

    const handleMove = (e: React.MouseEvent) => {
      setPlaced({ x: e.clientX + 12, y: e.clientY + 8 });
    };

    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onMouseMove={handleMove}
        style={{ display: 'inline-block', position: 'relative' }}
      >
        {children}
        {visible && (
          <span
            role="tooltip"
            id="tooltip"
            style={{
              position: 'absolute',
              left: placed.x,
              top: placed.y,
              zIndex: 50,
            }}
            className="pointer-events-none z-50 px-2 py-1.5 text-xs font-medium text-white bg-[#1a1a1a] rounded-sm shadow-sm whitespace-nowrap"
          >
            {label}
          </span>
        )}
      </div>
    );
  }
);

Tooltip.displayName = 'Tooltip';

export { Tooltip };
