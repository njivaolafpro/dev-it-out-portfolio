'use client';

import { useEffect, useRef } from 'react';

const NUMBER = /^(\D*?)(\d{1,3}(?:[\s  ,]\d{3})+|\d+)(\D.*)?$/s;

/**
 * Counts a figure up from zero the first time it scrolls into view. Decimals and words stay static.
 * The count is written straight into the DOM: no re-render per frame, and the server HTML keeps the real value.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    const match = value.match(NUMBER);
    if (!match || !element) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [, before, digits, after = ''] = match;
    const separator = digits.match(/[\s  ,]/)?.[0] ?? '';
    const target = Number(digits.replace(/\D/g, ''));
    if (target < 2) return;

    const format = (count: number) => {
      const text = String(count);
      const grouped = separator ? text.replace(/\B(?=(\d{3})+(?!\d))/g, separator) : text;
      return `${before}${grouped}${after}`;
    };

    let frame = 0;
    element.textContent = format(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          element.textContent = format(Math.round(target * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = value;
    };
  }, [value]);

  return (
    <span className={className}>
      <span className="visually-hidden">{value}</span>
      <span ref={ref} aria-hidden="true">
        {value}
      </span>
    </span>
  );
}
