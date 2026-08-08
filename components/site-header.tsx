'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Globe, ChevronDown, LogIn } from 'lucide-react';
import { NavigationItem, Language } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { BrandLogo } from './brand-logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function SiteHeader({
  nav,
  settings,
}: {
  nav: NavigationItem[];
  settings: { school_name_en: string; school_name_am: string; logo_url: string | null };
}) {
  const { lang, setLang, isHydrated } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const schoolName = L(settings.school_name_en, settings.school_name_am, lang);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled ? 'border-b border-border/60 bg-background/80 backdrop-blur-md shadow-sm' : 'bg-transparent'
      )}
    >
      <div className="container-wide flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" aria-label={schoolName} className="shrink-0">
          <BrandLogo logoUrl={settings.logo_url} schoolName={schoolName} />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => {
            const active = pathname === item.url || (item.url !== '/' && pathname.startsWith(item.url));
            return (
              <Link
                key={item.id}
                href={item.url}
                className={cn(
                  'relative rounded-md px-3.5 py-2 text-sm font-medium transition-colors',
                  active ? 'text-primary' : 'text-foreground/70 hover:text-foreground'
                )}
              >
                {L(item.label_en, item.label_am, lang)}
                {active && (
                  <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LangToggle lang={lang} setLang={setLang} isHydrated={isHydrated} />
          <Button asChild size="sm" variant="ghost" className="hidden sm:inline-flex">
            <Link href="/admin/login">
              <LogIn className="mr-1.5 h-4 w-4" />
              {lang === 'am' ? 'መግቢያ' : 'Login'}
            </Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/enroll">{lang === 'am' ? 'ይመዝገቡ' : 'Enroll Now'}</Link>
          </Button>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground lg:hidden"
            onClick={() => setOpen((p) => !p)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background lg:hidden">
          <nav className="container-wide flex flex-col py-3">
            {nav.map((item) => {
              const active = pathname === item.url;
              return (
                <Link
                  key={item.id}
                  href={item.url}
                  className={cn(
                    'rounded-md px-3 py-2.5 text-base font-medium transition-colors',
                    active ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-muted'
                  )}
                >
                  {L(item.label_en, item.label_am, lang)}
                </Link>
              );
            })}
            <Button asChild variant="outline" className="mt-3">
              <Link href="/admin/login">
                <LogIn className="mr-1.5 h-4 w-4" />
                {lang === 'am' ? 'መግቢያ' : 'Admin Login'}
              </Link>
            </Button>
            <Button asChild className="mt-2">
              <Link href="/enroll">{lang === 'am' ? 'ይመዝገቡ' : 'Enroll Now'}</Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}

function LangToggle({
  lang,
  setLang,
  isHydrated,
}: {
  lang: Language;
  setLang: (l: Language) => void;
  isHydrated: boolean;
}) {
  const [open, setOpen] = useState(false);
  if (!isHydrated) {
    return (
      <div className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-2.5 text-sm font-medium">
        <Globe className="h-4 w-4" />
        <span>EN</span>
      </div>
    );
  }
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-2.5 text-sm font-medium transition-colors hover:bg-muted"
      >
        <Globe className="h-4 w-4 text-primary" />
        <span>{lang === 'am' ? 'አማ' : 'EN'}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-60" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-1.5 w-32 overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
            {(['en', 'am'] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLang(l);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2 text-sm transition-colors hover:bg-muted',
                  lang === l ? 'font-semibold text-primary' : 'text-foreground'
                )}
              >
                {l === 'en' ? 'English' : 'አማርኛ'}
                {lang === l && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
