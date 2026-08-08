'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Instructor } from '@/lib/types';
import { ImageInput } from '@/components/admin/image-input';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

const empty = (): Partial<Instructor> => ({
  photo_url: null, name_en: '', name_am: '', position_en: '', position_am: '',
  experience_en: '', experience_am: '', bio_en: '', bio_am: '', sort_order: 0, visible: true,
});

export default function InstructorsAdmin() {
  const [list, setList] = useState<Instructor[]>([]);
  const [editing, setEditing] = useState<Partial<Instructor> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [open, setOpen] = useState(false);

  const load = () => supabase.from('instructors').select('*').order('sort_order').then(({ data }) => setList((data as Instructor[]) ?? []));
  useEffect(() => { load(); }, []);

  const startNew = () => { setEditing(empty()); setIsNew(true); setOpen(true); };
  const startEdit = (i: Instructor) => { setEditing({ ...i }); setIsNew(false); setOpen(true); };

  const save = async () => {
    if (!editing) return;
    if (!editing.name_en) { toast.error('English name is required'); return; }
    let error;
    if (isNew) ({ error } = await supabase.from('instructors').insert(editing));
    else ({ error } = await supabase.from('instructors').update(editing).eq('id', editing.id));
    if (error) { toast.error(`Save failed: ${error.message}`); return; }
    toast.success('Instructor saved'); setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this instructor?')) return;
    const { error } = await supabase.from('instructors').delete().eq('id', id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Deleted'); load();
  };

  const toggleVisible = async (i: Instructor) => {
    await supabase.from('instructors').update({ visible: !i.visible }).eq('id', i.id); load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Instructors</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage instructor profiles.</p>
        </div>
        <Button onClick={startNew}><Plus className="mr-2 h-4 w-4" /> New Instructor</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <EditorCard key={i.id} title={i.name_en} description={i.position_en} className="!p-4">
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => startEdit(i)} className="flex-1">
                <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => toggleVisible(i)}>
                {i.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => remove(i.id)} className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </EditorCard>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? 'New Instructor' : 'Edit Instructor'}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <ImageInput label="Photo" value={editing.photo_url} onChange={(v) => setEditing({ ...editing, photo_url: v })} />
              <BilingualField label="Full Name" valueEn={editing.name_en ?? ''} valueAm={editing.name_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, name_en: v })} onChangeAm={(v) => setEditing({ ...editing, name_am: v })} />
              <BilingualField label="Position" valueEn={editing.position_en ?? ''} valueAm={editing.position_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, position_en: v })} onChangeAm={(v) => setEditing({ ...editing, position_am: v })} />
              <BilingualField label="Experience" valueEn={editing.experience_en ?? ''} valueAm={editing.experience_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, experience_en: v })} onChangeAm={(v) => setEditing({ ...editing, experience_am: v })} />
              <BilingualField label="Biography" valueEn={editing.bio_en ?? ''} valueAm={editing.bio_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, bio_en: v })} onChangeAm={(v) => setEditing({ ...editing, bio_am: v })} multiline rows={4} />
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
