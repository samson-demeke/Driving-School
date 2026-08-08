'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Animated number counter that runs once when the element scrolls into view.
 * Parses the numeric portion of a string like "15,000+" and animates from 0.
 */
export function useCountUp(target: string, duration = 1800) {
  const [display, setDisplay] = useState('0');
  const ref = useRef<HTMLElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Extract numeric parts
    const numMatch = target.match(/[\d,]+/);
    const rawNum = numMatch ? numMatch[0].replace(/,/g, '') : '0';
    const finalNum = parseInt(rawNum, 10) || 0;
    const prefix = target.slice(0, target.indexOf(numMatch?.[0] ?? ''));
    const suffix = target.slice((target.indexOf(numMatch?.[0] ?? '') + (numMatch?.[0].length ?? 0)));

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          if (finalNum === 0) {
            setDisplay(target);
            return;
          }
          const startTime = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - startTime) / duration, 1);
            // easeOutExpo
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            const current = Math.round(finalNum * eased);
            setDisplay(`${prefix}${current.toLocaleString()}${suffix}`);
            if (progress < 1) requestAnimationFrame(tick);
            else setDisplay(target);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { ref, display };
}
