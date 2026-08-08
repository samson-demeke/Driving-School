'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AboutContent, CoreValue, AboutMedia } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { getAboutContent, getCoreValues, getAboutMedia } from '@/lib/content';
import { PublicShell } from '@/components/public-shell';
import { SectionHeading, PageHero, Spinner } from '@/components/section';
import { Icon } from '@/components/icon';
import { Card, CardContent } from '@/components/ui/card';

export default function AboutPage() {
  const { lang } = useLanguage();
  const [about, setAbout] = useState<AboutContent | null>(null);
  const [values, setValues] = useState<CoreValue[]>([]);
  const [media, setMedia] = useState<AboutMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAboutContent(), getCoreValues(), getAboutMedia()]).then(([a, v, m]) => {
      setAbout(a);
      setValues(v);
      setMedia(m);
      setLoading(false);
    });
  }, []);

  if (loading || !about) {
    return (
      <PublicShell>
        <Spinner className="min-h-[60vh]" />
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <PageHero
        title={lang === 'am' ? 'ስለ አዲስ ድራይቭንግ አካዳሚ' : 'About Addis Driving Academy'}
        subtitle={lang === 'am' ? 'የኢትዮጵያ መንገዶችን ደህንነቱን የተጠበቀ በማድረግ ላይ ያለን ታሪክ፣ ተልዕክና ራዕይ ይወቁ።' : 'Learn about our history, mission, and commitment to safer roads in Ethiopia.'}
      />

      <HistorySection about={about} lang={lang} />
      <MissionVisionSection about={about} lang={lang} />
      <CoreValuesSection values={values} lang={lang} />
      <WhySection about={about} lang={lang} />
      <ExperienceSection about={about} lang={lang} />
      {media.length > 0 && <MediaSection media={media} lang={lang} />}
    </PublicShell>
  );
}

function HistorySection({ about, lang }: { about: AboutContent; lang: 'en' | 'am' }) {
  return (
    <section className="py-20 lg:py-28">
      <div className="container-wide grid items-center gap-12 lg:grid-cols-2">
        <div className="space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            {L(about.history_title_en, about.history_title_am, lang)}
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
            {lang === 'am' ? 'የእኛ ጉዞ' : 'Our Journey'}
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {L(about.history_en, about.history_am, lang)}
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-xl">
          {about.history_image_url ? (
            <Image src={about.history_image_url} alt="History" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          ) : (
            <Image src="https://images.pexels.com/photos/14391906/pexels-photo-14391906.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Addis Ababa" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          )}
        </div>
      </div>
    </section>
  );
}

function MissionVisionSection({ about, lang }: { about: AboutContent; lang: 'en' | 'am' }) {
  return (
    <section className="border-y border-border bg-card/30 py-20 lg:py-28">
      <div className="container-wide grid gap-6 md:grid-cols-2">
        <Card className="relative overflow-hidden border-border/60">
          <div className="absolute right-0 top-0 h-32 w-32 translate-x-12 -translate-y-12 rounded-full bg-primary/5" />
          <CardContent className="relative p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon name="shield-check" className="h-6 w-6" />
            </div>
            <h2 className="mb-3 font-display text-2xl font-bold text-foreground">
              {L(about.mission_title_en, about.mission_title_am, lang)}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              {L(about.mission_en, about.mission_am, lang)}
            </p>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-border/60">
          <div className="absolute right-0 top-0 h-32 w-32 translate-x-12 -translate-y-12 rounded-full bg-accent/5" />
          <CardContent className="relative p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Icon name="award" className="h-6 w-6" />
            </div>
            <h2 className="mb-3 font-display text-2xl font-bold text-foreground">
              {L(about.vision_title_en, about.vision_title_am, lang)}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              {L(about.vision_en, about.vision_am, lang)}
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function CoreValuesSection({ values, lang }: { values: CoreValue[]; lang: 'en' | 'am' }) {
  if (values.length === 0) return null;
  return (
    <section className="py-20 lg:py-28">
      <div className="container-wide">
        <SectionHeading
          eyebrow={lang === 'am' ? 'እሴቶች' : 'Values'}
          title={lang === 'am' ? 'የእኛ ዋና እሴቶች' : 'Our Core Values'}
          subtitle={lang === 'am' ? 'እነዚህ እሴቶች ሁሉንም የእኛን ስራ ይመራሉ።' : 'The principles that guide everything we do.'}
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Card key={v.id} className="text-center transition-all hover:shadow-lg hover:-translate-y-1 animate-float-up" style={{ animationDelay: `${i * 70}ms` }}>
              <CardContent className="p-6">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary">
                  <Icon name={v.icon} className="h-7 w-7" />
                </div>
                <h3 className="mb-2 font-display text-lg font-semibold text-foreground">
                  {L(v.title_en, v.title_am, lang)}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {L(v.description_en, v.description_am, lang)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhySection({ about, lang }: { about: AboutContent; lang: 'en' | 'am' }) {
  return (
    <section className="border-y border-border bg-card/30 py-20 lg:py-28">
      <div className="container-wide max-w-4xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
          {L(about.why_title_en, about.why_title_am, lang)}
        </span>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
          {lang === 'am' ? 'ለምን ኖርን' : 'Our Purpose'}
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {L(about.why_en, about.why_am, lang)}
        </p>
      </div>
    </section>
  );
}

function ExperienceSection({ about, lang }: { about: AboutContent; lang: 'en' | 'am' }) {
  return (
    <section className="py-20 lg:py-28">
      <div className="container-wide grid items-center gap-12 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-xl order-2 lg:order-1">
          {about.experience_image_url ? (
            <Image src={about.experience_image_url} alt="Experience" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          ) : (
            <Image src="https://images.pexels.com/photos/37112146/pexels-photo-37112146.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Training vehicles" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          )}
        </div>
        <div className="space-y-5 order-1 lg:order-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            {L(about.experience_title_en, about.experience_title_am, lang)}
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
            {lang === 'am' ? 'ለዓመታት የተረጋገጠ ልምድ' : 'Proven Over the Years'}
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {L(about.experience_en, about.experience_am, lang)}
          </p>
        </div>
      </div>
    </section>
  );
}

function MediaSection({ media, lang }: { media: AboutMedia[]; lang: 'en' | 'am' }) {
  return (
    <section className="border-t border-border bg-card/30 py-20 lg:py-28">
      <div className="container-wide">
        <SectionHeading
          eyebrow={lang === 'am' ? 'ማዕከለ-ስዕላት' : 'Gallery'}
          title={lang === 'am' ? 'የእኛ ተሽከርካሪዎችና መገልገያዎች' : 'Our Vehicles & Facilities'}
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((m, i) => (
            <div key={m.id} className="group relative aspect-video overflow-hidden rounded-2xl border border-border animate-float-up" style={{ animationDelay: `${i * 60}ms` }}>
              {m.type === 'video' ? (
                <video src={m.url} controls className="h-full w-full object-cover" />
              ) : (
                <>
                  <Image src={m.url} alt={L(m.caption_en, m.caption_am, lang) || 'About'} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width:640px) 100vw, 33vw" />
                  {m.caption_en && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                      <p className="text-sm font-medium text-white">{L(m.caption_en, m.caption_am, lang)}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
