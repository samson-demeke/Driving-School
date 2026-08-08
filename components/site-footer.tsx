'use client';

import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, FileText, Download } from 'lucide-react';
import { SiteSettings, SocialLink, NavigationItem, Resource } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { Icon } from './icon';
import { BrandLogo } from './brand-logo';

function formatFileSize(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function SiteFooter({
  settings,
  socialLinks,
  nav,
  resources = [],
}: {
  settings: SiteSettings;
  socialLinks: SocialLink[];
  nav: NavigationItem[];
  resources?: Resource[];
}) {
  const { lang } = useLanguage();
  const schoolName = L(settings.school_name_en, settings.school_name_am, lang);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card/40">
      <div className="container-wide grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-6 lg:py-16">
        <div className="space-y-4 lg:col-span-2">
          <BrandLogo logoUrl={settings.logo_url} schoolName={schoolName} />
          <p className="text-sm leading-relaxed text-muted-foreground">
            {L(settings.footer_text_en, settings.footer_text_am, lang)}
          </p>
          <div className="flex flex-wrap gap-2">
            {socialLinks.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.platform}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-all hover:border-primary hover:text-primary hover:shadow-sm"
              >
                <Icon name={s.icon} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
            {lang === 'am' ? 'ፈጣሪ አገናኞች' : 'Quick Links'}
          </h3>
          <ul className="space-y-2.5">
            {nav.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.url}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {L(item.label_en, item.label_am, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {resources.length > 0 && (
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
              {lang === 'am' ? 'ሰነዶች' : 'Resources'}
            </h3>
            <ul className="space-y-2.5">
              {resources.map((r) => {
                const size = formatFileSize(r.file_size_bytes);
                return (
                  <li key={r.id}>
                    <a
                      href={r.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="group flex items-start gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="flex-1">
                        {L(r.title_en, r.title_am, lang)}
                        {size && <span className="ml-1.5 text-xs text-muted-foreground/70">({size})</span>}
                      </span>
                      <Download className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
            {lang === 'am' ? 'ይከታተሉን' : 'Contact'}
          </h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{L(settings.address_en, settings.address_am, lang)}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-primary" />
              <a href={`tel:${settings.primary_phone}`} className="hover:text-primary">
                {settings.primary_phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-primary" />
              <a href={`mailto:${settings.primary_email}`} className="hover:text-primary">
                {settings.primary_email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{L(settings.office_hours_en, settings.office_hours_am, lang)}</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
            {lang === 'am' ? 'የአገልግሎት ሰዓታት' : 'Office Hours'}
          </h3>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {L(settings.office_hours_en, settings.office_hours_am, lang)}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-wide flex flex-col items-center justify-between gap-3 py-5 text-sm text-muted-foreground sm:flex-row">
          <p>
            &copy; {year} {schoolName}. {L(settings.copyright_en, settings.copyright_am, lang)}
          </p>
          <Link href="/admin/login" className="text-xs text-muted-foreground/60 transition-colors hover:text-foreground">
            {lang === 'am' ? 'የአስተዳዳሪ መግቢያ' : 'Admin Login'}
          </Link>
        </div>
      </div>
    </footer>
  );
}
