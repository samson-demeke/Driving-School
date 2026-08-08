'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Image as ImageIcon, Video, FileText, Upload, Loader2, Search } from 'lucide-react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase/client';
import { GalleryAlbum, GalleryItem, MediaLibraryItem } from '@/lib/types';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useRef } from 'react';

export default function GalleryAdmin() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [media, setMedia] = useState<MediaLibraryItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    Promise.all([
      supabase.from('gallery_albums').select('*').order('sort_order'),
      supabase.from('gallery_items').select('*').order('sort_order'),
      supabase.from('media_library').select('*').order('created_at', { ascending: false }),
    ]).then(([a, it, m]) => {
      setAlbums((a.data as GalleryAlbum[]) ?? []);
      setItems((it.data as GalleryItem[]) ?? []);
      setMedia((m.data as MediaLibraryItem[]) ?? []);
    });
  };
  useEffect(() => { load(); }, []);

  const addAlbum = async () => {
    const { error } = await supabase.from('gallery_albums').insert({ name_en: 'New Album', name_am: 'አዲስ አልበም', sort_order: albums.length });
    if (error) { toast.error(`Failed: ${error.message}`); return; }
    load();
  };

  const updateAlbum = async (a: GalleryAlbum, patch: Partial<GalleryAlbum>) => {
    await supabase.from('gallery_albums').update(patch).eq('id', a.id);
    setAlbums(albums.map((al) => (al.id === a.id ? { ...al, ...patch } : al)));
  };

  const removeAlbum = async (id: string) => {
    if (!confirm('Delete this album? Items will be unassigned.')) return;
    await supabase.from('gallery_albums').delete().eq('id', id);
    load();
  };

  const handleUpload = async (files: FileList) => {
    setUploading(true);
    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop();
      const path = `media/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage.from('media').upload(path, file, { cacheControl: '3600' });
      if (upErr) { toast.error(`Upload failed: ${upErr.message}`); continue; }
      const { data: pub } = supabase.storage.from('media').getPublicUrl(path);
      const type = file.type.startsWith('video') ? 'video' : file.type === 'application/pdf' ? 'pdf' : 'image';
      await supabase.from('media_library').insert({ url: pub.publicUrl, name: file.name, type, size_bytes: file.size });
    }
    setUploading(false);
    load();
    toast.success('Upload complete');
  };

  const addGalleryItem = async (url: string, type: 'image' | 'video') => {
    const { error } = await supabase.from('gallery_items').insert({ url, type, sort_order: items.length });
    if (error) { toast.error(`Failed: ${error.message}`); return; }
    load();
  };

  const removeGalleryItem = async (id: string) => {
    await supabase.from('gallery_items').delete().eq('id', id);
    load();
  };

  const removeMedia = async (id: string) => {
    if (!confirm('Delete this media file?')) return;
    await supabase.from('media_library').delete().eq('id', id);
    load();
  };

  const filteredMedia = media.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Gallery & Media</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage albums, gallery items, and the media library.</p>
      </div>

      <Tabs defaultValue="media">
        <TabsList>
          <TabsTrigger value="media">Media Library</TabsTrigger>
          <TabsTrigger value="albums">Albums</TabsTrigger>
          <TabsTrigger value="items">Gallery Items</TabsTrigger>
        </TabsList>

        <TabsContent value="media" className="mt-4 space-y-4">
          <EditorCard title="Media Library" description="Upload images, videos, and PDFs to reuse across the site."
            actions={
              <>
                <input ref={fileRef} type="file" multiple accept="image/*,video/*,application/pdf" className="hidden" onChange={(e) => e.target.files && handleUpload(e.target.files)} />
                <Button size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <><Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> Uploading</> : <><Upload className="mr-1.5 h-4 w-4" /> Upload</>}
                </Button>
              </>
            }
          >
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search media..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            {filteredMedia.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No media files. Upload some above.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {filteredMedia.map((m) => (
                  <div key={m.id} className="group relative overflow-hidden rounded-lg border border-border">
                    <div className="relative aspect-square bg-muted flex items-center justify-center">
                      {m.type === 'image' ? (
                        <Image src={m.url} alt={m.name} fill className="object-cover" sizes="120px" />
                      ) : m.type === 'video' ? (
                        <Video className="h-8 w-8 text-muted-foreground" />
                      ) : (
                        <FileText className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="p-2">
                      <p className="truncate text-xs text-muted-foreground">{m.name}</p>
                    </div>
                    <button onClick={() => { navigator.clipboard.writeText(m.url); toast.success('URL copied'); }} className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                      Copy URL
                    </button>
                    <button onClick={() => removeMedia(m.id)} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-white opacity-0 transition-opacity group-hover:opacity-100">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </EditorCard>
        </TabsContent>

        <TabsContent value="albums" className="mt-4 space-y-4">
          <EditorCard title="Albums" description="Organize gallery items into albums."
            actions={<Button size="sm" onClick={addAlbum}><Plus className="mr-1.5 h-4 w-4" /> Add Album</Button>}
          >
            <div className="space-y-3">
              {albums.map((a) => (
                <div key={a.id} className="rounded-lg border border-border p-4 space-y-3">
                  <BilingualField label="Album Name" valueEn={a.name_en} valueAm={a.name_am} onChangeEn={(v) => updateAlbum(a, { name_en: v })} onChangeAm={(v) => updateAlbum(a, { name_am: v })} />
                  <BilingualField label="Description" valueEn={a.description_en ?? ''} valueAm={a.description_am ?? ''} onChangeEn={(v) => updateAlbum(a, { description_en: v })} onChangeAm={(v) => updateAlbum(a, { description_am: v })} multiline rows={2} />
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="ghost" onClick={() => removeAlbum(a.id)} className="text-destructive hover:text-destructive">
                      <Trash2 className="mr-1.5 h-4 w-4" /> Delete Album
                    </Button>
                  </div>
                </div>
              ))}
              {albums.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No albums yet.</p>}
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="items" className="mt-4 space-y-4">
          <EditorCard title="Gallery Items" description="Add images or videos to the gallery."
            actions={
              <>
                <input id="gi-upload" type="file" accept="image/*,video/*" className="hidden" onChange={async (e) => {
                  const f = e.target.files?.[0]; if (!f) return;
                  const ext = f.name.split('.').pop();
                  const path = `media/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
                  const { error } = await supabase.storage.from('media').upload(path, f, { cacheControl: '3600' });
                  if (error) { toast.error(`Upload failed: ${error.message}`); return; }
                  const { data: pub } = supabase.storage.from('media').getPublicUrl(path);
                  await addGalleryItem(pub.publicUrl, f.type.startsWith('video') ? 'video' : 'image');
                }} />
                <Button size="sm" onClick={() => document.getElementById('gi-upload')?.click()}>
                  <Plus className="mr-1.5 h-4 w-4" /> Add Item
                </Button>
              </>
            }
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((it) => (
                <div key={it.id} className="group relative overflow-hidden rounded-lg border border-border">
                  <div className="relative aspect-video bg-muted">
                    {it.type === 'video' ? (
                      <video src={it.url} className="h-full w-full object-cover" muted preload="metadata" />
                    ) : (
                      <Image src={it.url} alt={it.title_en ?? 'Gallery'} fill className="object-cover" sizes="200px" />
                    )}
                  </div>
                  <div className="p-2">
                    <Select value={it.album_id ?? 'none'} onValueChange={async (v) => {
                      await supabase.from('gallery_items').update({ album_id: v === 'none' ? null : v }).eq('id', it.id);
                      load();
                    }}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="No album" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No album</SelectItem>
                        {albums.map((a) => <SelectItem key={a.id} value={a.id}>{a.name_en}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <button onClick={() => removeGalleryItem(it.id)} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructice text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {items.length === 0 && <p className="col-span-full py-8 text-center text-sm text-muted-foreground">No gallery items yet.</p>}
            </div>
          </EditorCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
