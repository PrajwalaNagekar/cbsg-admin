import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/helpers';

/**
 * Wraps a table in a height-animated container so transitioning between
 * a compact loading state and full data rows expands/contracts smoothly.
 */
export function SmoothTableContainer({
  children,
  className = '',
  scrollClassName = '',
}) {
  const innerRef = useRef(null);
  const [height, setHeight] = useState(undefined);

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner || typeof ResizeObserver === 'undefined') return undefined;

    const syncHeight = () => {
      const next = inner.offsetHeight;
      if (next > 0) {
        setHeight((prev) => (prev === next ? prev : next));
      }
    };

    const observer = new ResizeObserver(syncHeight);
    observer.observe(inner);

    const frame = requestAnimationFrame(syncHeight);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      style={height !== undefined ? { height: `${height}px` } : undefined}
      className={cn(
        'overflow-hidden transition-[height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[height]',
        className,
      )}
    >
      <div ref={innerRef} className={cn('overflow-x-auto', scrollClassName)}>
        {children}
      </div>
    </div>
  );
}

export default SmoothTableContainer;

