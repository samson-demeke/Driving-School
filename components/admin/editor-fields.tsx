'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function EditorCard({
  title,
  description,
  children,
  className,
  actions,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <div className={cn('rounded-xl border border-border bg-card p-5 lg:p-6', className)}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function BilingualField({
  label,
  valueEn,
  valueAm,
  onChangeEn,
  onChangeAm,
  multiline = false,
  rows = 4,
}: {
  label: string;
  valueEn: string;
  valueAm: string;
  onChangeEn: (v: string) => void;
  onChangeAm: (v: string) => void;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">English</span>
          {multiline ? (
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              rows={rows}
              value={valueEn}
              onChange={(e) => onChangeEn(e.target.value)}
            />
          ) : (
            <input
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              value={valueEn}
              onChange={(e) => onChangeEn(e.target.value)}
            />
          )}
        </div>
        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">አማርኛ</span>
          {multiline ? (
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              rows={rows}
              value={valueAm}
              onChange={(e) => onChangeAm(e.target.value)}
            />
          ) : (
            <input
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              value={valueAm}
              onChange={(e) => onChangeAm(e.target.value)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
