'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Star, Quote, Calendar, ArrowUpRight, ChevronDown, Play } from 'lucide-react';
import {
  HomepageContent,
  Statistic,
  WhyChooseUs as WCU,
  TrainingStep,
  Testimonial,
  Course,
  Instructor,
  NewsArticle,
} from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import {
  getHomepageContent,
  getStatistics,
  getWhyChooseUs,
  getTrainingSteps,
  getTestimonials,
  getCourses,
  getInstructors,
  getNews,
} from '@/lib/content';
import { PublicShell } from '@/components/public-shell';
import { SectionHeading, Spinner } from '@/components/section';
import { Reveal } from '@/components/reveal';
import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useCountUp } from '@/hooks/use-count-up';

export default function HomePage() {
  const { lang } = useLanguage();
  const [home, setHome] = useState<HomepageContent | null>(null);
  const [stats, setStats] = useState<Statistic[]>([]);
  const [why, setWhy] = useState<WCU[]>([]);
  const [steps, setSteps] = useState<TrainingStep[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getHomepageContent(),
      getStatistics(),
      getWhyChooseUs(),
      getTrainingSteps(),
      getTestimonials(),
      getCourses(),
      getInstructors(),
      getNews(),
    ]).then(([h, s, w, st, t, c, i, n]) => {
      setHome(h);
      setStats(s);
      setWhy(w);
      setSteps(st);
      setTestimonials(t);
      setCourses(c);
      setInstructors(i);
      setNews(n);
      setLoading(false);
    });
  }, []);

  if (loading || !home) {
    return (
      <PublicShell>
        <Spinner className="min-h-[60vh]" />
      </PublicShell>
    );
  }

  const featuredCourses = courses.filter((c) => c.featured).slice(0, 3);
  const coursesToShow = featuredCourses.length ? featuredCourses : courses.slice(0, 3);
  const latestNews = news.slice(0, 3);

  return (
    <PublicShell>
      <Hero home={home} lang={lang} />
      {home.show_statistics && stats.length > 0 && <StatsStrip stats={stats} lang={lang} />}
      <WelcomeSection home={home} lang={lang} />
      {home.show_why_choose_us && why.length > 0 && <WhyChooseUs items={why} lang={lang} />}
      <FeaturedCourses courses={coursesToShow} lang={lang} />
      {home.show_training_process && steps.length > 0 && <TrainingProcess home={home} steps={steps} lang={lang} />}
      {home.show_instructors && instructors.length > 0 && <InstructorsPreview instructors={instructors.slice(0, 4)} lang={lang} />}
      {home.show_testimonials && testimonials.length > 0 && <Testimonials items={testimonials} lang={lang} />}
      {home.show_news && latestNews.length > 0 && <LatestNews news={latestNews} lang={lang} />}
      <CTASection home={home} lang={lang} />
    </PublicShell>
  );
}

/* ── Hero with parallax, animated gradient, floating badge, scroll cue ── */
function Hero({ home, lang }: { home: HomepageContent; lang: 'en' | 'am' }) {
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrollY(window.scrollY));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const heroImage = home.hero_image_url ?? 'https://images.pexels.com/photos/227730/pexels-photo-227730.jpeg?auto=compress&cs=tinysrgb&h=900&w=1400';

  return (
    <section ref={heroRef} className="relative flex min-h-[100svh] items-center overflow-hidden">
      {/* Parallax background image */}
      <div
        className="absolute inset-0"
        style={{ transform: `translateY(${scrollY * 0.35}px) scale(1.1)` }}
      >
        <Image
          src={heroImage}
          alt={L(home.hero_title_en, home.hero_title_am, lang)}
          fill
          className="object-cover animate-ken-burns"
          priority
          sizes="100vw"
        />
      </div>
      {/* Gradient overlays for text readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-accent/60" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
      <div className="absolute inset-0 bg-grid opacity-[0.08]" />

      {/* Floating decorative orbs */}
      <div
        className="absolute right-[8%] top-[18%] h-40 w-40 rounded-full bg-white/10 blur-3xl"
        style={{ transform: `translateY(${scrollY * 0.2}px)` }}
      />
      <div
        className="absolute left-[5%] bottom-[20%] h-56 w-56 rounded-full bg-accent/20 blur-3xl"
        style={{ transform: `translateY(${scrollY * -0.15}px)` }}
      />

      <div className="container-wide relative z-10 py-20">
        <div className="max-w-3xl space-y-6">
          {/* Animated badge */}
          <div
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur-md animate-slide-up"
            style={{ animationDelay: '100ms' }}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            <span className="text-sm font-medium text-white">
              {lang === 'am' ? 'በኢትዮጵያ የተመዘገበ ድራይቭንግ ትምህርት ቤት' : 'Certified Driving School in Ethiopia'}
            </span>
          </div>

          {/* Title with staggered word animation handled via inline delay */}
          <h1
            className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white text-balance sm:text-5xl lg:text-6xl xl:text-7xl animate-slide-up"
            style={{ animationDelay: '200ms' }}
          >
            {L(home.hero_title_en, home.hero_title_am, lang)}
          </h1>

          <p
            className="max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl animate-slide-up"
            style={{ animationDelay: '350ms' }}
          >
            {L(home.hero_subtitle_en, home.hero_subtitle_am, lang)}
          </p>

          <div
            className="flex flex-wrap gap-3 pt-2 animate-slide-up"
            style={{ animationDelay: '500ms' }}
          >
            <Button asChild size="lg" className="group bg-white text-primary hover:bg-white/90 shadow-xl">
              <Link href={home.hero_button1_url}>
                {L(home.hero_button1_text_en, home.hero_button1_text_am, lang)}
                <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/5 text-white backdrop-blur-md hover:bg-white/15 hover:text-white">
              <Link href={home.hero_button2_url}>
                {L(home.hero_button2_text_en, home.hero_button2_text_am, lang)}
              </Link>
            </Button>
          </div>

          {/* Floating stat cards */}
          <div
            className="flex flex-wrap gap-4 pt-8 animate-slide-up"
            style={{ animationDelay: '650ms' }}
          >
            {[
              { value: '15,000+', label: lang === 'am' ? 'ምሩቆች' : 'Graduates', icon: 'graduation-cap' },
              { value: '98%', label: lang === 'am' ? 'የስኬት መጠን' : 'Pass Rate', icon: 'check-circle' },
              { value: '15+', label: lang === 'am' ? 'ዓመታት' : 'Years', icon: 'award' },
            ].map((s, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md transition-transform hover:scale-105"
                style={{ animationDelay: `${700 + idx * 100}ms` }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white">
                  <Icon name={s.icon} className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-lg font-bold leading-none text-white">{s.value}</p>
                  <p className="mt-0.5 text-xs text-white/70">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/60 animate-bounce-soft">
        <span className="text-xs uppercase tracking-widest">{lang === 'am' ? 'ወደታች' : 'Scroll'}</span>
        <ChevronDown className="h-5 w-5" />
      </div>
    </section>
  );
}

/* ── Stats strip with animated count-up ── */
function StatsStrip({ stats, lang }: { stats: Statistic[]; lang: 'en' | 'am' }) {
  return (
    <section className="relative z-20 -mt-px border-y border-border bg-card/60 backdrop-blur-sm">
      <div className="container-wide grid grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.id} delay={i * 100} className="px-6 py-8 text-center border-r border-border last:border-r-0 lg:border-r">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform hover:scale-110 hover:rotate-3">
              <Icon name={s.icon} className="h-6 w-6" />
            </div>
            <StatCounter value={L(s.value_en, s.value_am, lang)} />
            <p className="mt-1 text-sm text-muted-foreground">{L(s.label_en, s.label_am, lang)}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function StatCounter({ value }: { value: string }) {
  const { ref, display } = useCountUp(value);
  return (
    <p ref={ref as React.Ref<HTMLParagraphElement>} className="font-display text-3xl font-bold tracking-tight text-foreground tabular-nums">
      {display}
    </p>
  );
}

/* ── Welcome with parallax image + reveal text ── */
function WelcomeSection({ home, lang }: { home: HomepageContent; lang: 'en' | 'am' }) {
  const [scrollY, setScrollY] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            setScrollY(window.scrollY - el.offsetTop + window.innerHeight);
          }
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const welcomeImage = home.welcome_image_url ?? 'https://images.pexels.com/photos/6817037/pexels-photo-6817037.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200';

  return (
    <section ref={sectionRef} className="relative overflow-hidden py-20 lg:py-28">
      <div className="container-wide grid items-center gap-12 lg:grid-cols-2">
        <Reveal direction="left" className="space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            {lang === 'am' ? 'እንኳን ደህን መጡ' : 'Welcome'}
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
            {L(home.welcome_title_en, home.welcome_title_am, lang)}
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {L(home.welcome_body_en, home.welcome_body_am, lang)}
          </p>
          <Button asChild variant="outline" className="group">
            <Link href="/about">
              {lang === 'am' ? 'ታሪካችንን ይመልከቱ' : 'Read Our Story'}
              <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </Reveal>

        <Reveal direction="right" className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-2xl">
            <Image
              src={welcomeImage}
              alt="Welcome"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              style={{ transform: `translateY(${scrollY * 0.05}px) scale(1.08)` }}
            />
          </div>
          {/* Floating accent card */}
          <div className="absolute -bottom-5 -right-5 hidden rounded-2xl border border-border bg-background p-4 shadow-xl animate-float-up sm:block" style={{ animationDelay: '400ms' }}>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Icon name="users" className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-lg font-bold text-foreground">30+</p>
                <p className="text-xs text-muted-foreground">{lang === 'am' ? 'አስተማሪዎች' : 'Instructors'}</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ── Why Choose Us with staggered reveal cards + hover tilt ── */
function WhyChooseUs({ items, lang }: { items: WCU[]; lang: 'en' | 'am' }) {
  return (
    <section className="border-y border-border bg-card/30 py-20 lg:py-28">
      <div className="container-wide">
        <Reveal>
          <SectionHeading
            eyebrow={lang === 'am' ? 'ጥቅሞች' : 'Why Us'}
            title={lang === 'am' ? 'ለምን አዲስ ድራይቭንግ አካዳሚ?' : 'Why Choose Addis Driving Academy?'}
            subtitle={lang === 'am' ? 'የተለያዩ ምክንያቶች ለመማርዎ ምክንያት ይሆናሉ።' : 'Everything you need to become a confident, safe driver — all in one place.'}
          />
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.id} delay={i * 80} direction="up">
              <Card className="group relative h-full overflow-hidden border-border/60 transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                {/* Hover gradient sheen */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-accent/0 opacity-0 transition-opacity duration-300 group-hover:from-primary/5 group-hover:to-accent/5 group-hover:opacity-100" />
                <CardContent className="relative p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:from-primary group-hover:to-accent group-hover:text-white">
                    <Icon name={item.icon} className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 font-display text-lg font-semibold text-foreground">
                    {L(item.title_en, item.title_am, lang)}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {L(item.description_en, item.description_am, lang)}
                  </p>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Featured Courses with staggered reveal + image zoom ── */
function FeaturedCourses({ courses, lang }: { courses: Course[]; lang: 'en' | 'am' }) {
  return (
    <section className="py-20 lg:py-28">
      <div className="container-wide">
        <Reveal className="flex flex-col items-center justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            center={false}
            eyebrow={lang === 'am' ? 'ትምህርቶች' : 'Courses'}
            title={lang === 'am' ? 'የተመረጡ ትምህርቶች' : 'Featured Courses'}
            subtitle={lang === 'am' ? 'ለእርስዎ የሚስማማውን ትምህርት ይምረጡ።' : 'Choose the course that fits your goals and schedule.'}
          />
          <Button asChild variant="outline" className="group shrink-0">
            <Link href="/courses">
              {lang === 'am' ? 'ሁሉንም ይመልከቱ' : 'View All'}
              <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {courses.map((c, i) => (
            <Reveal key={c.id} delay={i * 120} direction="up">
              <Card className="group flex h-full flex-col overflow-hidden border-border/60 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  {c.image_url ? (
                    <Image src={c.image_url} alt={L(c.name_en, c.name_am, lang)} fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="(max-width:768px) 100vw, 33vw" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 text-primary/40">
                      <Icon name="car" className="h-12 w-12" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  {c.featured && (
                    <Badge className="absolute left-3 top-3 gap-1 shadow-sm">
                      <Star className="h-3 w-3" /> {lang === 'am' ? 'ተመራጭ' : 'Popular'}
                    </Badge>
                  )}
                </div>
                <CardContent className="flex flex-1 flex-col p-5">
                  <h3 className="mb-1.5 font-display text-lg font-semibold text-foreground">
                    {L(c.name_en, c.name_am, lang)}
                  </h3>
                  <p className="mb-4 line-clamp-2 flex-1 text-sm text-muted-foreground">
                    {L(c.description_en, c.description_am, lang)}
                  </p>
                  <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Icon name="clock" className="h-4 w-4" />
                      {L(c.duration_en, c.duration_am, lang)}
                    </div>
                    <span className="font-display text-base font-bold text-primary">
                      {L(c.price_en, c.price_am, lang)}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="p-5 pt-0">
                  <Button asChild variant="ghost" className="group w-full justify-between">
                    <Link href="/courses">
                      {lang === 'am' ? 'ዝርዝር ይመልከቱ' : 'View Details'}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Training Process with connected timeline + staggered icons ── */
function TrainingProcess({ home, steps, lang }: { home: HomepageContent; steps: TrainingStep[]; lang: 'en' | 'am' }) {
  return (
    <section className="border-y border-border bg-card/30 py-20 lg:py-28">
      <div className="container-wide">
        <Reveal>
          <SectionHeading
            eyebrow={lang === 'am' ? 'ሂደት' : 'Process'}
            title={L(home.process_title_en, home.process_title_am, lang)}
            subtitle={L(home.process_subtitle_en, home.process_subtitle_am, lang)}
          />
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3 lg:grid-cols-5">
          {steps.map((step, i) => (
            <Reveal key={step.id} delay={i * 120} direction="up" className="relative">
              {i < steps.length - 1 && (
                <div className="absolute left-[calc(50%+2.5rem)] top-8 hidden h-0.5 w-[calc(100%-5rem)] bg-gradient-to-r from-primary/40 to-transparent lg:block" />
              )}
              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg transition-transform duration-300 hover:scale-110 hover:shadow-2xl">
                <Icon name={step.icon} className="h-7 w-7" />
                <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-background text-xs font-bold text-primary border border-border">
                  {step.step_number}
                </span>
              </div>
              <h3 className="mt-4 text-center font-display text-base font-semibold text-foreground">
                {L(step.title_en, step.title_am, lang)}
              </h3>
              <p className="mt-1.5 text-center text-sm leading-relaxed text-muted-foreground">
                {L(step.description_en, step.description_am, lang)}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Instructors with reveal + hover photo zoom ── */
function InstructorsPreview({ instructors, lang }: { instructors: Instructor[]; lang: 'en' | 'am' }) {
  return (
    <section className="py-20 lg:py-28">
      <div className="container-wide">
        <Reveal className="flex flex-col items-center justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            center={false}
            eyebrow={lang === 'am' ? 'አስተማሪዎች' : 'Team'}
            title={lang === 'am' ? 'የባለሙያ አስተማሪዎቻችን' : 'Meet Our Expert Instructors'}
            subtitle={lang === 'am' ? 'በሙያ የተመዘገቡ አስተማሪዎች ይተማሙ።' : 'Learn from certified, experienced professionals.'}
          />
          <Button asChild variant="outline" className="group shrink-0">
            <Link href="/instructors">
              {lang === 'am' ? 'ሁሉንም ይመልከቱ' : 'View All'}
              <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {instructors.map((ins, i) => (
            <Reveal key={ins.id} delay={i * 100} direction="up">
              <Card className="group overflow-hidden border-border/60 text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                <div className="relative aspect-square overflow-hidden bg-muted">
                  {ins.photo_url ? (
                    <Image src={ins.photo_url} alt={L(ins.name_en, ins.name_am, lang)} fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="(max-width:640px) 50vw, 25vw" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/15 to-accent/15 transition-all duration-300 group-hover:from-primary/25 group-hover:to-accent/25">
                      <Avatar className="h-24 w-24 transition-transform duration-300 group-hover:scale-110">
                        <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">
                          {L(ins.name_en, ins.name_am, lang).split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {L(ins.name_en, ins.name_am, lang)}
                  </h3>
                  <p className="text-sm text-primary">{L(ins.position_en, ins.position_am, lang)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{L(ins.experience_en, ins.experience_am, lang)}</p>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Testimonials with reveal cards + hover lift ── */
function Testimonials({ items, lang }: { items: Testimonial[]; lang: 'en' | 'am' }) {
  return (
    <section className="border-y border-border bg-card/30 py-20 lg:py-28">
      <div className="container-wide">
        <Reveal>
          <SectionHeading
            eyebrow={lang === 'am' ? 'ምስክርነቶች' : 'Testimonials'}
            title={lang === 'am' ? 'ተማሪዎቻችን ምን ይላሉ?' : 'What Our Students Say'}
            subtitle={lang === 'am' ? 'የተማሮቻችን ተሞክሮ ይስማሙ።' : 'Real stories from graduates now driving safely.'}
          />
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map((t, i) => (
            <Reveal key={t.id} delay={i * 120} direction="up">
              <Card className="group relative h-full border-border/60 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                <CardContent className="p-6">
                  <Quote className="mb-4 h-8 w-8 text-primary/20 transition-colors group-hover:text-primary/40" />
                  <p className="mb-5 text-sm leading-relaxed text-foreground/90">
                    &ldquo;{L(t.quote_en, t.quote_am, lang)}&rdquo;
                  </p>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-11 w-11 border border-border transition-transform group-hover:scale-110">
                      {t.photo_url && <AvatarImage src={t.photo_url} alt={L(t.student_name_en, t.student_name_am, lang)} />}
                      <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                        {L(t.student_name_en, t.student_name_am, lang).split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {L(t.student_name_en, t.student_name_am, lang)}
                      </p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star key={idx} className={cn('h-3 w-3 transition-transform', idx < t.rating ? 'fill-warning text-warning' : 'text-border', idx < t.rating && 'group-hover:scale-110')} />
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Latest News with staggered reveal ── */
function LatestNews({ news, lang }: { news: NewsArticle[]; lang: 'en' | 'am' }) {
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
  return (
    <section className="py-20 lg:py-28">
      <div className="container-wide">
        <Reveal className="flex flex-col items-center justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            center={false}
            eyebrow={lang === 'am' ? 'ዜና' : 'News'}
            title={lang === 'am' ? 'የመጨረሻ ዜናዎች' : 'Latest News & Updates'}
            subtitle={lang === 'am' ? 'ስለ እኛ ዝግጅቶችና ምክሮች ይዘት ያግኙ።' : 'Stay up to date with our latest news and events.'}
          />
          <Button asChild variant="outline" className="group shrink-0">
            <Link href="/news">
              {lang === 'am' ? 'ሁሉንም ይመልከቱ' : 'View All'}
              <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {news.map((n, i) => (
            <Reveal key={n.id} delay={i * 120} direction="up">
              <Card className="group flex h-full flex-col overflow-hidden border-border/60 transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  {n.image_url ? (
                    <Image src={n.image_url} alt={L(n.title_en, n.title_am, lang)} fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="(max-width:768px) 100vw, 33vw" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 text-primary/40">
                      <Calendar className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <CardContent className="flex flex-1 flex-col p-5">
                  <Badge variant="secondary" className="mb-3 w-fit text-xs">
                    {typeLabel(n.type)}
                  </Badge>
                  <h3 className="mb-2 font-display text-base font-semibold text-foreground line-clamp-2">
                    {L(n.title_en, n.title_am, lang)}
                  </h3>
                  <p className="mb-4 line-clamp-2 flex-1 text-sm text-muted-foreground">
                    {L(n.excerpt_en, n.excerpt_am, lang)}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {new Date(n.published_at).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </span>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── CTA with animated gradient + reveal ── */
function CTASection({ home, lang }: { home: HomepageContent; lang: 'en' | 'am' }) {
  return (
    <section className="py-20 lg:py-28">
      <div className="container-wide">
        <Reveal direction="scale">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-accent px-6 py-16 text-center shadow-2xl animated-gradient sm:px-12 lg:py-20">
            <div className="absolute inset-0 bg-grid opacity-10" />
            {/* Floating decorative circles */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="relative mx-auto max-w-2xl space-y-5">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl lg:text-5xl">
                {L(home.cta_title_en, home.cta_title_am, lang)}
              </h2>
              <p className="text-lg leading-relaxed text-white/90">
                {L(home.cta_subtitle_en, home.cta_subtitle_am, lang)}
              </p>
              <Button asChild size="lg" className="group mt-2 bg-white text-primary hover:bg-white/90 shadow-xl">
                <Link href={home.cta_button_url}>
                  {L(home.cta_button_text_en, home.cta_button_text_am, lang)}
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
