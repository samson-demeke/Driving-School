/*
# Create public media storage bucket

1. Storage
- Creates a public bucket named `media` for CMS image/video/pdf uploads.
- Allows authenticated uploads and public read access.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload/update/delete files in the media bucket
DROP POLICY IF EXISTS "admin_upload_media_bucket" ON storage.objects;
CREATE POLICY "admin_upload_media_bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media');

DROP POLICY IF EXISTS "admin_update_media_bucket" ON storage.objects;
CREATE POLICY "admin_update_media_bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'media') WITH CHECK (bucket_id = 'media');

DROP POLICY IF EXISTS "admin_delete_media_bucket" ON storage.objects;
CREATE POLICY "admin_delete_media_bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'media');

-- Public read access for media bucket
DROP POLICY IF EXISTS "public_read_media_bucket" ON storage.objects;
CREATE POLICY "public_read_media_bucket" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'media');
