'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Eye, EyeOff, ChevronUp, ChevronDown, Link2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { NavigationItem, SocialLink } from '@/lib/types';
import { EditorCard, BilingualField, Field } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Icon } from '@/components/icon';
import { toast } from 'sonner';

const ICON_OPTIONS = ['link', 'facebook', 'instagram', 'youtube', 'telegram', 'tiktok'];

export default function NavigationAdmin() {
  const [nav, setNav] = useState<NavigationItem[]>([]);
  const [social, setSocial] = useState<SocialLink[]>([]);

  const load = () => {
    Promise.all([
      supabase.from('navigation_items').select('*').order('sort_order'),
      supabase.from('social_links').select('*').order('sort_order'),
    ]).then(([n, s]) => {
      setNav((n.data as NavigationItem[]) ?? []);
      setSocial((s.data as SocialLink[]) ?? []);
    });
  };
  useEffect(() => { load(); }, []);

  const addNav = async () => {
    const { error } = await supabase.from('navigation_items').insert({ label_en: 'New Link', label_am: 'አዲስ አገናኝ', url: '/', sort_order: nav.length, visible: true });
    if (error) { toast.error(`Failed: ${error.message}`); return; }
    load();
  };

  const updateNav = async (item: NavigationItem, patch: Partial<NavigationItem>) => {
    await supabase.from('navigation_items').update(patch).eq('id', item.id);
    setNav(nav.map((n) => (n.id === item.id ? { ...n, ...patch } : n)));
  };

  const removeNav = async (id: string) => {
    await supabase.from('navigation_items').delete().eq('id', id); load();
  };

  const moveNav = async (item: NavigationItem, dir: -1 | 1) => {
    const idx = nav.findIndex((n) => n.id === item.id);
    const swap = nav[idx + dir];
    if (!swap) return;
    await Promise.all([
      supabase.from('navigation_items').update({ sort_order: swap.sort_order }).eq('id', item.id),
      supabase.from('navigation_items').update({ sort_order: item.sort_order }).eq('id', swap.id),
    ]);
    load();
  };

  const addSocial = async () => {
    const { error } = await supabase.from('social_links').insert({ platform: 'New Platform', url: 'https://', icon: 'link', sort_order: social.length, visible: true });
    if (error) { toast.error(`Failed: ${error.message}`); return; }
    load();
  };

  const updateSocial = async (item: SocialLink, patch: Partial<SocialLink>) => {
    await supabase.from('social_links').update(patch).eq('id', item.id);
    setSocial(social.map((s) => (s.id === item.id ? { ...s, ...patch } : s)));
  };

  const removeSocial = async (id: string) => {
    await supabase.from('social_links').delete().eq('id', id); load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Navigation & Social</h1>
        <p className="mt-1 text-sm text-muted-foreground">Edit the top menu and social media links.</p>
      </div>

      <Tabs defaultValue="nav">
        <TabsList>
          <TabsTrigger value="nav">Menu Items</TabsTrigger>
          <TabsTrigger value="social">Social Links</TabsTrigger>
        </TabsList>

        <TabsContent value="nav" className="mt-4">
          <EditorCard title="Navigation Menu" description="The links shown in the website header."
            actions={<Button size="sm" onClick={addNav}><Plus className="mr-1.5 h-4 w-4" /> Add Link</Button>}
          >
            <div className="space-y-3">
              {nav.map((n, idx) => (
                <div key={n.id} className="rounded-lg border border-border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="flex flex-col">
                        <button onClick={() => moveNav(n, -1)} disabled={idx === 0} className="disabled:opacity-30 hover:text-foreground"><ChevronUp className="h-4 w-4" /></button>
                        <button onClick={() => moveNav(n, 1)} disabled={idx === nav.length - 1} className="disabled:opacity-30 hover:text-foreground"><ChevronDown className="h-4 w-4" /></button>
                      </div>
                      <Link2 className="h-4 w-4" /> {n.url}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={n.visible} onCheckedChange={(v) => updateNav(n, { visible: v })} />
                      <button onClick={() => removeNav(n.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <BilingualField label="Label" valueEn={n.label_en} valueAm={n.label_am} onChangeEn={(v) => updateNav(n, { label_en: v })} onChangeAm={(v) => updateNav(n, { label_am: v })} />
                  <Field label="URL"><Input value={n.url} onChange={(e) => updateNav(n, { url: e.target.value })} placeholder="/about or https://..." /></Field>
                </div>
              ))}
              {nav.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No menu items.</p>}
            </div>
          </EditorCard>
        </TabsContent>

        <TabsContent value="social" className="mt-4">
          <EditorCard title="Social Media Links" description="Links shown in the footer."
            actions={<Button size="sm" onClick={addSocial}><Plus className="mr-1.5 h-4 w-4" /> Add Link</Button>}
          >
            <div className="space-y-3">
              {social.map((s) => (
                <div key={s.id} className="rounded-lg border border-border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon name={s.icon} className="h-4 w-4" /></div>
                      {s.platform}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={s.visible} onCheckedChange={(v) => updateSocial(s, { visible: v })} />
                      <button onClick={() => removeSocial(s.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Platform Name"><Input value={s.platform} onChange={(e) => updateSocial(s, { platform: e.target.value })} /></Field>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">Icon</label>
                      <div className="flex gap-1.5">
                        {ICON_OPTIONS.map((ic) => (
                          <button key={ic} onClick={() => updateSocial(s, { icon: ic })} className={`flex h-8 w-8 items-center justify-center rounded-md border ${s.icon === ic ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}>
                            <Icon name={ic} className="h-4 w-4" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Field label="URL"><Input value={s.url} onChange={(e) => updateSocial(s, { url: e.target.value })} /></Field>
                </div>
              ))}
              {social.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No social links.</p>}
            </div>
          </EditorCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
