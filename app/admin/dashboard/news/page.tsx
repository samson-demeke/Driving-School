'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, Eye, EyeOff, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { NewsArticle } from '@/lib/types';
import { ImageInput } from '@/components/admin/image-input';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

const empty = (): Partial<NewsArticle> => ({
  type: 'news', title_en: '', title_am: '', excerpt_en: '', excerpt_am: '',
  content_en: '', content_am: '', image_url: null, author_en: 'Admin', author_am: 'አስተዳዳሪ',
  published: true, featured: false, published_at: new Date().toISOString(), sort_order: 0,
});

export default function NewsAdmin() {
  const [list, setList] = useState<NewsArticle[]>([]);
  const [editing, setEditing] = useState<Partial<NewsArticle> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [open, setOpen] = useState(false);

  const load = () => supabase.from('news_articles').select('*').order('published_at', { ascending: false }).then(({ data }) => setList((data as NewsArticle[]) ?? []));
  useEffect(() => { load(); }, []);

  const startNew = () => { setEditing(empty()); setIsNew(true); setOpen(true); };
  const startEdit = (n: NewsArticle) => { setEditing({ ...n }); setIsNew(false); setOpen(true); };

  const save = async () => {
    if (!editing) return;
    if (!editing.title_en) { toast.error('English title is required'); return; }
    let error;
    if (isNew) ({ error } = await supabase.from('news_articles').insert(editing));
    else ({ error } = await supabase.from('news_articles').update(editing).eq('id', editing.id));
    if (error) { toast.error(`Save failed: ${error.message}`); return; }
    toast.success('Article saved'); setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this article?')) return;
    const { error } = await supabase.from('news_articles').delete().eq('id', id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Deleted'); load();
  };

  const togglePublished = async (n: NewsArticle) => {
    await supabase.from('news_articles').update({ published: !n.published }).eq('id', n.id); load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">News & Announcements</h1>
          <p className="mt-1 text-sm text-muted-foreground">Publish news, announcements, tips, and events.</p>
        </div>
        <Button onClick={startNew}><Plus className="mr-2 h-4 w-4" /> New Article</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((n) => (
          <EditorCard key={n.id} title={n.title_en} description={new Date(n.published_at).toLocaleDateString()} className="!p-4">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="secondary" className="capitalize">{n.type}</Badge>
              {n.featured && <Badge className="gap-1"><Star className="h-3 w-3" /> Featured</Badge>}
              {!n.published && <Badge variant="destructive">Draft</Badge>}
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => startEdit(n)} className="flex-1">
                <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => togglePublished(n)}>
                {n.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => remove(n.id)} className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </EditorCard>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? 'New Article' : 'Edit Article'}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Type">
                  <Select value={editing.type} onValueChange={(v) => setEditing({ ...editing, type: v as NewsArticle['type'] })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="news">News</SelectItem>
                      <SelectItem value="announcement">Announcement</SelectItem>
                      <SelectItem value="tip">Safety Tip</SelectItem>
                      <SelectItem value="event">Event</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Published Date">
                  <Input type="datetime-local" value={new Date(editing.published_at ?? new Date()).toISOString().slice(0, 16)} onChange={(e) => setEditing({ ...editing, published_at: new Date(e.target.value).toISOString() })} />
                </Field>
              </div>
              <BilingualField label="Title" valueEn={editing.title_en ?? ''} valueAm={editing.title_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, title_en: v })} onChangeAm={(v) => setEditing({ ...editing, title_am: v })} />
              <BilingualField label="Excerpt" valueEn={editing.excerpt_en ?? ''} valueAm={editing.excerpt_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, excerpt_en: v })} onChangeAm={(v) => setEditing({ ...editing, excerpt_am: v })} multiline rows={2} />
              <BilingualField label="Content" valueEn={editing.content_en ?? ''} valueAm={editing.content_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, content_en: v })} onChangeAm={(v) => setEditing({ ...editing, content_am: v })} multiline rows={6} />
              <BilingualField label="Author" valueEn={editing.author_en ?? ''} valueAm={editing.author_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, author_en: v })} onChangeAm={(v) => setEditing({ ...editing, author_am: v })} />
              <ImageInput label="Featured Image" value={editing.image_url} onChange={(v) => setEditing({ ...editing, image_url: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-lg border border-border px-3">
                  <span className="text-sm">Published</span>
                  <Switch checked={editing.published ?? false} onCheckedChange={(v) => setEditing({ ...editing, published: v })} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border px-3">
                  <span className="text-sm">Featured</span>
                  <Switch checked={editing.featured ?? false} onCheckedChange={(v) => setEditing({ ...editing, featured: v })} />
                </div>
              </div>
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
