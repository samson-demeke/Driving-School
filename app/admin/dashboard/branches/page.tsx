'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Branch } from '@/lib/types';
import { ImageInput } from '@/components/admin/image-input';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

const empty = (): Partial<Branch> => ({
  name_en: '', name_am: '', region_en: '', region_am: '', city_en: '', city_am: '',
  subcity_en: '', subcity_am: '', woreda: '', address_en: '', address_am: '',
  phone: '', email: '', office_hours_en: '', office_hours_am: '',
  maps_link: '', image_url: null, sort_order: 0, visible: true,
});

export default function BranchesAdmin() {
  const [list, setList] = useState<Branch[]>([]);
  const [editing, setEditing] = useState<Partial<Branch> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [open, setOpen] = useState(false);

  const load = () => supabase.from('branches').select('*').order('sort_order').then(({ data }) => setList((data as Branch[]) ?? []));
  useEffect(() => { load(); }, []);

  const startNew = () => { setEditing(empty()); setIsNew(true); setOpen(true); };
  const startEdit = (b: Branch) => { setEditing({ ...b }); setIsNew(false); setOpen(true); };

  const save = async () => {
    if (!editing) return;
    if (!editing.name_en) { toast.error('English name is required'); return; }
    let error;
    if (isNew) ({ error } = await supabase.from('branches').insert(editing));
    else ({ error } = await supabase.from('branches').update(editing).eq('id', editing.id));
    if (error) { toast.error(`Save failed: ${error.message}`); return; }
    toast.success('Branch saved'); setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this branch?')) return;
    const { error } = await supabase.from('branches').delete().eq('id', id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Deleted'); load();
  };

  const toggleVisible = async (b: Branch) => {
    await supabase.from('branches').update({ visible: !b.visible }).eq('id', b.id); load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Branches</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage branch locations shown on the Contact page.</p>
        </div>
        <Button onClick={startNew}><Plus className="mr-2 h-4 w-4" /> New Branch</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((b) => (
          <EditorCard key={b.id} title={b.name_en} description={`${b.region_en}, ${b.city_en}`} className="!p-4">
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => startEdit(b)} className="flex-1">
                <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => toggleVisible(b)}>
                {b.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => remove(b.id)} className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </EditorCard>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? 'New Branch' : 'Edit Branch'}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <BilingualField label="Branch Name" valueEn={editing.name_en ?? ''} valueAm={editing.name_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, name_en: v })} onChangeAm={(v) => setEditing({ ...editing, name_am: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <BilingualField label="Region" valueEn={editing.region_en ?? ''} valueAm={editing.region_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, region_en: v })} onChangeAm={(v) => setEditing({ ...editing, region_am: v })} />
                <BilingualField label="City" valueEn={editing.city_en ?? ''} valueAm={editing.city_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, city_en: v })} onChangeAm={(v) => setEditing({ ...editing, city_am: v })} />
                <BilingualField label="Sub-city" valueEn={editing.subcity_en ?? ''} valueAm={editing.subcity_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, subcity_en: v })} onChangeAm={(v) => setEditing({ ...editing, subcity_am: v })} />
                <Field label="Woreda"><Input value={editing.woreda ?? ''} onChange={(e) => setEditing({ ...editing, woreda: e.target.value })} /></Field>
              </div>
              <BilingualField label="Full Address" valueEn={editing.address_en ?? ''} valueAm={editing.address_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, address_en: v })} onChangeAm={(v) => setEditing({ ...editing, address_am: v })} multiline rows={2} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone"><Input value={editing.phone ?? ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></Field>
                <Field label="Email"><Input value={editing.email ?? ''} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
              </div>
              <BilingualField label="Office Hours" valueEn={editing.office_hours_en ?? ''} valueAm={editing.office_hours_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, office_hours_en: v })} onChangeAm={(v) => setEditing({ ...editing, office_hours_am: v })} />
              <Field label="Google Maps Embed URL"><Textarea rows={2} value={editing.maps_link ?? ''} onChange={(e) => setEditing({ ...editing, maps_link: e.target.value })} /></Field>
              <ImageInput label="Branch Image" value={editing.image_url} onChange={(v) => setEditing({ ...editing, image_url: v })} />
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
