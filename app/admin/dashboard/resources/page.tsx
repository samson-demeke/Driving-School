'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, Eye, EyeOff, ChevronUp, ChevronDown, FileText } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Resource } from '@/lib/types';
import { FileInput } from '@/components/admin/file-input';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

const empty = (): Partial<Resource> => ({
  title_en: '', title_am: '', description_en: '', description_am: '',
  file_url: '', file_size_bytes: null, icon: 'file-text', sort_order: 0, visible: true,
});

export default function ResourcesAdmin() {
  const [list, setList] = useState<Resource[]>([]);
  const [editing, setEditing] = useState<Partial<Resource> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [open, setOpen] = useState(false);

  const load = () =>
    supabase.from('resources').select('*').order('sort_order').then(({ data }) => setList((data as Resource[]) ?? []));
  useEffect(() => { load(); }, []);

  const startNew = () => { setEditing({ ...empty(), sort_order: list.length }); setIsNew(true); setOpen(true); };
  const startEdit = (r: Resource) => { setEditing({ ...r }); setIsNew(false); setOpen(true); };

  const save = async () => {
    if (!editing) return;
    if (!editing.title_en) { toast.error('English title is required'); return; }
    if (!editing.file_url) { toast.error('A file is required'); return; }
    let error;
    if (isNew) ({ error } = await supabase.from('resources').insert(editing));
    else ({ error } = await supabase.from('resources').update(editing).eq('id', editing.id));
    if (error) { toast.error(`Save failed: ${error.message}`); return; }
    toast.success('Resource saved'); setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this resource?')) return;
    const { error } = await supabase.from('resources').delete().eq('id', id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Deleted'); load();
  };

  const toggleVisible = async (r: Resource) => {
    await supabase.from('resources').update({ visible: !r.visible }).eq('id', r.id); load();
  };

  const move = async (r: Resource, dir: -1 | 1) => {
    const idx = list.findIndex((i) => i.id === r.id);
    const swap = list[idx + dir];
    if (!swap) return;
    await Promise.all([
      supabase.from('resources').update({ sort_order: swap.sort_order }).eq('id', r.id),
      supabase.from('resources').update({ sort_order: r.sort_order }).eq('id', swap.id),
    ]);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Resources</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Downloadable documents (PDFs, forms, brochures) shown in the site footer.
          </p>
        </div>
        <Button onClick={startNew}><Plus className="mr-2 h-4 w-4" /> New Resource</Button>
      </div>

      {list.length === 0 ? (
        <EditorCard title="No resources yet" description="Add a document to make it downloadable from the footer.">
          <div className="flex flex-col items-center gap-3 py-6 text-center text-muted-foreground">
            <FileText className="h-8 w-8" />
            <p className="text-sm">Nothing here yet.</p>
          </div>
        </EditorCard>
      ) : (
        <div className="space-y-2">
          {list.map((r, idx) => (
            <EditorCard key={r.id} title={r.title_en} description={r.description_en} className="!p-4">
              <div className="flex items-center gap-2">
                <div className="flex flex-col">
                  <button onClick={() => move(r, -1)} disabled={idx === 0} className="text-muted-foreground disabled:opacity-30 hover:text-foreground"><ChevronUp className="h-4 w-4" /></button>
                  <button onClick={() => move(r, 1)} disabled={idx === list.length - 1} className="text-muted-foreground disabled:opacity-30 hover:text-foreground"><ChevronDown className="h-4 w-4" /></button>
                </div>
                <Button size="sm" variant="outline" onClick={() => startEdit(r)} className="flex-1">
                  <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toggleVisible(r)}>
                  {r.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(r.id)} className="text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </EditorCard>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? 'New Resource' : 'Edit Resource'}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <BilingualField label="Title" valueEn={editing.title_en ?? ''} valueAm={editing.title_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, title_en: v })} onChangeAm={(v) => setEditing({ ...editing, title_am: v })} />
              <BilingualField label="Description" valueEn={editing.description_en ?? ''} valueAm={editing.description_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, description_en: v })} onChangeAm={(v) => setEditing({ ...editing, description_am: v })} multiline rows={2} />
              <FileInput
                label="Document (PDF)"
                value={editing.file_url}
                sizeBytes={editing.file_size_bytes}
                onChange={(url, size) => setEditing({ ...editing, file_url: url ?? '', file_size_bytes: size })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Sort Order"><Input type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} /></Field>
                <div className="flex items-center justify-between rounded-lg border border-border px-3">
                  <span className="text-sm">Visible</span>
                  <Switch checked={editing.visible ?? false} onCheckedChange={(v) => setEditing({ ...editing, visible: v })} />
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
