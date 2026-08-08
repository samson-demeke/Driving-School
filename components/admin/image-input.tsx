'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Upload, Link as LinkIcon, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { uploadMedia } from '@/lib/content';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

/**
 * A field for choosing an image: either by uploading a file (stored in the
 * Supabase media bucket) or by pasting a URL. Shows a live preview.
 */
export function ImageInput({
  label,
  value,
  onChange,
  className,
}: {
  label?: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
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
    onChange(url);
    setUrlInput(url);
    setMode('url');
    toast.success('Image uploaded');
  };

  return (
    <div className={cn('space-y-2', className)}>
      {label && <Label>{label}</Label>}
      <div className="flex gap-3">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
          {value ? (
            <>
              <Image src={value} alt="Preview" fill className="object-cover" sizes="96px" />
              <button
                type="button"
                onClick={() => onChange(null)}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground/40">
              <Upload className="h-6 w-6" />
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
                accept="image/*"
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
                  <><Upload className="mr-1.5 h-3.5 w-3.5" /> Choose image</>
                )}
              </Button>
            </>
          ) : (
            <Input
              placeholder="https://..."
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                onChange(e.target.value || null);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
