'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, Eye, EyeOff, Star, Layers, X, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Course, CourseBatch } from '@/lib/types';
import { ImageInput } from '@/components/admin/image-input';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

const empty = (): Partial<Course> => ({
  name_en: '', name_am: '', description_en: '', description_am: '',
  duration_en: '', duration_am: '', price_en: '', price_am: '',
  requirements_en: '', requirements_am: '', schedule_en: '', schedule_am: '',
  image_url: null, featured: false, visible: true, sort_order: 0,
});

export default function CoursesAdmin() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [editing, setEditing] = useState<Partial<Course> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [open, setOpen] = useState(false);

  const [batchCounts, setBatchCounts] = useState<Record<string, number>>({});
  const [batchesOpen, setBatchesOpen] = useState(false);
  const [batchesCourse, setBatchesCourse] = useState<Course | null>(null);
  const [batches, setBatches] = useState<CourseBatch[]>([]);
  const [savingBatch, setSavingBatch] = useState<string | null>(null);

  const load = () => supabase.from('courses').select('*').order('sort_order').then(({ data }) => setCourses((data as Course[]) ?? []));
  const loadBatchCounts = () =>
    supabase.from('course_batches').select('course_id').then(({ data }) => {
      const counts: Record<string, number> = {};
      (data ?? []).forEach((row: { course_id: string }) => {
        counts[row.course_id] = (counts[row.course_id] ?? 0) + 1;
      });
      setBatchCounts(counts);
    });

  useEffect(() => { load(); loadBatchCounts(); }, []);

  const startNew = () => { setEditing(empty()); setIsNew(true); setOpen(true); };
  const startEdit = (c: Course) => { setEditing({ ...c }); setIsNew(false); setOpen(true); };

  const save = async () => {
    if (!editing) return;
    if (!editing.name_en) { toast.error('English name is required'); return; }
    let error;
    if (isNew) {
      ({ error } = await supabase.from('courses').insert(editing));
    } else {
      ({ error } = await supabase.from('courses').update(editing).eq('id', editing.id));
    }
    if (error) { toast.error(`Save failed: ${error.message}`); return; }
    toast.success('Course saved');
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this course?')) return;
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Course deleted');
    load();
  };

  const toggleVisible = async (c: Course) => {
    await supabase.from('courses').update({ visible: !c.visible }).eq('id', c.id);
    load();
  };

  const toggleFeatured = async (c: Course) => {
    await supabase.from('courses').update({ featured: !c.featured }).eq('id', c.id);
    load();
  };

  const openBatches = async (c: Course) => {
    setBatchesCourse(c);
    setBatchesOpen(true);
    const { data } = await supabase.from('course_batches').select('*').eq('course_id', c.id).order('sort_order');
    setBatches((data as CourseBatch[]) ?? []);
  };

  const addBatch = async () => {
    if (!batchesCourse) return;
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from('course_batches')
      .insert({
        course_id: batchesCourse.id,
        name_en: `Batch ${batches.length + 1}`,
        name_am: `ባች ${batches.length + 1}`,
        start_date: today,
        sort_order: batches.length,
      })
      .select()
      .maybeSingle();
    if (error) { toast.error(`Failed to add batch: ${error.message}`); return; }
    if (data) setBatches([...batches, data as CourseBatch]);
    loadBatchCounts();
  };

  const updateBatchField = async (batch: CourseBatch, patch: Partial<CourseBatch>) => {
    setBatches(batches.map((b) => (b.id === batch.id ? { ...b, ...patch } : b)));
    setSavingBatch(batch.id);
    const { error } = await supabase.from('course_batches').update(patch).eq('id', batch.id);
    setSavingBatch(null);
    if (error) toast.error(`Save failed: ${error.message}`);
  };

  const removeBatch = async (id: string) => {
    if (!confirm('Delete this batch? Any student enrollments tied to it will also be removed.')) return;
    const { error } = await supabase.from('course_batches').delete().eq('id', id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    setBatches(batches.filter((b) => b.id !== id));
    toast.success('Batch deleted');
    loadBatchCounts();
  };

  const statusColor: Record<CourseBatch['status'], string> = {
    open: 'bg-success/10 text-success border-success/20',
    full: 'bg-warning/10 text-warning border-warning/20',
    closed: 'bg-muted text-muted-foreground border-border',
    completed: 'bg-primary/10 text-primary border-primary/20',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Courses</h1>
          <p className="mt-1 text-sm text-muted-foreground">Add, edit, hide, or delete driving courses.</p>
        </div>
        <Button onClick={startNew}><Plus className="mr-2 h-4 w-4" /> New Course</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <EditorCard key={c.id} title={c.name_en} description={`${c.duration_en} • ${c.price_en}`} className="!p-4">
            <div className="flex items-center gap-2 mb-3">
              {c.featured && <Badge className="gap-1"><Star className="h-3 w-3" /> Featured</Badge>}
              {!c.visible && <Badge variant="secondary">Hidden</Badge>}
              <Badge variant="outline" className="gap-1 text-muted-foreground">
                <Layers className="h-3 w-3" /> {batchCounts[c.id] ?? 0} batch{(batchCounts[c.id] ?? 0) === 1 ? '' : 'es'}
              </Badge>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => startEdit(c)} className="flex-1">
                <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" variant="outline" onClick={() => openBatches(c)} className="flex-1">
                <Layers className="mr-1.5 h-3.5 w-3.5" /> Batches
              </Button>
              <Button size="sm" variant="ghost" onClick={() => toggleVisible(c)}>
                {c.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => toggleFeatured(c)}>
                <Star className={`h-4 w-4 ${c.featured ? 'fill-warning text-warning' : ''}`} />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => remove(c.id)} className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </EditorCard>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isNew ? 'New Course' : 'Edit Course'}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <BilingualField label="Course Name" valueEn={editing.name_en ?? ''} valueAm={editing.name_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, name_en: v })} onChangeAm={(v) => setEditing({ ...editing, name_am: v })} />
              <BilingualField label="Description" valueEn={editing.description_en ?? ''} valueAm={editing.description_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, description_en: v })} onChangeAm={(v) => setEditing({ ...editing, description_am: v })} multiline rows={3} />
              <div className="grid gap-4 sm:grid-cols-2">
                <BilingualField label="Duration" valueEn={editing.duration_en ?? ''} valueAm={editing.duration_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, duration_en: v })} onChangeAm={(v) => setEditing({ ...editing, duration_am: v })} />
                <BilingualField label="Price" valueEn={editing.price_en ?? ''} valueAm={editing.price_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, price_en: v })} onChangeAm={(v) => setEditing({ ...editing, price_am: v })} />
              </div>
              <BilingualField label="Requirements" valueEn={editing.requirements_en ?? ''} valueAm={editing.requirements_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, requirements_en: v })} onChangeAm={(v) => setEditing({ ...editing, requirements_am: v })} multiline rows={2} />
              <BilingualField label="Schedule" valueEn={editing.schedule_en ?? ''} valueAm={editing.schedule_am ?? ''} onChangeEn={(v) => setEditing({ ...editing, schedule_en: v })} onChangeAm={(v) => setEditing({ ...editing, schedule_am: v })} multiline rows={2} />
              <ImageInput label="Course Image" value={editing.image_url} onChange={(v) => setEditing({ ...editing, image_url: v })} />
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Sort Order"><Input type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} /></Field>
                <div className="flex items-center justify-between rounded-lg border border-border px-3">
                  <span className="text-sm">Featured</span>
                  <Switch checked={editing.featured ?? false} onCheckedChange={(v) => setEditing({ ...editing, featured: v })} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border px-3">
                  <span className="text-sm">Visible</span>
                  <Switch checked={editing.visible ?? false} onCheckedChange={(v) => setEditing({ ...editing, visible: v })} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={save}>Save Course</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={batchesOpen} onOpenChange={setBatchesOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Batches — {batchesCourse?.name_en}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground -mt-2">
            Each batch is a named, dated cohort students can enroll into for this class. Every batch needs its own
            name so students and staff can tell cohorts apart (e.g. &ldquo;Morning Batch A&rdquo;, &ldquo;Batch 12 — Feb 2027&rdquo;).
          </p>

          <div className="space-y-3">
            {batches.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">No batches yet. Add the first one below.</p>
            )}
            {batches.map((b) => (
              <div key={b.id} className="relative space-y-3 rounded-lg border border-border p-4">
                {savingBatch === b.id && (
                  <span className="absolute right-4 top-4 text-[11px] text-muted-foreground">Saving…</span>
                )}
                <BilingualField
                  label="Batch Name *"
                  valueEn={b.name_en}
                  valueAm={b.name_am}
                  onChangeEn={(v) => updateBatchField(b, { name_en: v })}
                  onChangeAm={(v) => updateBatchField(b, { name_am: v })}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Start Date *">
                    <Input type="date" value={b.start_date} onChange={(e) => updateBatchField(b, { start_date: e.target.value })} />
                  </Field>
                  <Field label="End Date">
                    <Input type="date" value={b.end_date ?? ''} onChange={(e) => updateBatchField(b, { end_date: e.target.value || null })} />
                  </Field>
                </div>
                <BilingualField
                  label="Schedule (days / time)"
                  valueEn={b.schedule_en}
                  valueAm={b.schedule_am}
                  onChangeEn={(v) => updateBatchField(b, { schedule_en: v })}
                  onChangeAm={(v) => updateBatchField(b, { schedule_am: v })}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Capacity" hint="Leave blank for unlimited">
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="number"
                        min={0}
                        className="pl-9"
                        value={b.capacity ?? ''}
                        onChange={(e) => updateBatchField(b, { capacity: e.target.value ? Number(e.target.value) : null })}
                      />
                    </div>
                  </Field>
                  <Field label="Status">
                    <Select value={b.status} onValueChange={(v) => updateBatchField(b, { status: v as CourseBatch['status'] })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="full">Full</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={statusColor[b.status]}>{b.status}</Badge>
                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Switch checked={b.visible} onCheckedChange={(v) => updateBatchField(b, { visible: v })} />
                      Visible to students
                    </label>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => removeBatch(b.id)} className="text-destructive hover:text-destructive">
                    <X className="mr-1.5 h-3.5 w-3.5" /> Remove batch
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between border-t border-border pt-4">
            <Button variant="outline" onClick={addBatch}>
              <Plus className="mr-2 h-4 w-4" /> Add Batch
            </Button>
            <Button onClick={() => setBatchesOpen(false)}>Done</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
