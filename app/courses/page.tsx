'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CheckCircle2, Clock, Banknote, CalendarDays, FileText, ArrowRight } from 'lucide-react';
import { Course } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { getCourses } from '@/lib/content';
import { PublicShell } from '@/components/public-shell';
import { PageHero, Spinner } from '@/components/section';
import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function CoursesPage() {
  const { lang } = useLanguage();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCourses().then((c) => {
      setCourses(c);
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
        title={lang === 'am' ? 'የመኪና አስተማሪ ትምህርቶች' : 'Our Driving Courses'}
        subtitle={lang === 'am' ? 'ለእርስዎ የሚስማማውን ትምህርት ይምረጡ። ሁሉም ትምህርቶች በእንግሊዝኛና በአማርኛ ይሰጣሉ።' : 'Choose the course that fits your goals. All courses are taught in both English and Amharic.'}
      />

      <section className="py-20 lg:py-28">
        <div className="container-wide grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c, i) => {
            const reqs = L(c.requirements_en, c.requirements_am, lang).split(',').map((s) => s.trim()).filter(Boolean);
            return (
              <Card
                key={c.id}
                className="group flex flex-col overflow-hidden border-border/60 transition-all hover:shadow-xl animate-float-up"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  {c.image_url ? (
                    <Image src={c.image_url} alt={L(c.name_en, c.name_am, lang)} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width:768px) 100vw, 33vw" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 text-primary/30">
                      <Icon name="car" className="h-14 w-14" />
                    </div>
                  )}
                  {c.featured && (
                    <Badge className="absolute left-3 top-3 gap-1 shadow-sm">
                      {lang === 'am' ? 'ተመራጭ' : 'Popular'}
                    </Badge>
                  )}
                </div>
                <CardContent className="flex flex-1 flex-col p-6">
                  <h3 className="mb-2 font-display text-xl font-bold text-foreground">
                    {L(c.name_en, c.name_am, lang)}
                  </h3>
                  <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                    {L(c.description_en, c.description_am, lang)}
                  </p>

                  <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4 text-primary" />
                      <span>{L(c.duration_en, c.duration_am, lang)}</span>
                    </div>
                    <div className="flex items-center gap-2 font-semibold text-foreground">
                      <Banknote className="h-4 w-4 text-primary" />
                      <span>{L(c.price_en, c.price_am, lang)}</span>
                    </div>
                  </div>

                  <div className="mb-4 rounded-lg border border-border bg-muted/40 p-3">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                      <CalendarDays className="h-3.5 w-3.5 text-primary" />
                      {lang === 'am' ? 'መርሃ ግብር' : 'Schedule'}
                    </p>
                    <p className="text-sm text-muted-foreground">{L(c.schedule_en, c.schedule_am, lang)}</p>
                  </div>

                  <div className="mt-auto">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                      <FileText className="h-3.5 w-3.5 text-primary" />
                      {lang === 'am' ? 'መስፈሪያዎች' : 'Requirements'}
                    </p>
                    <ul className="space-y-1">
                      {reqs.map((r, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-sm text-muted-foreground">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Button asChild className="group w-full">
                    <Link href={`/enroll?course=${c.id}`}>
                      {lang === 'am' ? 'ይመዝገቡ' : 'Enroll Now'}
                      <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>
    </PublicShell>
  );
}
