/*
# Resources (downloadable documents)

## Purpose
Powers a "Resources" section in the site footer where visitors can download
PDF documents (brochures, forms, handbooks, etc). Fully editable from the
Admin Panel, following the same bilingual + RLS pattern as every other
content table in this schema.

## New tables
1. resources — downloadable document listing (title, description, file, icon)

## Security
- RLS enabled.
- SELECT for anon + authenticated (public site filters `visible = true` in
  its query, same convention as courses/instructors/branches).
- INSERT/UPDATE/DELETE authenticated-only (admin panel).
*/

CREATE TABLE IF NOT EXISTS resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en text NOT NULL,
  title_am text NOT NULL,
  description_en text NOT NULL DEFAULT '',
  description_am text NOT NULL DEFAULT '',
  file_url text NOT NULL,
  file_size_bytes bigint,
  icon text NOT NULL DEFAULT 'file-text',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_resources" ON resources;
CREATE POLICY "public_read_resources" ON resources
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_resources" ON resources;
CREATE POLICY "admin_insert_resources" ON resources
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_resources" ON resources;
CREATE POLICY "admin_update_resources" ON resources
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_resources" ON resources;
CREATE POLICY "admin_delete_resources" ON resources
  FOR DELETE TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_resources_sort ON resources(sort_order);
