'use client';

import { Car } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BrandLogo({
  logoUrl,
  schoolName,
  className,
  iconClassName,
  textClassName,
}: {
  logoUrl?: string | null;
  schoolName: string;
  className?: string;
  iconClassName?: string;
  textClassName?: string;
}) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={schoolName} className={cn('h-9 w-9 rounded-lg object-cover', iconClassName)} />
      ) : (
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-white shadow-sm', iconClassName)}>
          <Car className="h-5 w-5" />
        </div>
      )}
      <span className={cn('font-display text-lg font-bold tracking-tight text-foreground', textClassName)}>
        {schoolName}
      </span>
    </div>
  );
}
