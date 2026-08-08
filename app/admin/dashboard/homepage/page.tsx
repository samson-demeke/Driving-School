'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { HomepageContent, Statistic, WhyChooseUs, TrainingStep, Testimonial } from '@/lib/types';
import { Icon } from '@/components/icon';
import { ImageInput } from '@/components/admin/image-input';
import { SaveBar, showToastOnSave } from '@/components/admin/save-bar';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function HomepageEditor() {
  const [home, setHome] = useState<HomepageContent | null>(null);
  const [stats, setStats] = useState<Statistic[]>([]);
  const [why, setWhy] = useState<WhyChooseUs[]>([]);
  const [steps, setSteps] = useState<TrainingStep[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    Promise.all([
      supabase.from('homepage_content').select('*').eq('id', 1).maybeSingle(),
      supabase.from('statistics').select('*').order('sort_order'),
      supabase.from('why_choose_us').select('*').order('sort_order'),
      supabase.from('training_steps').select('*').order('sort_order'),
      supabase.from('testimonials').select('*').order('sort_order'),
    ]).then(([h, st, w, ts, tm]) => {
      if (h.data) setHome(h.data as HomepageContent);
      setStats((st.data as Statistic[]) ?? []);
      setWhy((w.data as WhyChooseUs[]) ?? []);
      setSteps((ts.data as TrainingStep[]) ?? []);
      setTestimonials((tm.data as Testimonial[]) ?? []);
    });
  }, []);

  if (!home) return <div className="py-20 text-center text-muted-foreground">Loading...</div>;

  const update = (patch: Partial<HomepageContent>) => setHome({ ...home, ...patch });

  const saveHome = async () => {
    setSaving(true);
    const { error } = await supabase.from('homepage_content').update({ ...home, updated_at: new Date().toISOString() }).eq('id', 1);
    setSaving(false);
    showToastOnSave(error?.message ?? null);
    if (!error) setLastSaved(new Date());
  };

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Homepage Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">Edit all homepage sections and toggle their visibility.</p>
      </div>

      <Tabs defaultValue="hero">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="welcome">Welcome</TabsTrigger>
          <TabsTrigger value="sections">Sections Toggle</TabsTrigger>
          <TabsTrigger value="process">Process</TabsTrigger>
          <TabsTrigger value="cta">Call to Action</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="why">Why Choose Us</TabsTrigger>
          <TabsTrigger value="steps">Training Steps</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
        </TabsList>

        <TabsContent value="hero" className="mt-4 space-y-4">
          <EditorCard title="Hero Banner" description="The first thing visitors see at the top of your homepage.">
            <div className="space-y-4">
              <BilingualField label="Hero Title" valueEn={home.hero_title_en} valueAm={home.hero_title_am} onChangeEn={(v) => update({ hero_title_en: v })} onChangeAm={(v) => update({ hero_title_am: v })} />
              <BilingualField label="Hero Subtitle" valueEn={home.hero_subtitle_en} valueAm={home.hero_subtitle_am} onChangeEn={(v) => update({ hero_subtitle_en: v })} onChangeAm={(v) => update({ hero_subtitle_am: v })} multiline rows={3} />
              <ImageInput label="Hero Background Image" value={home.hero_image_url} onChange={(v) => update({ hero_image_url: v })} />
              <Field label="Hero Background Video URL (optional)">
                <Input value={home.hero_video_url ?? ''} onChange={(e) => update({ hero_video_url: e.target.value })} placeholder="https://..." />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <BilingualField label="Button 1 Text" valueEn={home.hero_button1_text_en} valueAm={home.hero_button1_text_am} onChangeEn={(v) => update({ hero_button1_text_en: v })} onChangeAm={(v) => update({ hero_button1_text_am: v })} />
                <Field label="Button 1 URL"><Input value={home.hero_button1_url} onChange={(e) => update({ hero_button1_url: e.target.value })} /></Field>
                <BilingualField label="Button 2 Text" valueEn={home.hero_button2_text_en} valueAm={home.hero_button2_text_am} onChangeEn={(v) => update({ hero_button2_text_en: v })} onChangeAm={(v) => update({ hero_button2_text_am: v })} />
                <Field label="Button 2 URL"><Input value={home.hero_button2_url} onChange={(e) => update({ hero_button2_url: e.target.value })} /></Field>
              </div>
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="welcome" className="mt-4">
          <EditorCard title="Welcome Section" description="Introduction text and image shown below the hero.">
            <div className="space-y-4">
              <BilingualField label="Welcome Title" valueEn={home.welcome_title_en} valueAm={home.welcome_title_am} onChangeEn={(v) => update({ welcome_title_en: v })} onChangeAm={(v) => update({ welcome_title_am: v })} />
              <BilingualField label="Welcome Body" valueEn={home.welcome_body_en} valueAm={home.welcome_body_am} onChangeEn={(v) => update({ welcome_body_en: v })} onChangeAm={(v) => update({ welcome_body_am: v })} multiline rows={5} />
              <ImageInput label="Welcome Image" value={home.welcome_image_url} onChange={(v) => update({ welcome_image_url: v })} />
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="sections" className="mt-4">
          <EditorCard title="Section Visibility" description="Show or hide homepage sections.">
            <div className="space-y-3">
              {([
                ['show_statistics', 'Statistics Strip'],
                ['show_why_choose_us', 'Why Choose Us'],
                ['show_training_process', 'Training Process'],
                ['show_testimonials', 'Testimonials'],
                ['show_instructors', 'Instructors Preview'],
                ['show_news', 'Latest News'],
              ] as const).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <span className="text-sm font-medium">{label}</span>
                  <Switch checked={home[key] as boolean} onCheckedChange={(v) => update({ [key]: v } as Partial<HomepageContent>)} />
                </div>
              ))}
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="process" className="mt-4">
          <EditorCard title="Training Process Header" description="Title and subtitle above the training steps.">
            <div className="space-y-4">
              <BilingualField label="Process Title" valueEn={home.process_title_en} valueAm={home.process_title_am} onChangeEn={(v) => update({ process_title_en: v })} onChangeAm={(v) => update({ process_title_am: v })} />
              <BilingualField label="Process Subtitle" valueEn={home.process_subtitle_en} valueAm={home.process_subtitle_am} onChangeEn={(v) => update({ process_subtitle_en: v })} onChangeAm={(v) => update({ process_subtitle_am: v })} multiline rows={2} />
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="cta" className="mt-4">
          <EditorCard title="Call to Action" description="The closing banner that encourages enrollment.">
            <div className="space-y-4">
              <BilingualField label="CTA Title" valueEn={home.cta_title_en} valueAm={home.cta_title_am} onChangeEn={(v) => update({ cta_title_en: v })} onChangeAm={(v) => update({ cta_title_am: v })} />
              <BilingualField label="CTA Subtitle" valueEn={home.cta_subtitle_en} valueAm={home.cta_subtitle_am} onChangeEn={(v) => update({ cta_subtitle_en: v })} onChangeAm={(v) => update({ cta_subtitle_am: v })} multiline rows={3} />
              <div className="grid gap-4 sm:grid-cols-2">
                <BilingualField label="CTA Button Text" valueEn={home.cta_button_text_en} valueAm={home.cta_button_text_am} onChangeEn={(v) => update({ cta_button_text_en: v })} onChangeAm={(v) => update({ cta_button_text_am: v })} />
                <Field label="CTA Button URL"><Input value={home.cta_button_url} onChange={(e) => update({ cta_button_url: e.target.value })} /></Field>
              </div>
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="stats" className="mt-4">
          <RepeaterEditor
            title="Statistics"
            items={stats}
            setItems={setStats}
            table="statistics"
            fields={[
              { key: 'value_en', keyAm: 'value_am', label: 'Value' },
              { key: 'label_en', keyAm: 'label_am', label: 'Label' },
            ]}
            iconField="icon"
            extraField="sort_order"
          />
        </TabsContent>

        <TabsContent value="why" className="mt-4">
          <RepeaterEditor
            title="Why Choose Us Cards"
            items={why}
            setItems={setWhy}
            table="why_choose_us"
            fields={[
              { key: 'title_en', keyAm: 'title_am', label: 'Title' },
              { key: 'description_en', keyAm: 'description_am', label: 'Description', multiline: true },
            ]}
            iconField="icon"
            extraField="sort_order"
          />
        </TabsContent>

        <TabsContent value="steps" className="mt-4">
          <RepeaterEditor
            title="Training Steps"
            items={steps}
            setItems={setSteps}
            table="training_steps"
            fields={[
              { key: 'title_en', keyAm: 'title_am', label: 'Title' },
              { key: 'description_en', keyAm: 'description_am', label: 'Description', multiline: true },
            ]}
            iconField="icon"
            extraFields={[{ key: 'step_number', label: 'Step Number', type: 'number' }, { key: 'sort_order', label: 'Sort Order', type: 'number' }]}
          />
        </TabsContent>

        <TabsContent value="testimonials" className="mt-4">
          <RepeaterEditor
            title="Testimonials"
            items={testimonials}
            setItems={setTestimonials}
            table="testimonials"
            fields={[
              { key: 'student_name_en', keyAm: 'student_name_am', label: 'Student Name' },
              { key: 'quote_en', keyAm: 'quote_am', label: 'Quote', multiline: true },
              { key: 'location_en', keyAm: 'location_am', label: 'Location' },
            ]}
            extraFields={[{ key: 'rating', label: 'Rating (1-5)', type: 'number' }]}
            imageField="photo_url"
            extraField="sort_order"
          />
        </TabsContent>
      </Tabs>

      <SaveBar saving={saving} onSave={saveHome} lastSaved={lastSaved} />
    </div>
  );
}

interface RepeaterField {
  key: string;
  keyAm: string;
  label: string;
  multiline?: boolean;
}
interface ExtraField {
  key: string;
  label: string;
  type?: 'text' | 'number';
}

const ICON_OPTIONS = [
  'graduation-cap', 'users', 'award', 'check-circle', 'badge-check', 'car', 'clock',
  'shield-check', 'banknote', 'map-pin', 'file-text', 'book-open', 'clipboard-check',
  'heart', 'handshake', 'star',
];

function RepeaterEditor<T extends { id?: string; [k: string]: any }>({
  title,
  items,
  setItems,
  table,
  fields,
  iconField,
  imageField,
  extraField,
  extraFields,
}: {
  title: string;
  items: T[];
  setItems: (items: T[]) => void;
  table: string;
  fields: RepeaterField[];
  iconField?: string;
  imageField?: string;
  extraField?: string;
  extraFields?: ExtraField[];
}) {
  const add = async () => {
    const newItem: any = {};
    fields.forEach((f) => {
      newItem[f.key] = '';
      newItem[f.keyAm] = '';
    });
    if (extraFields) extraFields.forEach((f) => (newItem[f.key] = f.type === 'number' ? 0 : ''));
    if (extraField) newItem[extraField] = items.length;
    if (iconField) newItem[iconField] = 'check-circle';
    if (imageField) newItem[imageField] = null;

    const { data, error } = await supabase.from(table).insert(newItem).select().single();
    if (error) {
      toast.error(`Add failed: ${error.message}`);
      return;
    }
    setItems([...items, data as T]);
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) {
      toast.error(`Delete failed: ${error.message}`);
      return;
    }
    setItems(items.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, patch: Partial<T>) => {
    setItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const saveItem = async (item: T) => {
    if (!item.id) return;
    const { error } = await supabase.from(table).update(item).eq('id', item.id);
    showToastOnSave(error?.message ?? null);
  };

  return (
    <EditorCard
      title={title}
      description="Add, edit, and reorder items. Changes save automatically when you edit a field and click away."
      actions={
        <Button size="sm" onClick={add}>
          <Plus className="mr-1.5 h-4 w-4" /> Add
        </Button>
      }
    >
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No items yet. Click "Add" to create one.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="rounded-lg border border-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <GripVertical className="h-4 w-4" />
                  Item {idx + 1}
                </div>
                <button onClick={() => item.id && remove(item.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {imageField && (
                <ImageInput label="Image" value={item[imageField]} onChange={(v) => updateItem(item.id!, { [imageField]: v } as Partial<T>)} />
              )}
              {iconField && (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Icon</label>
                  <div className="flex flex-wrap gap-1.5">
                    {ICON_OPTIONS.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => {
                          updateItem(item.id!, { [iconField]: ic } as Partial<T>);
                        }}
                        className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${item[iconField] === ic ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}
                      >
                        <Icon name={ic} className="h-4 w-4" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {fields.map((f) => (
                <BilingualField
                  key={f.key}
                  label={f.label}
                  valueEn={item[f.key] ?? ''}
                  valueAm={item[f.keyAm] ?? ''}
                  onChangeEn={(v) => updateItem(item.id!, { [f.key]: v } as Partial<T>)}
                  onChangeAm={(v) => updateItem(item.id!, { [f.keyAm]: v } as Partial<T>)}
                  multiline={f.multiline}
                />
              ))}
              {extraFields && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {extraFields.map((f) => (
                    <div key={f.key} className="space-y-1.5">
                      <label className="text-sm font-medium">{f.label}</label>
                      <Input
                        type={f.type === 'number' ? 'number' : 'text'}
                        value={item[f.key] ?? ''}
                        onChange={(e) => updateItem(item.id!, { [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value } as Partial<T>)}
                      />
                    </div>
                  ))}
                </div>
              )}
              <Button size="sm" variant="outline" onClick={() => saveItem(item)}>
                Save this item
              </Button>
            </div>
          ))}
        </div>
      )}
    </EditorCard>
  );
}
