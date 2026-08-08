'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { HelpCircle, ArrowRight, MessageCircleQuestion } from 'lucide-react';
import { Faq } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { getFaqs } from '@/lib/content';
import { PublicShell } from '@/components/public-shell';
import { PageHero, Spinner } from '@/components/section';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function FaqPage() {
  const { lang } = useLanguage();
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    getFaqs().then((f) => {
      setFaqs(f);
      setLoading(false);
    });
  }, []);

  const categories = useMemo(() => {
    const set = new Map<string, [string, string]>();
    faqs.forEach((f) => set.set(f.category_en, [f.category_en, f.category_am]));
    return Array.from(set.entries()).map(([key, [en, am]]) => ({ key, label: lang === 'am' ? am : en }));
  }, [faqs, lang]);

  const filtered = category === 'all' ? faqs : faqs.filter((f) => f.category_en === category);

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
        title={lang === 'am' ? 'ተደጋጋሚ ጥያቄዎች' : 'Frequently Asked Questions'}
        subtitle={lang === 'am' ? 'ስለ ትምህርቶቻችን የሚጠይቋቸውን ጥያቄዎች መልሶች ያግኙ።' : 'Find answers to the most common questions about our courses and enrollment.'}
      />

      <section className="py-20 lg:py-28">
        <div className="container-wide max-w-3xl">
          {categories.length > 1 && (
            <Tabs value={category} onValueChange={setCategory} className="mb-8">
              <TabsList className="flex-wrap justify-center h-auto gap-1 bg-muted/50 p-1">
                <TabsTrigger value="all" className="rounded-md">
                  {lang === 'am' ? 'ሁሉም' : 'All'}
                </TabsTrigger>
                {categories.map((c) => (
                  <TabsTrigger key={c.key} value={c.key} className="rounded-md">
                    {c.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}

          <Accordion type="single" collapsible className="space-y-3">
            {filtered.map((f, i) => (
              <div key={f.id} className="rounded-xl border border-border bg-card overflow-hidden animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                <AccordionItem value={f.id} className="border-b-0">
                  <AccordionTrigger className="px-5 py-4 text-left hover:no-underline group">
                    <div className="flex items-start gap-3 pr-4">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <HelpCircle className="h-4 w-4" />
                      </div>
                      <span className="font-medium text-foreground">
                        {L(f.question_en, f.question_am, lang)}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-5 pb-4 pt-0 text-muted-foreground">
                    <p className="pl-10 leading-relaxed">{L(f.answer_en, f.answer_am, lang)}</p>
                  </AccordionContent>
                </AccordionItem>
              </div>
            ))}
          </Accordion>

          <div className="mt-12 rounded-2xl border border-border bg-gradient-to-br from-primary/5 to-accent/5 p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageCircleQuestion className="h-6 w-6" />
            </div>
            <h2 className="mb-2 font-display text-xl font-bold text-foreground">
              {lang === 'am' ? 'ሌላ ጥያቄ አለዎት?' : 'Still have questions?'}
            </h2>
            <p className="mb-5 text-muted-foreground">
              {lang === 'am' ? 'ቡድናችን ለማንኛውም ጥያቄ ሊረዳዎት ዝግጁ ነው።' : 'Our team is ready to help with any questions you have.'}
            </p>
            <Button asChild className="group">
              <Link href="/contact">
                {lang === 'am' ? 'ያግኙን' : 'Contact Us'}
                <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
