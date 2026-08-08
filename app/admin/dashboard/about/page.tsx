'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { AboutContent, CoreValue, AboutMedia } from '@/lib/types';
import { Icon } from '@/components/icon';
import { ImageInput } from '@/components/admin/image-input';
import { SaveBar, showToastOnSave } from '@/components/admin/save-bar';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';

const ICON_OPTIONS = ['shield-check', 'heart', 'graduation-cap', 'handshake', 'award', 'star', 'users', 'check-circle'];

export default function AboutEditor() {
  const [about, setAbout] = useState<AboutContent | null>(null);
  const [values, setValues] = useState<CoreValue[]>([]);
  const [media, setMedia] = useState<AboutMedia[]>([]);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    Promise.all([
      supabase.from('about_content').select('*').eq('id', 1).maybeSingle(),
      supabase.from('core_values').select('*').order('sort_order'),
      supabase.from('about_media').select('*').order('sort_order'),
    ]).then(([a, v, m]) => {
      if (a.data) setAbout(a.data as AboutContent);
      setValues((v.data as CoreValue[]) ?? []);
      setMedia((m.data as AboutMedia[]) ?? []);
    });
  }, []);

  if (!about) return <div className="py-20 text-center text-muted-foreground">Loading...</div>;

  const update = (patch: Partial<AboutContent>) => setAbout({ ...about, ...patch });

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from('about_content').update({ ...about, updated_at: new Date().toISOString() }).eq('id', 1);
    setSaving(false);
    showToastOnSave(error?.message ?? null);
    if (!error) setLastSaved(new Date());
  };

  const addValue = async () => {
    const { data, error } = await supabase.from('core_values').insert({ icon: 'shield-check', title_en: 'New Value', title_am: 'አዲስ እሴት', description_en: '', description_am: '', sort_order: values.length }).select().single();
    if (error) { toast.error(`Failed: ${error.message}`); return; }
    setValues([...values, data as CoreValue]);
  };

  const updateValue = async (v: CoreValue, patch: Partial<CoreValue>) => {
    await supabase.from('core_values').update(patch).eq('id', v.id);
    setValues(values.map((x) => (x.id === v.id ? { ...x, ...patch } : x)));
  };

  const removeValue = async (id: string) => {
    await supabase.from('core_values').delete().eq('id', id);
    setValues(values.filter((v) => v.id !== id));
  };

  const addMedia = async () => {
    const { data, error } = await supabase.from('about_media').insert({ type: 'image', url: '', sort_order: media.length }).select().single();
    if (error) { toast.error(`Failed: ${error.message}`); return; }
    setMedia([...media, data as AboutMedia]);
  };

  const updateMedia = async (m: AboutMedia, patch: Partial<AboutMedia>) => {
    await supabase.from('about_media').update(patch).eq('id', m.id);
    setMedia(media.map((x) => (x.id === m.id ? { ...x, ...patch } : x)));
  };

  const removeMedia = async (id: string) => {
    await supabase.from('about_media').delete().eq('id', id);
    setMedia(media.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">About Page Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">Edit the About page content, core values, and media.</p>
      </div>

      <Tabs defaultValue="content">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="content">Page Content</TabsTrigger>
          <TabsTrigger value="values">Core Values</TabsTrigger>
          <TabsTrigger value="media">Media</TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="mt-4 space-y-4">
          <EditorCard title="History" description="School history section.">
            <div className="space-y-4">
              <BilingualField label="History Title" valueEn={about.history_title_en} valueAm={about.history_title_am} onChangeEn={(v) => update({ history_title_en: v })} onChangeAm={(v) => update({ history_title_am: v })} />
              <BilingualField label="History Text" valueEn={about.history_en} valueAm={about.history_am} onChangeEn={(v) => update({ history_en: v })} onChangeAm={(v) => update({ history_am: v })} multiline rows={5} />
              <ImageInput label="History Image" value={about.history_image_url} onChange={(v) => update({ history_image_url: v })} />
            </div>
          </EditorCard>

          <EditorCard title="Mission & Vision">
            <div className="space-y-4">
              <BilingualField label="Mission Title" valueEn={about.mission_title_en} valueAm={about.mission_title_am} onChangeEn={(v) => update({ mission_title_en: v })} onChangeAm={(v) => update({ mission_title_am: v })} />
              <BilingualField label="Mission Text" valueEn={about.mission_en} valueAm={about.mission_am} onChangeEn={(v) => update({ mission_en: v })} onChangeAm={(v) => update({ mission_am: v })} multiline rows={3} />
              <BilingualField label="Vision Title" valueEn={about.vision_title_en} valueAm={about.vision_title_am} onChangeEn={(v) => update({ vision_title_en: v })} onChangeAm={(v) => update({ vision_title_am: v })} />
              <BilingualField label="Vision Text" valueEn={about.vision_en} valueAm={about.vision_am} onChangeEn={(v) => update({ vision_en: v })} onChangeAm={(v) => update({ vision_am: v })} multiline rows={3} />
            </div>
          </EditorCard>

          <EditorCard title="Why We Exist">
            <div className="space-y-4">
              <BilingualField label="Why Title" valueEn={about.why_title_en} valueAm={about.why_title_am} onChangeEn={(v) => update({ why_title_en: v })} onChangeAm={(v) => update({ why_title_am: v })} />
              <BilingualField label="Why Text" valueEn={about.why_en} valueAm={about.why_am} onChangeEn={(v) => update({ why_en: v })} onChangeAm={(v) => update({ why_am: v })} multiline rows={4} />
            </div>
          </EditorCard>

          <EditorCard title="Our Experience">
            <div className="space-y-4">
              <BilingualField label="Experience Title" valueEn={about.experience_title_en} valueAm={about.experience_title_am} onChangeEn={(v) => update({ experience_title_en: v })} onChangeAm={(v) => update({ experience_title_am: v })} />
              <BilingualField label="Experience Text" valueEn={about.experience_en} valueAm={about.experience_am} onChangeEn={(v) => update({ experience_en: v })} onChangeAm={(v) => update({ experience_am: v })} multiline rows={4} />
              <ImageInput label="Experience Image" value={about.experience_image_url} onChange={(v) => update({ experience_image_url: v })} />
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="values" className="mt-4">
          <EditorCard title="Core Values" description="The values cards shown on the About page."
            actions={<Button size="sm" onClick={addValue}><Plus className="mr-1.5 h-4 w-4" /> Add Value</Button>}
          >
            <div className="space-y-3">
              {values.map((v) => (
                <div key={v.id} className="rounded-lg border border-border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {ICON_OPTIONS.map((ic) => (
                        <button key={ic} onClick={() => updateValue(v, { icon: ic })} className={`flex h-8 w-8 items-center justify-center rounded-md border ${v.icon === ic ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}>
                          <Icon name={ic} className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                    <button onClick={() => removeValue(v.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <BilingualField label="Title" valueEn={v.title_en} valueAm={v.title_am} onChangeEn={(val) => updateValue(v, { title_en: val })} onChangeAm={(val) => updateValue(v, { title_am: val })} />
                  <BilingualField label="Description" valueEn={v.description_en} valueAm={v.description_am} onChangeEn={(val) => updateValue(v, { description_en: val })} onChangeAm={(val) => updateValue(v, { description_am: val })} multiline rows={2} />
                </div>
              ))}
              {values.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No values yet.</p>}
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="media" className="mt-4">
          <EditorCard title="About Page Media" description="Images and videos for the About page."
            actions={<Button size="sm" onClick={addMedia}><Plus className="mr-1.5 h-4 w-4" /> Add Media</Button>}
          >
            <div className="space-y-3">
              {media.map((m) => (
                <div key={m.id} className="rounded-lg border border-border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{m.type === 'video' ? 'Video' : 'Image'}</span>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant={m.type === 'image' ? 'default' : 'outline'} onClick={() => updateMedia(m, { type: 'image' })}>Image</Button>
                      <Button size="sm" variant={m.type === 'video' ? 'default' : 'outline'} onClick={() => updateMedia(m, { type: 'video' })}>Video</Button>
                      <button onClick={() => removeMedia(m.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <ImageInput label={m.type === 'video' ? 'Video URL' : 'Image'} value={m.url} onChange={(val) => updateMedia(m, { url: val ?? '' })} />
                  <BilingualField label="Caption" valueEn={m.caption_en ?? ''} valueAm={m.caption_am ?? ''} onChangeEn={(val) => updateMedia(m, { caption_en: val })} onChangeAm={(val) => updateMedia(m, { caption_am: val })} />
                </div>
              ))}
              {media.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No media yet.</p>}
            </div>
          </EditorCard>
        </TabsContent>
      </Tabs>

      <SaveBar saving={saving} onSave={save} lastSaved={lastSaved} />
    </div>
  );
}
