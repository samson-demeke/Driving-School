'use client';

import { ReactNode, ElementType } from 'react';
import { useInView } from '@/hooks/use-in-view';
import { cn } from '@/lib/utils';

type Direction = 'up' | 'left' | 'right' | 'scale';

const directionClass: Record<Direction, string> = {
  up: 'reveal',
  left: 'reveal reveal-left',
  right: 'reveal reveal-right',
  scale: 'reveal reveal-scale',
};

/**
 * Wraps children in a scroll-triggered reveal animation. The element starts
 * hidden (opacity 0 + directional transform) and animates into view the first
 * time it enters the viewport.
 */
export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode;
  direction?: Direction;
  delay?: number;
  className?: string;
  as?: ElementType;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <Tag
      ref={ref}
      className={cn(directionClass[direction], inView && 'revealed', className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
