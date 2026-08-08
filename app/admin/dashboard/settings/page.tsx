'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { SiteSettings } from '@/lib/types';
import { ImageInput } from '@/components/admin/image-input';
import { SaveBar, showToastOnSave } from '@/components/admin/save-bar';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function SettingsPage() {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    supabase.from('site_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) setS(data as SiteSettings);
    });
  }, []);

  if (!s) return <div className="py-20 text-center text-muted-foreground">Loading...</div>;

  const update = (patch: Partial<SiteSettings>) => setS({ ...s, ...patch });

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from('site_settings').update({ ...s, updated_at: new Date().toISOString() }).eq('id', 1);
    setSaving(false);
    showToastOnSave(error?.message ?? null);
    if (!error) setLastSaved(new Date());
  };

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Website Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your school's identity, SEO, and contact details.</p>
      </div>

      <EditorCard title="School Identity" description="Logo, favicon, and school name shown across the site.">
        <div className="space-y-4">
          <ImageInput label="Logo" value={s.logo_url} onChange={(v) => update({ logo_url: v })} />
          <ImageInput label="Favicon" value={s.favicon_url} onChange={(v) => update({ favicon_url: v })} />
          <BilingualField
            label="School Name"
            valueEn={s.school_name_en}
            valueAm={s.school_name_am}
            onChangeEn={(v) => update({ school_name_en: v })}
            onChangeAm={(v) => update({ school_name_am: v })}
          />
        </div>
      </EditorCard>

      <EditorCard title="SEO" description="Browser title and meta description for search engines.">
        <div className="space-y-4">
          <BilingualField
            label="Website Title"
            valueEn={s.site_title_en}
            valueAm={s.site_title_am}
            onChangeEn={(v) => update({ site_title_en: v })}
            onChangeAm={(v) => update({ site_title_am: v })}
          />
          <BilingualField
            label="Meta Description"
            valueEn={s.meta_description_en}
            valueAm={s.meta_description_am}
            onChangeEn={(v) => update({ meta_description_en: v })}
            onChangeAm={(v) => update({ meta_description_am: v })}
            multiline
            rows={3}
          />
        </div>
      </EditorCard>

      <EditorCard title="Contact Information" description="Primary contact details shown in header and footer.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Primary Phone">
            <Input value={s.primary_phone} onChange={(e) => update({ primary_phone: e.target.value })} />
          </Field>
          <Field label="Secondary Phone">
            <Input value={s.secondary_phone ?? ''} onChange={(e) => update({ secondary_phone: e.target.value })} />
          </Field>
          <Field label="Primary Email">
            <Input value={s.primary_email} onChange={(e) => update({ primary_email: e.target.value })} />
          </Field>
          <Field label="Secondary Email">
            <Input value={s.secondary_email ?? ''} onChange={(e) => update({ secondary_email: e.target.value })} />
          </Field>
          <BilingualField
            label="Address"
            valueEn={s.address_en}
            valueAm={s.address_am}
            onChangeEn={(v) => update({ address_en: v })}
            onChangeAm={(v) => update({ address_am: v })}
          />
          <BilingualField
            label="Office Hours"
            valueEn={s.office_hours_en}
            valueAm={s.office_hours_am}
            onChangeEn={(v) => update({ office_hours_en: v })}
            onChangeAm={(v) => update({ office_hours_am: v })}
          />
        </div>
        <div className="mt-4">
          <Field label="Google Maps Embed URL" hint="Paste the src URL from Google Maps embed code.">
            <Textarea rows={2} value={s.maps_embed_url} onChange={(e) => update({ maps_embed_url: e.target.value })} />
          </Field>
        </div>
      </EditorCard>

      <EditorCard title="Footer" description="Footer text and copyright notice.">
        <div className="space-y-4">
          <BilingualField
            label="Footer Text"
            valueEn={s.footer_text_en}
            valueAm={s.footer_text_am}
            onChangeEn={(v) => update({ footer_text_en: v })}
            onChangeAm={(v) => update({ footer_text_am: v })}
            multiline
            rows={2}
          />
          <BilingualField
            label="Copyright Text"
            valueEn={s.copyright_en}
            valueAm={s.copyright_am}
            onChangeEn={(v) => update({ copyright_en: v })}
            onChangeAm={(v) => update({ copyright_am: v })}
          />
        </div>
      </EditorCard>

      <SaveBar saving={saving} onSave={save} lastSaved={lastSaved} />
    </div>
  );
}
