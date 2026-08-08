/*
# Course Batches & Enrollments

## Purpose
Lets the school register multiple named batches (cohorts) under each course
("class type"), and lets prospective students enroll into a specific batch
through a public Enroll flow. Admins can review, manage status, and export
enrolled-student lists to PDF per class type.

## New tables
1. course_batches — one or more named, dated cohorts under a course.
   Every batch requires a name (per bilingual convention, name_en + name_am)
   since a course can have several batches running at once.
2. enrollments — a student's registration into a specific batch.

## Security
- course_batches: public SELECT (site filters `visible = true`, same
  convention as courses/instructors/branches); authenticated-only write.
- enrollments: public INSERT only (the enroll form), so anyone can submit a
  registration — but SELECT/UPDATE/DELETE is authenticated-only, since this
  table holds student personal data (name/email/phone) that must never be
  publicly readable. This mirrors the existing contact_submissions policy.
*/

-- ---------------------------------------------------------------------------
-- course_batches
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS course_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  name_en text NOT NULL,
  name_am text NOT NULL,
  start_date date NOT NULL,
  end_date date,
  schedule_en text NOT NULL DEFAULT '',
  schedule_am text NOT NULL DEFAULT '',
  capacity integer,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'closed', 'completed')),
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE course_batches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_course_batches" ON course_batches;
CREATE POLICY "public_read_course_batches" ON course_batches
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_course_batches" ON course_batches;
CREATE POLICY "admin_insert_course_batches" ON course_batches
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_course_batches" ON course_batches;
CREATE POLICY "admin_update_course_batches" ON course_batches
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_course_batches" ON course_batches;
CREATE POLICY "admin_delete_course_batches" ON course_batches
  FOR DELETE TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_course_batches_course ON course_batches(course_id);
CREATE INDEX IF NOT EXISTS idx_course_batches_sort ON course_batches(sort_order);

-- ---------------------------------------------------------------------------
-- enrollments
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  batch_id uuid NOT NULL REFERENCES course_batches(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_insert_enrollments" ON enrollments;
CREATE POLICY "public_insert_enrollments" ON enrollments
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_read_enrollments" ON enrollments;
CREATE POLICY "admin_read_enrollments" ON enrollments
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_enrollments" ON enrollments;
CREATE POLICY "admin_update_enrollments" ON enrollments
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_enrollments" ON enrollments;
CREATE POLICY "admin_delete_enrollments" ON enrollments
  FOR DELETE TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_batch ON enrollments(batch_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_status ON enrollments(status);
CREATE INDEX IF NOT EXISTS idx_enrollments_created ON enrollments(created_at DESC);
