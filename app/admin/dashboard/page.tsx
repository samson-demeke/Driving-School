'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis,
} from 'recharts';
import {
  GraduationCap, Users, Newspaper, FolderTree, ImageIcon, HelpCircle, Mail, ArrowRight,
  Calendar, ClipboardList, TrendingUp, FileText, Layers,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';

interface ContentCounts {
  courses: number;
  instructors: number;
  news: number;
  branches: number;
  galleryItems: number;
  faqs: number;
  resources: number;
}

interface EnrollmentRow {
  id: string;
  created_at: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  student_name: string;
  batch_id: string;
  course: { name_en: string } | null;
  batch: { name_en: string; capacity: number | null } | null;
}

interface ContactRow {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  created_at: string;
  read: boolean;
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export default function DashboardPage() {
  const [counts, setCounts] = useState<ContentCounts | null>(null);
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [recentMessages, setRecentMessages] = useState<ContactRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('courses').select('*', { count: 'exact', head: true }),
      supabase.from('instructors').select('*', { count: 'exact', head: true }),
      supabase.from('news_articles').select('*', { count: 'exact', head: true }),
      supabase.from('branches').select('*', { count: 'exact', head: true }),
      supabase.from('gallery_items').select('*', { count: 'exact', head: true }),
      supabase.from('faqs').select('*', { count: 'exact', head: true }),
      supabase.from('resources').select('*', { count: 'exact', head: true }),
      supabase
        .from('enrollments')
        .select('id, created_at, status, student_name, batch_id, course:courses(name_en), batch:course_batches(name_en,capacity)')
        .order('created_at', { ascending: false }),
      supabase.from('contact_submissions').select('*', { count: 'exact', head: true }).eq('read', false),
      supabase.from('contact_submissions').select('id, name, email, subject, created_at, read').order('created_at', { ascending: false }).limit(5),
    ]).then((results) => {
      setCounts({
        courses: results[0].count ?? 0,
        instructors: results[1].count ?? 0,
        news: results[2].count ?? 0,
        branches: results[3].count ?? 0,
        galleryItems: results[4].count ?? 0,
        faqs: results[5].count ?? 0,
        resources: results[6].count ?? 0,
      });
      setEnrollments((results[7].data as unknown as EnrollmentRow[]) ?? []);
      setUnreadMessages(results[8].count ?? 0);
      setRecentMessages((results[9].data as ContactRow[]) ?? []);
      setLoading(false);
    });
  }, []);

  // --- Derived analytics -----------------------------------------------

  const trend = useMemo(() => {
    const days: { key: string; label: string; enrollments: number }[] = [];
    const today = startOfDay(new Date());
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push({ key: d.toISOString().slice(0, 10), label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), enrollments: 0 });
    }
    const index = new Map(days.map((d, i) => [d.key, i]));
    enrollments.forEach((e) => {
      const key = e.created_at.slice(0, 10);
      const idx = index.get(key);
      if (idx !== undefined) days[idx].enrollments += 1;
    });
    return days;
  }, [enrollments]);

  const thisMonthCount = useMemo(() => {
    const now = new Date();
    return enrollments.filter((e) => {
      const d = new Date(e.created_at);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
  }, [enrollments]);

  const pendingCount = useMemo(() => enrollments.filter((e) => e.status === 'pending').length, [enrollments]);

  const byClassType = useMemo(() => {
    const map = new Map<string, number>();
    enrollments.forEach((e) => {
      const name = e.course?.name_en ?? 'Unknown';
      map.set(name, (map.get(name) ?? 0) + 1);
    });
    return Array.from(map, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [enrollments]);

  const byStatus = useMemo(() => {
    const c = { pending: 0, confirmed: 0, cancelled: 0 };
    enrollments.forEach((e) => { c[e.status] += 1; });
    return [
      { status: 'Pending', count: c.pending, fill: 'hsl(var(--warning))' },
      { status: 'Confirmed', count: c.confirmed, fill: 'hsl(var(--success))' },
      { status: 'Cancelled', count: c.cancelled, fill: 'hsl(var(--destructive))' },
    ].filter((s) => s.count > 0);
  }, [enrollments]);

  const byBatch = useMemo(() => {
    const map = new Map<string, { name: string; capacity: number; enrolled: number }>();
    enrollments.forEach((e) => {
      if (e.status === 'cancelled' || !e.batch || e.batch.capacity == null) return;
      const existing = map.get(e.batch_id);
      if (existing) existing.enrolled += 1;
      else map.set(e.batch_id, { name: e.batch.name_en, capacity: e.batch.capacity, enrolled: 1 });
    });
    return Array.from(map.values())
      .map((b) => ({ ...b, utilization: Math.min(100, Math.round((b.enrolled / b.capacity) * 100)) }))
      .sort((a, b) => b.utilization - a.utilization)
      .slice(0, 6);
  }, [enrollments]);

  const trendConfig: ChartConfig = { enrollments: { label: 'Enrollments', color: 'hsl(var(--chart-1))' } };
  const classTypeConfig: ChartConfig = { count: { label: 'Enrollments', color: 'hsl(var(--chart-1))' } };
  const statusConfig: ChartConfig = {
    Pending: { label: 'Pending', color: 'hsl(var(--warning))' },
    Confirmed: { label: 'Confirmed', color: 'hsl(var(--success))' },
    Cancelled: { label: 'Cancelled', color: 'hsl(var(--destructive))' },
  };
  const batchConfig: ChartConfig = { utilization: { label: 'Filled', color: 'hsl(var(--chart-2))' } };

  const contentCards = [
    { label: 'Courses', value: counts?.courses, icon: GraduationCap, href: '/admin/dashboard/courses', color: 'text-primary bg-primary/10' },
    { label: 'Instructors', value: counts?.instructors, icon: Users, href: '/admin/dashboard/instructors', color: 'text-accent bg-accent/10' },
    { label: 'News Articles', value: counts?.news, icon: Newspaper, href: '/admin/dashboard/news', color: 'text-success bg-success/10' },
    { label: 'Branches', value: counts?.branches, icon: FolderTree, href: '/admin/dashboard/branches', color: 'text-primary bg-primary/10' },
    { label: 'Gallery Items', value: counts?.galleryItems, icon: ImageIcon, href: '/admin/dashboard/gallery', color: 'text-accent bg-accent/10' },
    { label: 'FAQs', value: counts?.faqs, icon: HelpCircle, href: '/admin/dashboard/faqs', color: 'text-success bg-success/10' },
    { label: 'Resources', value: counts?.resources, icon: FileText, href: '/admin/dashboard/resources', color: 'text-primary bg-primary/10' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Welcome back. Here&rsquo;s how your school is doing.</p>
      </div>

      {/* Business KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Enrollments" value={enrollments.length} icon={ClipboardList} color="text-primary bg-primary/10" href="/admin/dashboard/enrollments" />
        <KpiCard label="Enrollments This Month" value={thisMonthCount} icon={TrendingUp} color="text-success bg-success/10" href="/admin/dashboard/enrollments" />
        <KpiCard label="Pending Review" value={pendingCount} icon={Layers} color="text-warning bg-warning/10" href="/admin/dashboard/enrollments" />
        <KpiCard label="Unread Messages" value={unreadMessages} icon={Mail} color="text-accent bg-accent/10" href="/admin/dashboard/contact" />
      </div>

      {/* Enrollment trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Enrollment Trend</CardTitle>
          <CardDescription>Daily registrations over the last 30 days.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-16 text-center text-sm text-muted-foreground">Loading…</div>
          ) : enrollments.length === 0 ? (
            <EmptyChartState text="No enrollments yet. Once students start registering through the Enroll page, their trend will show up here." />
          ) : (
            <ChartContainer config={trendConfig} className="aspect-auto h-64 w-full">
              <AreaChart data={trend} margin={{ left: -20, right: 12, top: 8 }}>
                <defs>
                  <linearGradient id="enrollFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} interval={4} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} width={30} allowDecimals={false} fontSize={11} />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <Area type="monotone" dataKey="enrollments" stroke="hsl(var(--chart-1))" fill="url(#enrollFill)" strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Class type + status breakdown */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Enrollments by Class Type</CardTitle>
            <CardDescription>Which classes students are choosing.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-16 text-center text-sm text-muted-foreground">Loading…</div>
            ) : byClassType.length === 0 ? (
              <EmptyChartState text="No enrollment data yet." />
            ) : (
              <ChartContainer config={classTypeConfig} className="aspect-auto h-64 w-full">
                <BarChart data={byClassType} layout="vertical" margin={{ left: 0, right: 16 }}>
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    width={110}
                    fontSize={11}
                    tickFormatter={(v: string) => (v.length > 16 ? `${v.slice(0, 16)}…` : v)}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Enrollment Status</CardTitle>
            <CardDescription>Pending vs. confirmed vs. cancelled.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-16 text-center text-sm text-muted-foreground">Loading…</div>
            ) : byStatus.length === 0 ? (
              <EmptyChartState text="No enrollment data yet." />
            ) : (
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <ChartContainer config={statusConfig} className="aspect-square h-56 w-full max-w-[220px]">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie data={byStatus} dataKey="count" nameKey="status" innerRadius={50} outerRadius={80} strokeWidth={3}>
                      {byStatus.map((s) => <Cell key={s.status} fill={s.fill} />)}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="space-y-2.5">
                  {byStatus.map((s) => (
                    <div key={s.status} className="flex items-center gap-2 text-sm">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.fill }} />
                      <span className="text-muted-foreground">{s.status}</span>
                      <span className="font-semibold text-foreground">{s.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Batch capacity utilization */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Batch Capacity Utilization</CardTitle>
          <CardDescription>How full your most in-demand batches are (batches with a capacity set).</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-16 text-center text-sm text-muted-foreground">Loading…</div>
          ) : byBatch.length === 0 ? (
            <EmptyChartState text="Set a capacity on a batch (in Courses → Batches) to track how full it's getting." />
          ) : (
            <ChartContainer config={batchConfig} className="aspect-auto h-64 w-full">
              <BarChart data={byBatch} margin={{ left: -20, right: 12 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 14)}…` : v)} />
                <YAxis tickLine={false} axisLine={false} width={36} unit="%" fontSize={11} domain={[0, 100]} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, _name, item) => {
                        const d = item?.payload as { enrolled: number; capacity: number } | undefined;
                        return `${value}% filled${d ? ` (${d.enrolled}/${d.capacity} seats)` : ''}`;
                      }}
                    />
                  }
                />
                <Bar dataKey="utilization" fill="hsl(var(--chart-2))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Content overview */}
      <div>
        <h2 className="mb-3 font-display text-lg font-semibold text-foreground">Content Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contentCards.map((c) => (
            <Link key={c.label} href={c.href}>
              <Card className="group transition-all hover:shadow-lg hover:-translate-y-0.5">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-sm text-muted-foreground">{c.label}</p>
                    <p className="mt-1 font-display text-3xl font-bold text-foreground">{c.value === undefined ? '—' : c.value}</p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.color} transition-transform group-hover:scale-110`}>
                    <c.icon className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent activity */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent Enrollments</CardTitle>
            <Link href="/admin/dashboard/enrollments" className="flex items-center gap-1 text-sm text-primary hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {enrollments.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No enrollments yet.</p>
            ) : (
              <div className="space-y-2">
                {enrollments.slice(0, 5).map((e) => (
                  <div key={e.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {e.student_name[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{e.student_name}</p>
                        <p className="text-xs text-muted-foreground">{e.course?.name_en ?? 'Unknown class'} • {e.batch?.name_en ?? 'Unknown batch'}</p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        e.status === 'confirmed' ? 'border-success/20 bg-success/10 text-success'
                        : e.status === 'cancelled' ? 'border-destructive/20 bg-destructive/10 text-destructive'
                        : 'border-warning/20 bg-warning/10 text-warning'
                      }
                    >
                      {e.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent Contact Messages</CardTitle>
            <Link href="/admin/dashboard/contact" className="flex items-center gap-1 text-sm text-primary hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentMessages.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No messages yet.</p>
            ) : (
              <div className="space-y-2">
                {recentMessages.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent">
                        {m.name[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                        <Calendar className="h-3 w-3" />
                        {new Date(m.created_at).toLocaleDateString()}
                      </span>
                      {!m.read && <Badge className="bg-primary">New</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ label, value, icon: Icon, color, href }: { label: string; value: number; icon: React.ElementType; color: string; href: string }) {
  return (
    <Link href={href}>
      <Card className="group transition-all hover:shadow-lg hover:-translate-y-0.5">
        <CardContent className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 font-display text-3xl font-bold text-foreground">{value}</p>
          </div>
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color} transition-transform group-hover:scale-110`}>
            <Icon className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function EmptyChartState({ text }: { text: string }) {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
      <TrendingUp className="h-8 w-8 opacity-40" />
      <p className="max-w-xs">{text}</p>
    </div>
  );
}
