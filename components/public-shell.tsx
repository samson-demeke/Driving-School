'use client';

import { ReactNode, useEffect, useState } from 'react';
import { SiteSettings, NavigationItem, SocialLink, Resource } from '@/lib/types';
import { getSiteSettings, getNavigation, getSocialLinks, getResources } from '@/lib/content';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';

const FALLBACK_SETTINGS = {
  school_name_en: 'Addis Driving Academy',
  school_name_am: 'አዲስ ድራይቭንግ አካዳሚ',
  logo_url: null as string | null,
};

/**
 * Wraps a public page with header + footer. Fetches shared chrome data
 * client-side (settings, nav, social). Renders a minimal fallback so the page
 * is never blocked while data loads.
 */
export function PublicShell({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings | typeof FALLBACK_SETTINGS>(FALLBACK_SETTINGS);
  const [nav, setNav] = useState<NavigationItem[]>([]);
  const [social, setSocial] = useState<SocialLink[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([getSiteSettings(), getNavigation(), getSocialLinks(), getResources()]).then(([s, n, sl, r]) => {
      if (!active) return;
      if (s) setSettings(s);
      setNav(n);
      setSocial(sl);
      setResources(r);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader nav={nav} settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings as SiteSettings} socialLinks={social} nav={nav} resources={resources} />
    </div>
  );
}
