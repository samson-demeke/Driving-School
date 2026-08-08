'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { Branch, SiteSettings } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { getBranches, getSiteSettings } from '@/lib/content';
import { supabase } from '@/lib/supabase/client';
import { PublicShell } from '@/components/public-shell';
import { PageHero, Spinner } from '@/components/section';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function ContactPage() {
  const { lang } = useLanguage();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });

  useEffect(() => {
    Promise.all([getBranches(), getSiteSettings()]).then(([b, s]) => {
      setBranches(b);
      setSettings(s);
      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error(lang === 'am' ? 'እባክዎ አስፈላጊ መስኮች ይሙሉ።' : 'Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from('contact_submissions').insert({
      name: form.name,
      email: form.email,
      phone: form.phone || null,
      subject: form.subject || null,
      message: form.message,
    });
    setSubmitting(false);
    if (error) {
      toast.error(lang === 'am' ? 'ልብዎን ሊላክ አልቻለም። እባክዎ ቆይተው ይሞክሩ።' : 'Could not send your message. Please try again.');
      return;
    }
    setSent(true);
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    toast.success(lang === 'am' ? 'መልዕክቶ ተልኳል! በቅርቡ እናገናኛለን።' : 'Message sent! We will get back to you soon.');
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
        title={lang === 'am' ? 'ያግኙን' : 'Get in Touch'}
        subtitle={lang === 'am' ? 'ጥያቄዎ አለ? መመዝገብ ይፈልጋሉ? የቅርብ ቅርንጫፋችንን ያግኙ ወይም ቅጽ ይሙሉ።' : 'Have a question or ready to enroll? Find a branch near you or send us a message.'}
      />

      <section className="py-20 lg:py-28">
        <div className="container-wide grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <div>
              <h2 className="mb-6 font-display text-2xl font-bold text-foreground">
                {lang === 'am' ? 'የእውቂያ መረጃ' : 'Contact Information'}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <ContactCard icon={Phone} title={lang === 'am' ? 'ስልክ' : 'Phone'}>
                  {settings && (
                    <div className="space-y-1">
                      <a href={`tel:${settings.primary_phone}`} className="block hover:text-primary">{settings.primary_phone}</a>
                      {settings.secondary_phone && (
                        <a href={`tel:${settings.secondary_phone}`} className="block hover:text-primary">{settings.secondary_phone}</a>
                      )}
                    </div>
                  )}
                </ContactCard>
                <ContactCard icon={Mail} title={lang === 'am' ? 'ኢሜይል' : 'Email'}>
                  {settings && (
                    <div className="space-y-1">
                      <a href={`mailto:${settings.primary_email}`} className="block hover:text-primary">{settings.primary_email}</a>
                      {settings.secondary_email && (
                        <a href={`mailto:${settings.secondary_email}`} className="block hover:text-primary">{settings.secondary_email}</a>
                      )}
                    </div>
                  )}
                </ContactCard>
                <ContactCard icon={MapPin} title={lang === 'am' ? 'አድራሻ' : 'Address'}>
                  {settings && <span>{L(settings.address_en, settings.address_am, lang)}</span>}
                </ContactCard>
                <ContactCard icon={Clock} title={lang === 'am' ? 'የአገልግሎት ሰዓት' : 'Office Hours'}>
                  {settings && <span>{L(settings.office_hours_en, settings.office_hours_am, lang)}</span>}
                </ContactCard>
              </div>
            </div>

            {settings && (
              <div className="overflow-hidden rounded-2xl border border-border">
                <iframe
                  src={settings.maps_embed_url}
                  className="h-64 w-full"
                  loading="lazy"
                  title="Map"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-6 font-display text-2xl font-bold text-foreground">
              {lang === 'am' ? 'መልዕክት ላክ' : 'Send a Message'}
            </h2>
            {sent ? (
              <Card className="border-success/30 bg-success/5">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="mb-2 font-display text-lg font-semibold text-foreground">
                    {lang === 'am' ? 'እናመሰግናለን!' : 'Thank you!'}
                  </h3>
                  <p className="mb-5 text-muted-foreground">
                    {lang === 'am' ? 'መልዕክቶ ተልኳል። በቅርቡ እናገናኛለን።' : 'Your message has been sent. We will get back to you shortly.'}
                  </p>
                  <Button variant="outline" onClick={() => setSent(false)}>
                    {lang === 'am' ? 'ሌላ መልዕክት ላክ' : 'Send another'}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">{lang === 'am' ? 'ሙሉ ስም *' : 'Full Name *'}</Label>
                    <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">{lang === 'am' ? 'ኢሜይል *' : 'Email *'}</Label>
                    <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">{lang === 'am' ? 'ስልክ' : 'Phone'}</Label>
                    <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="subject">{lang === 'am' ? 'ርዕስ' : 'Subject'}</Label>
                    <Input id="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message">{lang === 'am' ? 'መልዕክት *' : 'Message *'}</Label>
                  <Textarea id="message" required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {lang === 'am' ? 'በመላክ ላይ...' : 'Sending...'}</>
                  ) : (
                    <><Send className="mr-2 h-4 w-4" /> {lang === 'am' ? 'መልዕክት ላክ' : 'Send Message'}</>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {branches.length > 0 && (
        <section className="border-t border-border bg-card/30 py-20 lg:py-28">
          <div className="container-wide">
            <h2 className="mb-2 text-center font-display text-3xl font-bold text-foreground sm:text-4xl">
              {lang === 'am' ? 'የእኛ ቅርንጫፎች' : 'Our Branches'}
            </h2>
            <p className="mb-12 text-center text-muted-foreground">
              {lang === 'am' ? 'ቅርብ ወዳለዎት ቅርንጫፍ ይገናኙ።' : 'Find a location near you across Ethiopia.'}
            </p>
            <div className="grid gap-6 lg:grid-cols-2">
              {branches.map((b, i) => (
                <Card key={b.id} className="overflow-hidden border-border/60 animate-float-up" style={{ animationDelay: `${i * 80}ms` }}>
                  {b.image_url && (
                    <div className="relative aspect-[16/7] overflow-hidden">
                      <Image src={b.image_url} alt={L(b.name_en, b.name_am, lang)} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
                    </div>
                  )}
                  <CardContent className="p-6">
                    <h3 className="mb-1 font-display text-xl font-bold text-foreground">
                      {L(b.name_en, b.name_am, lang)}
                    </h3>
                    <p className="mb-4 text-sm text-primary">
                      {L(b.region_en, b.region_am, lang)}, {L(b.city_en, b.city_am, lang)}
                    </p>
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-start gap-2.5 text-muted-foreground">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{L(b.address_en, b.address_am, lang)}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-muted-foreground">
                        <Phone className="h-4 w-4 shrink-0 text-primary" />
                        <a href={`tel:${b.phone}`} className="hover:text-primary">{b.phone}</a>
                      </div>
                      <div className="flex items-center gap-2.5 text-muted-foreground">
                        <Mail className="h-4 w-4 shrink-0 text-primary" />
                        <a href={`mailto:${b.email}`} className="hover:text-primary">{b.email}</a>
                      </div>
                      <div className="flex items-start gap-2.5 text-muted-foreground">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{L(b.office_hours_en, b.office_hours_am, lang)}</span>
                      </div>
                    </div>
                    <div className="mt-4 overflow-hidden rounded-xl border border-border">
                      <iframe src={b.maps_link} className="h-40 w-full" loading="lazy" title={`${L(b.name_en, b.name_am, lang)} map`} referrerPolicy="no-referrer-when-downgrade" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}

function ContactCard({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="text-sm text-foreground">{children}</div>
    </div>
  );
}
