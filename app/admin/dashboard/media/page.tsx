'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Upload, Trash2, Pencil, Copy, Loader2, Search,
  Image as ImageIcon, Video as VideoIcon, FileText,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { uploadMedia } from '@/lib/content';
import { MediaLibraryItem } from '@/lib/types';
import { EditorCard, Field, BilingualField } from '@/components/admin/editor-fields';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

type TypeFilter = 'all' | 'image' | 'video' | 'pdf';

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// The object key inside the bucket is prefixed with `media/`, e.g.
// `media/172939...-abc.pdf`. Storage deletion needs that key, which we
// recover from the public URL rather than storing it separately.
function storagePathFromUrl(url: string): string | null {
  const marker = '/object/public/media/';
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return url.slice(idx + marker.length);
}

export default function MediaLibraryAdmin() {
  const [list, setList] = useState<MediaLibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<TypeFilter>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<MediaLibraryItem | null>(null);
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const { data } = await supabase.from('media_library').select('*').order('created_at', { ascending: false });
    setList((data as MediaLibraryItem[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let failed = 0;
    for (const file of Array.from(files)) {
      const { error } = await uploadMedia(file);
      if (error) failed += 1;
    }
    setUploading(false);
    if (failed > 0) toast.error(`${failed} file${failed > 1 ? 's' : ''} failed to upload`);
    else toast.success(files.length > 1 ? 'Files uploaded' : 'File uploaded');
    load();
  };

  const remove = async (item: MediaLibraryItem) => {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    const path = storagePathFromUrl(item.url);
    if (path) {
      await supabase.storage.from('media').remove([path]);
    }
    const { error } = await supabase.from('media_library').delete().eq('id', item.id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Deleted'); load();
  };

  const save = async () => {
    if (!editing) return;
    const { error } = await supabase
      .from('media_library')
      .update({ name: editing.name, alt_en: editing.alt_en, alt_am: editing.alt_am })
      .eq('id', editing.id);
    if (error) { toast.error(`Save failed: ${error.message}`); return; }
    toast.success('Saved'); setOpen(false); load();
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('URL copied to clipboard');
    } catch {
      toast.error('Could not copy URL');
    }
  };

  const filtered = useMemo(() => {
    return list.filter((item) => {
      if (filter !== 'all' && item.type !== filter) return false;
      if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [list, filter, search]);

  const counts = useMemo(() => ({
    all: list.length,
    image: list.filter((i) => i.type === 'image').length,
    video: list.filter((i) => i.type === 'video').length,
    pdf: list.filter((i) => i.type === 'pdf').length,
  }), [list]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Media Library</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every file uploaded from anywhere in the admin panel lands here — browse, rename, or delete it.
          </p>
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*,application/pdf"
            multiple
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
          <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...</>
            ) : (
              <><Upload className="mr-2 h-4 w-4" /> Upload Files</>
            )}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as TypeFilter)}>
          <TabsList>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="image">Images ({counts.image})</TabsTrigger>
            <TabsTrigger value="video">Videos ({counts.video})</TabsTrigger>
            <TabsTrigger value="pdf">PDFs ({counts.pdf})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by name..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading…</div>
      ) : filtered.length === 0 ? (
        <EditorCard title="No files found" description="Upload an image, video, or PDF to get started.">
          <div className="flex flex-col items-center gap-3 py-6 text-center text-muted-foreground">
            <Upload className="h-8 w-8" />
            <p className="text-sm">Nothing matches your current filter.</p>
          </div>
        </EditorCard>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((item) => (
            <div key={item.id} className="group overflow-hidden rounded-xl border border-border bg-card">
              <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-muted">
                {item.type === 'image' ? (
                  <Image src={item.url} alt={item.alt_en || item.name} fill className="object-cover" sizes="200px" />
                ) : item.type === 'video' ? (
                  <VideoIcon className="h-10 w-10 text-muted-foreground/50" />
                ) : (
                  <FileText className="h-10 w-10 text-muted-foreground/50" />
                )}
                <Badge className="absolute left-2 top-2 gap-1 capitalize" variant="secondary">
                  {item.type === 'image' && <ImageIcon className="h-3 w-3" />}
                  {item.type === 'video' && <VideoIcon className="h-3 w-3" />}
                  {item.type === 'pdf' && <FileText className="h-3 w-3" />}
                  {item.type}
                </Badge>
                <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => copyUrl(item.url)} title="Copy URL">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => { setEditing({ ...item }); setOpen(true); }} title="Edit">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="secondary" className="h-8 w-8 hover:text-destructive" onClick={() => remove(item)} title="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <div className="p-2.5">
                <p className="truncate text-xs font-medium text-foreground" title={item.name}>{item.name}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{formatBytes(item.size_bytes)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit File Details</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <Field label="File Name">
                <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </Field>
              {editing.type === 'image' && (
                <BilingualField
                  label="Alt Text (for accessibility & SEO)"
                  valueEn={editing.alt_en ?? ''}
                  valueAm={editing.alt_am ?? ''}
                  onChangeEn={(v) => setEditing({ ...editing, alt_en: v })}
                  onChangeAm={(v) => setEditing({ ...editing, alt_am: v })}
                />
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={save}>Save</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
