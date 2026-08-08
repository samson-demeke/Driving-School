'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2, Loader2, Send, Calendar, Clock, Users as UsersIcon,
  GraduationCap, ChevronRight, Check,
} from 'lucide-react';
import { Course, CourseBatch } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { getCourses, getCourseBatches, submitEnrollment } from '@/lib/content';
import { PublicShell } from '@/components/public-shell';
import { PageHero, Spinner } from '@/components/section';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const batchStatusLabel = {
  open: { en: 'Open', am: 'ክፍት', style: 'bg-success/10 text-success border-success/20' },
  full: { en: 'Full', am: 'ሙሉ', style: 'bg-warning/10 text-warning border-warning/20' },
  closed: { en: 'Closed', am: 'ተዘግቷል', style: 'bg-muted text-muted-foreground border-border' },
  completed: { en: 'Completed', am: 'ተጠናቋል', style: 'bg-primary/10 text-primary border-primary/20' },
} as const;

function formatDate(d: string | null, lang: 'en' | 'am') {
  if (!d) return '';
  return new Date(d).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function EnrollContent() {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const preselectedCourse = searchParams.get('course');

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [batches, setBatches] = useState<CourseBatch[]>([]);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    getCourses().then((c) => {
      setCourses(c);
      setLoading(false);
      if (preselectedCourse && c.some((course) => course.id === preselectedCourse)) {
        setCourseId(preselectedCourse);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!courseId) { setBatches([]); setBatchId(null); return; }
    setBatchesLoading(true);
    setBatchId(null);
    getCourseBatches(courseId).then((b) => {
      setBatches(b);
      setBatchesLoading(false);
    });
  }, [courseId]);

  const selectedCourse = courses.find((c) => c.id === courseId) ?? null;
  const selectedBatch = batches.find((b) => b.id === batchId) ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !batchId) {
      toast.error(lang === 'am' ? 'እባክዎ የትምህርት አይነት እና ባች ይምረጡ።' : 'Please select a class type and batch.');
      return;
    }
    if (!form.name || !form.email || !form.phone) {
      toast.error(lang === 'am' ? 'እባክዎ አስፈላጊ መስኮች ይሙሉ።' : 'Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    const { error } = await submitEnrollment({
      course_id: courseId,
      batch_id: batchId,
      student_name: form.name,
      email: form.email,
      phone: form.phone,
      notes: form.notes,
    });
    setSubmitting(false);
    if (error) {
      toast.error(lang === 'am' ? 'ምዝገባ ሊላክ አልቻለም። እባክዎ ቆይተው ይሞክሩ።' : 'Could not submit your enrollment. Please try again.');
      return;
    }
    setSent(true);
    toast.success(lang === 'am' ? 'ምዝገባዎ ተልኳል!' : 'Your enrollment has been submitted!');
  };

  const resetForm = () => {
    setSent(false);
    setCourseId(null);
    setBatchId(null);
    setForm({ name: '', email: '', phone: '', notes: '' });
  };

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
        title={lang === 'am' ? 'ይመዝገቡ' : 'Enroll in a Course'}
        subtitle={
          lang === 'am'
            ? 'የትምህርት አይነት እና ባች ይምረጡ፣ መረጃዎ ይላኩ፣ ትምህርትዎን ይጀምሩ።'
            : 'Choose your class type and a specific batch, submit your details, and start your training.'
        }
      />

      <section className="py-16 lg:py-24">
        <div className="container-wide max-w-3xl">
          {sent ? (
            <Card className="border-success/30 bg-success/5">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="mb-2 font-display text-xl font-semibold text-foreground">
                  {lang === 'am' ? 'እናመሰግናለን!' : 'You’re enrolled!'}
                </h3>
                <p className="mb-1 max-w-md text-muted-foreground">
                  {lang === 'am'
                    ? 'ምዝገባዎ ደርሶናል። የትምህርት ቤቱ ሰራተኞች በቅርቡ በኢሜይል ወይም በስልክ ያገኙዎታል።'
                    : 'We’ve received your registration. Our team will reach out by email or phone shortly to confirm your spot.'}
                </p>
                {selectedCourse && selectedBatch && (
                  <p className="mb-6 text-sm text-muted-foreground">
                    {L(selectedCourse.name_en, selectedCourse.name_am, lang)} — {L(selectedBatch.name_en, selectedBatch.name_am, lang)}
                  </p>
                )}
                <Button variant="outline" onClick={resetForm}>
                  {lang === 'am' ? 'ሌላ ምዝገባ ጀምር' : 'Start another enrollment'}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Step 1: Class Type */}
              <StepCard step={1} title={lang === 'am' ? 'የትምህርት አይነት ይምረጡ' : 'Choose a Class Type'} done={!!courseId}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {courses.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setCourseId(c.id)}
                      className={cn(
                        'flex items-start gap-3 rounded-xl border p-4 text-left transition-all',
                        courseId === c.id
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-border hover:border-primary/40 hover:bg-muted/40'
                      )}
                    >
                      <div className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', courseId === c.id ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary')}>
                        <GraduationCap className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">{L(c.name_en, c.name_am, lang)}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{L(c.duration_en, c.duration_am, lang)} • {L(c.price_en, c.price_am, lang)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </StepCard>

              {/* Step 2: Batch */}
              {courseId && (
                <StepCard step={2} title={lang === 'am' ? 'ባች ይምረጡ' : 'Choose a Batch'} done={!!batchId}>
                  {batchesLoading ? (
                    <Spinner className="py-8" />
                  ) : batches.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                      {lang === 'am' ? 'ለዚህ ትምህርት ምንም ክፍት ባች የለም። እባክዎ በኋላ ይመልከቱ ወይም ያግኙን።' : 'No batches are currently listed for this class. Please check back soon or contact us.'}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {batches.map((b) => {
                        const isOpen = b.status === 'open';
                        const st = batchStatusLabel[b.status];
                        return (
                          <button
                            type="button"
                            key={b.id}
                            disabled={!isOpen}
                            onClick={() => setBatchId(b.id)}
                            className={cn(
                              'flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all',
                              !isOpen && 'cursor-not-allowed opacity-60',
                              batchId === b.id
                                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                : isOpen && 'border-border hover:border-primary/40 hover:bg-muted/40'
                            )}
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-medium text-foreground">{L(b.name_en, b.name_am, lang)}</p>
                                <Badge variant="outline" className={st.style}>{lang === 'am' ? st.am : st.en}</Badge>
                              </div>
                              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatDate(b.start_date, lang)}{b.end_date ? ` – ${formatDate(b.end_date, lang)}` : ''}</span>
                                {L(b.schedule_en, b.schedule_am, lang) && (
                                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {L(b.schedule_en, b.schedule_am, lang)}</span>
                                )}
                                {b.capacity != null && (
                                  <span className="flex items-center gap-1"><UsersIcon className="h-3.5 w-3.5" /> {lang === 'am' ? `${b.capacity} ቦታ` : `${b.capacity} seats`}</span>
                                )}
                              </div>
                            </div>
                            {batchId === b.id ? (
                              <Check className="h-5 w-5 shrink-0 text-primary" />
                            ) : (
                              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </StepCard>
              )}

              {/* Step 3: Student Info */}
              {batchId && (
                <StepCard step={3} title={lang === 'am' ? 'የእርስዎ መረጃ' : 'Your Details'}>
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="ename">{lang === 'am' ? 'ሙሉ ስም *' : 'Full Name *'}</Label>
                        <Input id="ename" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="eemail">{lang === 'am' ? 'ኢሜይል *' : 'Email *'}</Label>
                        <Input id="eemail" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ephone">{lang === 'am' ? 'ስልክ *' : 'Phone *'}</Label>
                      <Input id="ephone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="enotes">{lang === 'am' ? 'ተጨማሪ ማስታወሻ (አማራጭ)' : 'Additional Notes (optional)'}</Label>
                      <Textarea id="enotes" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </div>
                    <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                      {submitting ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {lang === 'am' ? 'በመላክ ላይ...' : 'Submitting...'}</>
                      ) : (
                        <><Send className="mr-2 h-4 w-4" /> {lang === 'am' ? 'ምዝገባ ላክ' : 'Submit Enrollment'}</>
                      )}
                    </Button>
                  </div>
                </StepCard>
              )}
            </form>
          )}
        </div>
      </section>
    </PublicShell>
  );
}

function StepCard({ step, title, done, children }: { step: number; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <div className="animate-float-up">
      <div className="mb-4 flex items-center gap-3">
        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold', done ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground')}>
          {done ? <Check className="h-4 w-4" /> : step}
        </div>
        <h2 className="font-display text-lg font-semibold text-foreground">{title}</h2>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5 lg:p-6">{children}</div>
    </div>
  );
}

export default function EnrollPage() {
  return (
    <Suspense fallback={<PublicShell><Spinner className="min-h-[60vh]" /></PublicShell>}>
      <EnrollContent />
    </Suspense>
  );
}
