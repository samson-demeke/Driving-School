'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, ChevronUp, ChevronDown } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Faq } from '@/lib/types';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

const empty = (): Partial<Faq> => ({
  category_en: 'General', category_am: 'አጠቃላይ',
  question_en: '', question_am: '', answer_en: '', answer_am: '', sort_order: 0,
});

export default function FaqsAdmin() {
  const [list, setList] = useState<Faq[]>([]);
  const [editing, setEditing] = useState<Partial<Faq> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [open, setOpen] = useState(false);

  const load = () => supabase.from('faqs').select('*').order('sort_order').then(({ data }) => setList((data as Faq[]) ?? []));
  useEffect(() => { load(); }, []);

  const startNew = () => { setEditing({ ...empty(), sort_order: list.length }); setIsNew(true); setOpen(true); };
  const startEdit = (f: Faq) => { setEditing({ ...f }); setIsNew(false); setOpen(true); };

  const save = async () => {
    if (!editing) return;
    if (!editing.question_en) { toast.error('English question is required'); return; }
    let error;
    if (isNew) ({ error } = await supabase.from('faqs').insert(editing));
    else ({ error } = await supabase.from('faqs').update(editing).eq('id', editing.id));
    if (error) { toast.error(`Save failed: ${error.message}`); return; }
    toast.success('FAQ saved'); setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this FAQ?')) return;
    const { error } = await supabase.from('faqs').delete().eq('id', id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Deleted'); load();
  };

  const move = async (f: Faq, dir: -1 | 1) => {
    const idx = list.findIndex((i) => i.id === f.id);
    const swap = list[idx + dir];
    if (!swap) return;
    await Promise.all([
      supabase.from('faqs').update({ sort_order: swap.sort_order }).eq('id', f.id),
      supabase.from('faqs').update({ sort_order: f.sort_order }).eq('id', swap.id),
    ]);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">FAQ Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Add, edit, reorder, or delete questions.</p>
        </div>
        <Button onClick={startNew}><Plus className="mr-2 h-4 w-4" /> New FAQ</Button>
      </div>

      <div className="space-y-2">
        {list.map((f, idx) => (
          <EditorCard key={f.id} title={f.question_en} description={f.answer_en.slice(0, 80) + (f.answer_en.length > 80 ? '…' : '')} className="!p-4">
            <div className="flex items-center gap-2">
              <div className="flex flex-col">
                <button onClick={() => move(f, -1)} disabled={idx === 0} className="text-muted-foreground disabled:opacity-30 hover:text-foreground"><ChevronUp className="h-4 w-4" /></button>
                <button onClick={() => move(f, 1)} disabled={idx === list.length - 1} className="text-muted-foreground disabled:opacity-30 hover:text-foreground"><ChevronDown className="h-4 w-4" /></button>
              </div>
              <Button size="sm" variant="outline" onClick={() => startEdit(f)} className="flex-1">
                <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => remove(f.id)} className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </EditorCard>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? 'New FAQ' : 'Edit FAQ'}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <BilingualField label="Category" valueEn={editing.category_en ?? ''} valueAm={editing.category_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, category_en: v })} onChangeAm={(v) => setEditing({ ...editing, category_am: v })} />
              <BilingualField label="Question" valueEn={editing.question_en ?? ''} valueAm={editing.question_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, question_en: v })} onChangeAm={(v) => setEditing({ ...editing, question_am: v })} multiline rows={2} />
              <BilingualField label="Answer" valueEn={editing.answer_en ?? ''} valueAm={editing.answer_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, answer_en: v })} onChangeAm={(v) => setEditing({ ...editing, answer_am: v })} multiline rows={4} />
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
