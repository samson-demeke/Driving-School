'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, Trash2, Download, Users, Mail, Phone, StickyNote, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Course, CourseBatch, Enrollment, SiteSettings } from '@/lib/types';
import { exportEnrollmentsPdf } from '@/lib/pdf';
import { EditorCard } from '@/components/admin/editor-fields';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

type EnrollmentRow = Enrollment & {
  course: Pick<Course, 'id' | 'name_en' | 'name_am'> | null;
  batch: Pick<CourseBatch, 'id' | 'name_en' | 'name_am' | 'start_date' | 'end_date'> | null;
};

const statusStyle: Record<Enrollment['status'], string> = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  confirmed: 'bg-success/10 text-success border-success/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
};

function formatDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function dateRange(start: string | null, end: string | null) {
  if (!start) return '—';
  return end ? `${formatDate(start)} – ${formatDate(end)}` : formatDate(start);
}

export default function EnrollmentsAdmin() {
  const [rows, setRows] = useState<EnrollmentRow[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    const [{ data: enrollData }, { data: courseData }, { data: settingsData }] = await Promise.all([
      supabase
        .from('enrollments')
        .select('*, course:courses(id,name_en,name_am), batch:course_batches(id,name_en,name_am,start_date,end_date)')
        .order('created_at', { ascending: false }),
      supabase.from('courses').select('*').order('sort_order'),
      supabase.from('site_settings').select('*').maybeSingle(),
    ]);
    setRows((enrollData as EnrollmentRow[]) ?? []);
    setCourses((courseData as Course[]) ?? []);
    setSettings((settingsData as SiteSettings) ?? null);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (courseFilter !== 'all' && r.course_id !== courseFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!r.student_name.toLowerCase().includes(q) && !r.email.toLowerCase().includes(q) && !r.phone.includes(q)) return false;
      }
      return true;
    });
  }, [rows, courseFilter, statusFilter, search]);

  const updateStatus = async (row: EnrollmentRow, status: Enrollment['status']) => {
    setRows(rows.map((r) => (r.id === row.id ? { ...r, status } : r)));
    const { error } = await supabase.from('enrollments').update({ status }).eq('id', row.id);
    if (error) toast.error(`Update failed: ${error.message}`);
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this enrollment record?')) return;
    const { error } = await supabase.from('enrollments').delete().eq('id', id);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Deleted');
    load();
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('No enrollments match the current filter to export.');
      return;
    }
    setExporting(true);
    const scopeCourseName = courseFilter === 'all' ? 'All Class Types' : courses.find((c) => c.id === courseFilter)?.name_en ?? 'Class';
    const schoolName = settings ? settings.school_name_en : 'Driving Academy';
    exportEnrollmentsPdf({
      schoolName,
      scopeLabel: `Class Type: ${scopeCourseName}${statusFilter !== 'all' ? `  •  Status: ${statusFilter}` : ''}`,
      rows: filtered.map((r) => ({
        studentName: r.student_name,
        classType: r.course?.name_en ?? '—',
        batchName: r.batch?.name_en ?? '—',
        courseDate: dateRange(r.batch?.start_date ?? null, r.batch?.end_date ?? null),
        enrolledOn: formatDate(r.created_at),
        status: r.status,
      })),
      fileName: `enrollments-${scopeCourseName.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.pdf`,
    });
    setExporting(false);
    toast.success('PDF downloaded');
  };

  const counts = useMemo(() => ({
    total: rows.length,
    pending: rows.filter((r) => r.status === 'pending').length,
    confirmed: rows.filter((r) => r.status === 'confirmed').length,
  }), [rows]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Enrollments</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review student registrations and export a class roster to PDF.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-3 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground sm:flex">
            <span><strong className="text-foreground">{counts.total}</strong> total</span>
            <span className="h-3 w-px bg-border" />
            <span><strong className="text-warning">{counts.pending}</strong> pending</span>
            <span className="h-3 w-px bg-border" />
            <span><strong className="text-success">{counts.confirmed}</strong> confirmed</span>
          </div>
          <Button onClick={handleExport} disabled={exporting}>
            {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Download PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Select value={courseFilter} onValueChange={setCourseFilter}>
          <SelectTrigger className="sm:w-56"><SelectValue placeholder="All class types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Class Types</SelectItem>
            {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.name_en}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="sm:w-44"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by name, email, or phone..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading…</div>
      ) : filtered.length === 0 ? (
        <EditorCard title="No enrollments found" description="Registrations submitted through the public Enroll page will appear here.">
          <div className="flex flex-col items-center gap-3 py-6 text-center text-muted-foreground">
            <Users className="h-8 w-8" />
            <p className="text-sm">Nothing matches your current filter.</p>
          </div>
        </EditorCard>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-base font-semibold text-foreground">{r.student_name}</p>
                    <Badge variant="outline" className={statusStyle[r.status]}>{r.status}</Badge>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {r.email}</span>
                    <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {r.phone}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant="secondary">{r.course?.name_en ?? 'Unknown class'}</Badge>
                    <Badge variant="secondary">{r.batch?.name_en ?? 'Unknown batch'}</Badge>
                    <span className="text-muted-foreground">Course date: {dateRange(r.batch?.start_date ?? null, r.batch?.end_date ?? null)}</span>
                    <span className="text-muted-foreground">• Enrolled: {formatDate(r.created_at)}</span>
                  </div>
                  {r.notes && (
                    <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
                      <StickyNote className="mt-0.5 h-3 w-3 shrink-0" /> {r.notes}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Select value={r.status} onValueChange={(v) => updateStatus(r, v as Enrollment['status'])}>
                    <SelectTrigger className="h-9 w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="ghost" onClick={() => remove(r.id)} className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
