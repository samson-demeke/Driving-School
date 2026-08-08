'use client';

import { useState, useEffect, useRef } from 'react';
import { Upload, Link as LinkIcon, X, Loader2, FileText, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { uploadMedia } from '@/lib/content';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function fileNameFromUrl(url: string): string {
  try {
    const clean = url.split('?')[0];
    const parts = clean.split('/');
    return decodeURIComponent(parts[parts.length - 1] || url);
  } catch {
    return url;
  }
}

function formatBytes(bytes: number | null | undefined): string | null {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * A field for choosing a downloadable document (PDF, etc): either by
 * uploading a file (stored in the Supabase media bucket) or by pasting a
 * direct URL. Tracks file size when uploaded directly.
 */
export function FileInput({
  label,
  value,
  sizeBytes,
  onChange,
  accept = 'application/pdf',
  className,
}: {
  label?: string;
  value: string | null | undefined;
  sizeBytes?: number | null;
  onChange: (url: string | null, sizeBytes: number | null) => void;
  accept?: string;
  className?: string;
}) {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState(value ?? '');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUrlInput(value ?? '');
    if (value) setMode('url');
  }, [value]);

  const handleFile = async (file: File) => {
    setUploading(true);
    const { url, error } = await uploadMedia(file);
    setUploading(false);
    if (error) {
      toast.error(`Upload failed: ${error}`);
      return;
    }
    onChange(url, file.size);
    setUrlInput(url);
    setMode('url');
    toast.success('File uploaded');
  };

  return (
    <div className={cn('space-y-2', className)}>
      {label && <Label>{label}</Label>}
      <div className="flex gap-3">
        <div className="relative flex h-24 w-24 shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border border-border bg-muted px-2 text-center">
          {value ? (
            <>
              <FileText className="h-6 w-6 text-primary" />
              <span className="line-clamp-2 text-[10px] leading-tight text-muted-foreground">
                {fileNameFromUrl(value)}
              </span>
              <button
                type="button"
                onClick={() => onChange(null, null)}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1 text-muted-foreground/40">
              <Upload className="h-6 w-6" />
              <span className="text-[10px]">No file</span>
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <Tabs value={mode} onValueChange={(v) => setMode(v as 'upload' | 'url')}>
            <TabsList className="h-8">
              <TabsTrigger value="upload" className="text-xs"><Upload className="mr-1 h-3 w-3" /> Upload</TabsTrigger>
              <TabsTrigger value="url" className="text-xs"><LinkIcon className="mr-1 h-3 w-3" /> URL</TabsTrigger>
            </TabsList>
          </Tabs>
          {mode === 'upload' ? (
            <>
              <input
                ref={fileRef}
                type="file"
                accept={accept}
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="w-full"
              >
                {uploading ? (
                  <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Uploading...</>
                ) : (
                  <><Upload className="mr-1.5 h-3.5 w-3.5" /> Choose file</>
                )}
              </Button>
            </>
          ) : (
            <Input
              placeholder="https://..."
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                onChange(e.target.value || null, e.target.value ? sizeBytes ?? null : null);
              }}
            />
          )}
          {value && (
            <div className="flex items-center justify-between gap-2">
              {formatBytes(sizeBytes) && (
                <span className="text-xs text-muted-foreground">{formatBytes(sizeBytes)}</span>
              )}
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Preview <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
