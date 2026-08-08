'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Calendar, ArrowLeft, User } from 'lucide-react';
import { NewsArticle } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { getNews } from '@/lib/content';
import { PublicShell } from '@/components/public-shell';
import { PageHero, Spinner } from '@/components/section';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const TYPE_COLORS: Record<string, string> = {
  news: 'bg-primary/10 text-primary',
  announcement: 'bg-accent/10 text-accent',
  tip: 'bg-success/10 text-success',
  event: 'bg-warning/10 text-warning',
};

export default function NewsPage() {
  const { lang } = useLanguage();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<NewsArticle | null>(null);

  useEffect(() => {
    getNews().then((n) => {
      setNews(n);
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

  const typeLabel = (type: string) => {
    const m: Record<string, [string, string]> = {
      news: ['News', 'ዜና'],
      announcement: ['Announcement', 'ማስታወቂያ'],
      tip: ['Safety Tip', 'የደህንነት ምክር'],
      event: ['Event', 'ዝግጅት'],
    };
    const v = m[type] ?? ['News', 'ዜና'];
    return lang === 'am' ? v[1] : v[0];
  };

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <PublicShell>
      <PageHero
        title={lang === 'am' ? 'ዜናና ማስታወቂያዎች' : 'News & Announcements'}
        subtitle={lang === 'am' ? 'ዝግጅቶች፣ ማስታወቂያዎችና የደህንነት ምክሮችን ይከታተሉ።' : 'Stay informed about our latest events, announcements, and safety tips.'}
      />

      <section className="py-20 lg:py-28">
        <div className="container-wide grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {news.map((n, i) => (
            <Dialog key={n.id}>
              <Card
                className="group flex cursor-pointer flex-col overflow-hidden border-border/60 transition-all hover:shadow-lg animate-float-up"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <DialogTrigger asChild>
                  <button className="flex h-full flex-col text-left">
                    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                      {n.image_url ? (
                        <Image src={n.image_url} alt={L(n.title_en, n.title_am, lang)} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width:768px) 100vw, 33vw" />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                          <Calendar className="h-10 w-10 text-primary/40" />
                        </div>
                      )}
                      <Badge className={`absolute left-3 top-3 ${TYPE_COLORS[n.type] ?? TYPE_COLORS.news}`}>
                        {typeLabel(n.type)}
                      </Badge>
                    </div>
                    <CardContent className="flex flex-1 flex-col p-5">
                      <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {fmtDate(n.published_at)}
                      </p>
                      <h3 className="mb-2 font-display text-lg font-semibold text-foreground line-clamp-2">
                        {L(n.title_en, n.title_am, lang)}
                      </h3>
                      <p className="line-clamp-3 flex-1 text-sm text-muted-foreground">
                        {L(n.excerpt_en, n.excerpt_am, lang)}
                      </p>
                      <span className="mt-3 text-sm font-medium text-primary group-hover:underline">
                        {lang === 'am' ? 'ተጨማሪ ያንብቡ' : 'Read more'}
                      </span>
                    </CardContent>
                  </button>
                </DialogTrigger>
              </Card>
              <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <Badge className={`w-fit ${TYPE_COLORS[n.type] ?? TYPE_COLORS.news}`}>
                    {typeLabel(n.type)}
                  </Badge>
                  <DialogTitle className="text-2xl font-bold leading-tight">
                    {L(n.title_en, n.title_am, lang)}
                  </DialogTitle>
                </DialogHeader>
                {n.image_url && (
                  <div className="relative aspect-[16/9] overflow-hidden rounded-xl">
                    <Image src={n.image_url} alt={L(n.title_en, n.title_am, lang)} fill className="object-cover" sizes="100vw" />
                  </div>
                )}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    {L(n.author_en, n.author_am, lang)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {fmtDate(n.published_at)}
                  </span>
                </div>
                <div className="prose prose-sm max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed">
                  {L(n.content_en, n.content_am, lang)}
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
