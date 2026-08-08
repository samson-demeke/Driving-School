'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Instructor } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { getInstructors } from '@/lib/content';
import { PublicShell } from '@/components/public-shell';
import { PageHero, Spinner } from '@/components/section';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function InstructorsPage() {
  const { lang } = useLanguage();
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInstructors().then((i) => {
      setInstructors(i);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <PublicShell>
        <Spinner className="min-h-[60vh]" />
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <PageHero
        title={lang === 'am' ? 'የእኛ አስተማሪዎች' : 'Our Expert Instructors'}
        subtitle={lang === 'am' ? 'በሙያ የተመዘገቡና የብዙ ዓመት ልምድ ያላቸው አስተማሪዎች ይተማሙ።' : 'Learn from certified professionals with years of teaching experience.'}
      />

      <section className="py-20 lg:py-28">
        <div className="container-wide grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {instructors.map((ins, i) => (
            <Card
              key={ins.id}
              className="group overflow-hidden border-border/60 transition-all hover:shadow-lg animate-float-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                {ins.photo_url ? (
                  <Image src={ins.photo_url} alt={L(ins.name_en, ins.name_am, lang)} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width:640px) 100vw, 33vw" />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/15 to-accent/15">
                    <Avatar className="h-28 w-28">
                      <AvatarFallback className="bg-primary/10 text-3xl font-bold text-primary">
                        {L(ins.name_en, ins.name_am, lang).split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <p className="font-display text-lg font-bold text-white">{L(ins.name_en, ins.name_am, lang)}</p>
                  <p className="text-sm text-white/80">{L(ins.position_en, ins.position_am, lang)}</p>
                </div>
              </div>
              <CardContent className="p-5">
                <div className="mb-3 flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-2 text-sm">
                  <span className="font-semibold text-primary">{L(ins.experience_en, ins.experience_am, lang)}</span>
                  <span className="text-muted-foreground">{lang === 'am' ? 'ልምድ' : 'experience'}</span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {L(ins.bio_en, ins.bio_am, lang)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
