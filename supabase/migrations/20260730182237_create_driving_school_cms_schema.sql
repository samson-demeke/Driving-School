/*
# Driving School CMS — Full Schema

## Purpose
Schema for a bilingual (English + Amharic) driving-school informational website
with a secure admin CMS. Every visible element on the public site is stored in
the database and editable from the Admin Panel.

## Access model
- Public visitors (anon role) can READ all published content.
- Authenticated administrators (any logged-in user) can CREATE / UPDATE / DELETE
  content. Public sign-up should be disabled in Supabase after the first admin
  is created so only invited staff can sign in.

## Bilingual strategy
Every user-facing text field is stored as two columns: `_en` and `_am`.
The frontend picks the column matching the selected language.

## New tables
1. site_settings        — global singleton (school name, logo, SEO, footer, contact)
2. navigation_items     — editable top menu
3. social_links         — social media links
4. homepage_content     — hero, welcome, CTA, training-process header, section toggles
5. statistics           — homepage stat counters
6. why_choose_us        — homepage "why choose us" cards
7. training_steps       — homepage training process steps
8. testimonials         — student testimonials
9. about_content        — About page (history, mission, vision, why, experience) singleton
10. core_values         — About page core values cards
11. about_media         — About page images/videos
12. courses             — driving courses
13. instructors         — instructor profiles
14. gallery_albums      — gallery albums
15. gallery_items       — gallery images/videos
16. news_articles       — news / announcements / tips / events
17. faqs                — frequently asked questions
18. branches            — branch locations
19. contact_submissions — messages submitted via the contact form
20. media_library       — uploaded media (images / videos / pdfs)
21. admin_profiles      — tracks which auth users are admins

## Security
- RLS enabled on every table.
- Content tables: SELECT for anon+authenticated; INSERT/UPDATE/DELETE authenticated-only.
- contact_submissions: INSERT for anon+authenticated; SELECT/UPDATE/DELETE authenticated-only.
- admin_profiles: SELECT/INSERT for authenticated; UPDATE/DELETE self only.
*/

-- ---------------------------------------------------------------------------
-- 1. site_settings (singleton row, id = 1)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  school_name_en text NOT NULL DEFAULT 'Addis Driving Academy',
  school_name_am text NOT NULL DEFAULT 'አዲስ ድራይቭንግ አካዳሚ',
  logo_url text,
  favicon_url text,
  site_title_en text NOT NULL DEFAULT 'Addis Driving Academy | Learn to Drive Safely',
  site_title_am text NOT NULL DEFAULT 'አዲስ ድራይቭንግ አካዳሚ | በደህንነት ይንገዱ',
  meta_description_en text NOT NULL DEFAULT 'Professional driving school in Ethiopia offering certified driving courses, expert instructors, and modern training vehicles.',
  meta_description_am text NOT NULL DEFAULT 'በኢትዮጵያ የሙያ ድራይቭንግ ትምህርት ቤት፣ ሰልጣኞች አስተማሪዎችና ዘመናዊ መማሪያ ተሽከርካሪዎች።',
  footer_text_en text NOT NULL DEFAULT 'Building safer drivers for a better tomorrow on Ethiopian roads.',
  footer_text_am text NOT NULL DEFAULT 'ለኢትዮጵያ መንገዶች ደህንነቱን የተጠበቀ አሽከርካሪ እንገነባለን።',
  copyright_en text NOT NULL DEFAULT 'All rights reserved.',
  copyright_am text NOT NULL DEFAULT 'መብቱ በህግ የተጠበቀ ነው።',
  primary_phone text NOT NULL DEFAULT '+251 11 123 4567',
  secondary_phone text DEFAULT '+251 91 234 5678',
  primary_email text NOT NULL DEFAULT 'info@addisdriving.et',
  secondary_email text DEFAULT 'support@addisdriving.et',
  office_hours_en text NOT NULL DEFAULT 'Mon - Sat: 8:00 AM - 6:00 PM',
  office_hours_am text NOT NULL DEFAULT 'ሰኞ - ቅዳሜ: 2:00 - 12:00 ሰዓት',
  address_en text NOT NULL DEFAULT 'Bole Road, Addis Ababa, Ethiopia',
  address_am text NOT NULL DEFAULT 'ቦሌ መንገድ፣ አዲስ አበባ፣ ኢትዮጵያ',
  maps_embed_url text NOT NULL DEFAULT 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.4!2d38.7469!3d9.0084!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zOcKwMDAnMzAuMCJOIDM4wrA0NCc0OC45IkU!5e0!3m2!1sen!2set!4v1700000000000',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_site_settings" ON site_settings;
CREATE POLICY "public_read_site_settings" ON site_settings
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_write_site_settings" ON site_settings;
CREATE POLICY "admin_write_site_settings" ON site_settings
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_site_settings" ON site_settings;
CREATE POLICY "admin_update_site_settings" ON site_settings
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_site_settings" ON site_settings;
CREATE POLICY "admin_delete_site_settings" ON site_settings
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 2. navigation_items
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS navigation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label_en text NOT NULL,
  label_am text NOT NULL,
  url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE navigation_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_navigation" ON navigation_items;
CREATE POLICY "public_read_navigation" ON navigation_items
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_navigation" ON navigation_items;
CREATE POLICY "admin_insert_navigation" ON navigation_items
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_navigation" ON navigation_items;
CREATE POLICY "admin_update_navigation" ON navigation_items
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_navigation" ON navigation_items;
CREATE POLICY "admin_delete_navigation" ON navigation_items
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 3. social_links
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL,
  url text NOT NULL,
  icon text NOT NULL DEFAULT 'link',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_social" ON social_links;
CREATE POLICY "public_read_social" ON social_links
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_social" ON social_links;
CREATE POLICY "admin_insert_social" ON social_links
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_social" ON social_links;
CREATE POLICY "admin_update_social" ON social_links
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_social" ON social_links;
CREATE POLICY "admin_delete_social" ON social_links
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 4. homepage_content (singleton row, id = 1)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS homepage_content (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hero_title_en text NOT NULL DEFAULT 'Drive with Confidence in Ethiopia',
  hero_title_am text NOT NULL DEFAULT 'በኢትዮጵያ በራስ መተማመን ይንገዱ',
  hero_subtitle_en text NOT NULL DEFAULT 'Certified driving courses with expert instructors and modern vehicles. Your journey to a safe driving licence starts here.',
  hero_subtitle_am text NOT NULL DEFAULT 'በባለሙያ አስተማሪዎችና ዘመናዊ ተሽከርካሪዎች የተረጋገጠ የመኪና አስተማሪ ትምህርት። ደህንነቱን የተጠበቀ የመኪና ፈቃድዎን ለማግኘት ጉዞ ይጀምሩ።',
  hero_image_url text,
  hero_video_url text,
  hero_button1_text_en text NOT NULL DEFAULT 'Enroll Now',
  hero_button1_text_am text NOT NULL DEFAULT 'አሁን ይመዝገቡ',
  hero_button1_url text NOT NULL DEFAULT '/contact',
  hero_button2_text_en text NOT NULL DEFAULT 'View Courses',
  hero_button2_text_am text NOT NULL DEFAULT 'ትምህርቶችን ይመልከቱ',
  hero_button2_url text NOT NULL DEFAULT '/courses',
  welcome_title_en text NOT NULL DEFAULT 'Welcome to Addis Driving Academy',
  welcome_title_am text NOT NULL DEFAULT 'አዲስ ድራይቭንግ አካዳሚ እንኳን ደህን መጡ',
  welcome_body_en text NOT NULL DEFAULT 'For over a decade, Addis Driving Academy has trained thousands of safe and responsible drivers across Ethiopia. Our certified instructors, modern training vehicles, and structured curriculum ensure you gain the skills and confidence to navigate any road.',
  welcome_body_am text NOT NULL DEFAULT 'ከአስር ዓመት በላይ፣ አዲስ ድራይቭንግ አካዳሚ በኢትዮጵያ የሺዎችን ደህንነቱን የተጠበቀና ተጠያቂ አሽከርካሪ አልባዎችን አልባ አልባ አልባ አልባ አልባ አልባ።',
  welcome_image_url text,
  process_title_en text NOT NULL DEFAULT 'Our Training Process',
  process_title_am text NOT NULL DEFAULT 'የእኛ የማሰልጠን ሂደት',
  process_subtitle_en text NOT NULL DEFAULT 'A clear, step-by-step path from beginner to licensed driver.',
  process_subtitle_am text NOT NULL DEFAULT 'ከመነሻ እስከ ፈቃድ ያገኙ አሽከርካሪ ድረስ ግልጽ ደረጃ በደረጃ መንገድ።',
  cta_title_en text NOT NULL DEFAULT 'Ready to Start Your Driving Journey?',
  cta_title_am text NOT NULL DEFAULT 'የመኪና አስተማሪ ጉዞዎን ለመጀመር ዝግጁ ነዎት?',
  cta_subtitle_en text NOT NULL DEFAULT 'Join hundreds of students who learned to drive safely with us. Enroll today and take the first step toward your driving licence.',
  cta_subtitle_am text NOT NULL DEFAULT 'ከእኛ ጋር በደህንነት የመኪና እንዴት እንደሚነዳ ከተማሩ መቶዎችን ተማሪዎች ጋር ይቀላቀሉ። ዛሬ ይመዝገቡ።',
  cta_button_text_en text NOT NULL DEFAULT 'Contact Us',
  cta_button_text_am text NOT NULL DEFAULT 'ያግኙን',
  cta_button_url text NOT NULL DEFAULT '/contact',
  show_statistics boolean NOT NULL DEFAULT true,
  show_why_choose_us boolean NOT NULL DEFAULT true,
  show_training_process boolean NOT NULL DEFAULT true,
  show_testimonials boolean NOT NULL DEFAULT true,
  show_instructors boolean NOT NULL DEFAULT true,
  show_news boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE homepage_content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_homepage" ON homepage_content;
CREATE POLICY "public_read_homepage" ON homepage_content
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_homepage" ON homepage_content;
CREATE POLICY "admin_insert_homepage" ON homepage_content
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_homepage" ON homepage_content;
CREATE POLICY "admin_update_homepage" ON homepage_content
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_homepage" ON homepage_content;
CREATE POLICY "admin_delete_homepage" ON homepage_content
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 5. statistics
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS statistics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  value_en text NOT NULL,
  value_am text NOT NULL,
  label_en text NOT NULL,
  label_am text NOT NULL,
  icon text NOT NULL DEFAULT 'users',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE statistics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_statistics" ON statistics;
CREATE POLICY "public_read_statistics" ON statistics
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_statistics" ON statistics;
CREATE POLICY "admin_insert_statistics" ON statistics
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_statistics" ON statistics;
CREATE POLICY "admin_update_statistics" ON statistics
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_statistics" ON statistics;
CREATE POLICY "admin_delete_statistics" ON statistics
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 6. why_choose_us
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS why_choose_us (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL DEFAULT 'check',
  title_en text NOT NULL,
  title_am text NOT NULL,
  description_en text NOT NULL,
  description_am text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE why_choose_us ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_why" ON why_choose_us;
CREATE POLICY "public_read_why" ON why_choose_us
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_why" ON why_choose_us;
CREATE POLICY "admin_insert_why" ON why_choose_us
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_why" ON why_choose_us;
CREATE POLICY "admin_update_why" ON why_choose_us
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_why" ON why_choose_us;
CREATE POLICY "admin_delete_why" ON why_choose_us
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 7. training_steps
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS training_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  step_number integer NOT NULL DEFAULT 1,
  icon text NOT NULL DEFAULT 'clipboard-check',
  title_en text NOT NULL,
  title_am text NOT NULL,
  description_en text NOT NULL,
  description_am text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE training_steps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_steps" ON training_steps;
CREATE POLICY "public_read_steps" ON training_steps
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_steps" ON training_steps;
CREATE POLICY "admin_insert_steps" ON training_steps
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_steps" ON training_steps;
CREATE POLICY "admin_update_steps" ON training_steps
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_steps" ON training_steps;
CREATE POLICY "admin_delete_steps" ON training_steps
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 8. testimonials
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name_en text NOT NULL,
  student_name_am text NOT NULL,
  quote_en text NOT NULL,
  quote_am text NOT NULL,
  rating integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  photo_url text,
  location_en text,
  location_am text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_testimonials" ON testimonials;
CREATE POLICY "public_read_testimonials" ON testimonials
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_testimonials" ON testimonials;
CREATE POLICY "admin_insert_testimonials" ON testimonials
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_testimonials" ON testimonials;
CREATE POLICY "admin_update_testimonials" ON testimonials
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_testimonials" ON testimonials;
CREATE POLICY "admin_delete_testimonials" ON testimonials
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 9. about_content (singleton row, id = 1)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS about_content (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  history_title_en text NOT NULL DEFAULT 'Our History',
  history_title_am text NOT NULL DEFAULT 'ታሪካችን',
  history_en text NOT NULL DEFAULT 'Founded in 2010, Addis Driving Academy began with a single training vehicle and a mission to make Ethiopian roads safer. Today we operate multiple branches across the country and have graduated over 15,000 confident drivers.',
  history_am text NOT NULL DEFAULT 'በ2010 የተመሰረተው አዲስ ድራይቭንግ አካዳሚ በአንድ የማሰልጠን ተሽከርካሪ የጀመረ ሲሆን የኢትዮጵያን መንገዶች ደህንነቱን ለማድረግ ነበር። ዛሬ በሀገሪቱ ብዙ ቅርንጫፎችን እያስከደ ከ15,000 በላይ አሽከርካሪ አልባዎችን አልባ አልባ አልባ አልባ።',
  history_image_url text,
  mission_title_en text NOT NULL DEFAULT 'Our Mission',
  mission_title_am text NOT NULL DEFAULT 'ተልዕኳችን',
  mission_en text NOT NULL DEFAULT 'To provide high-quality, affordable driving education that empowers every student with the knowledge, skills, and attitude needed to drive safely and responsibly on Ethiopian roads.',
  mission_am text NOT NULL DEFAULT 'እያንዳንዱ ተማሪ በኢትዮጵያ መንገዶች በደህንነትና በተጠያቂነት ለመንዳት የሚያስፈልገውን እውቀት፣ ክህሎትና አመለካከት የሚያሟላ ጥራት ያለውና ተመጣጣሪ የመኪና አስተማሪ ትምህርት መስጠት።',
  vision_title_en text NOT NULL DEFAULT 'Our Vision',
  vision_title_am text NOT NULL DEFAULT 'ራዕያችን',
  vision_en text NOT NULL DEFAULT 'To be Ethiopias most trusted driving school, recognised for excellence in driver training and our contribution to road safety nationwide.',
  vision_am text NOT NULL DEFAULT 'በአሽከርካሪ ማሰልጠን ልማትና በመንገድ ደህንነት ሚናችን በሀገር ደረጃ ተወዳዳሪ የመኪና አስተማሪ ትምህርት ቤት መሆን።',
  why_title_en text NOT NULL DEFAULT 'Why We Exist',
  why_title_am text NOT NULL DEFAULT 'ለምን ኖርን',
  why_en text NOT NULL DEFAULT 'Road traffic accidents remain a leading cause of injury in Ethiopia. We exist to change that — one trained, responsible driver at a time. Every graduate is a step toward safer roads for all.',
  why_am text NOT NULL DEFAULT 'የመንገድ ትራፊክ አደጋዎች በኢትዮጵያ ዋና የጉዳት ምክንያት ሆነው ይቆያሉ። እኛ ይህን ለመቀየር ተነስቻለን — አንድ በአንድ የተለማመደና ተጠያቂ አሽከርካሪ አልባ። እያንዳንዱ ምሩቅ ለሁሉም ደህንነቱን የተጠበቀ መንገድ አንድ ደረጃ ነው።',
  experience_title_en text NOT NULL DEFAULT 'Our Experience',
  experience_title_am text NOT NULL DEFAULT 'ልምዳችን',
  experience_en text NOT NULL DEFAULT 'Over 15 years of training experience. A team of 30+ certified instructors. A fleet of 40+ modern training vehicles. Branches in Addis Ababa, Adama, and Bahir Dar. More than 15,000 graduates on the road today.',
  experience_am text NOT NULL DEFAULT 'ከ15 ዓመት በላይ የማሰልጠን ልምድ። 30+ ካሊፊኬሽን ያገኙ አስተማሪዎች። 40+ ዘመናዊ የማሰልጠን ተሽከርካሪዎች። በአዲስ አበባ፣ አዳማና ባሕር ዳር ቅርንጫፎች። ከ15,000 በላይ ምሩቆች ዛሬ በመንገድ ላይ።',
  experience_image_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE about_content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_about" ON about_content;
CREATE POLICY "public_read_about" ON about_content
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_about" ON about_content;
CREATE POLICY "admin_insert_about" ON about_content
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_about" ON about_content;
CREATE POLICY "admin_update_about" ON about_content
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_about" ON about_content;
CREATE POLICY "admin_delete_about" ON about_content
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 10. core_values
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS core_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL DEFAULT 'shield-check',
  title_en text NOT NULL,
  title_am text NOT NULL,
  description_en text NOT NULL,
  description_am text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE core_values ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_values" ON core_values;
CREATE POLICY "public_read_values" ON core_values
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_values" ON core_values;
CREATE POLICY "admin_insert_values" ON core_values
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_values" ON core_values;
CREATE POLICY "admin_update_values" ON core_values
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_values" ON core_values;
CREATE POLICY "admin_delete_values" ON core_values
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 11. about_media (images / videos for the about page)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS about_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'image' CHECK (type IN ('image','video')),
  url text NOT NULL,
  caption_en text,
  caption_am text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE about_media ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_about_media" ON about_media;
CREATE POLICY "public_read_about_media" ON about_media
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_about_media" ON about_media;
CREATE POLICY "admin_insert_about_media" ON about_media
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_about_media" ON about_media;
CREATE POLICY "admin_update_about_media" ON about_media
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_about_media" ON about_media;
CREATE POLICY "admin_delete_about_media" ON about_media
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 12. courses
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_am text NOT NULL,
  description_en text NOT NULL,
  description_am text NOT NULL,
  duration_en text NOT NULL,
  duration_am text NOT NULL,
  price_en text NOT NULL,
  price_am text NOT NULL,
  requirements_en text NOT NULL DEFAULT 'Valid ID, 2 passport photos, medical certificate',
  requirements_am text NOT NULL DEFAULT 'ትክክለኛ መለያ፣ 2 የፓስፖርት ፎቶዎች፣ የሕክምና ሰርተፊኬት',
  schedule_en text NOT NULL DEFAULT 'Morning, Afternoon & Weekend classes available',
  schedule_am text NOT NULL DEFAULT 'የጧት፣ የከሰውና የሳምንቱ መጨረሻ ክፍሎች ይገኛሉ',
  image_url text,
  featured boolean NOT NULL DEFAULT false,
  visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_courses" ON courses;
CREATE POLICY "public_read_courses" ON courses
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_courses" ON courses;
CREATE POLICY "admin_insert_courses" ON courses
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_courses" ON courses;
CREATE POLICY "admin_update_courses" ON courses
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_courses" ON courses;
CREATE POLICY "admin_delete_courses" ON courses
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 13. instructors
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS instructors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  photo_url text,
  name_en text NOT NULL,
  name_am text NOT NULL,
  position_en text NOT NULL,
  position_am text NOT NULL,
  experience_en text NOT NULL,
  experience_am text NOT NULL,
  bio_en text NOT NULL,
  bio_am text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE instructors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_instructors" ON instructors;
CREATE POLICY "public_read_instructors" ON instructors
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_instructors" ON instructors;
CREATE POLICY "admin_insert_instructors" ON instructors
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_instructors" ON instructors;
CREATE POLICY "admin_update_instructors" ON instructors
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_instructors" ON instructors;
CREATE POLICY "admin_delete_instructors" ON instructors
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 14. gallery_albums
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gallery_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_am text NOT NULL,
  description_en text,
  description_am text,
  cover_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE gallery_albums ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_albums" ON gallery_albums;
CREATE POLICY "public_read_albums" ON gallery_albums
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_albums" ON gallery_albums;
CREATE POLICY "admin_insert_albums" ON gallery_albums
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_albums" ON gallery_albums;
CREATE POLICY "admin_update_albums" ON gallery_albums
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_albums" ON gallery_albums;
CREATE POLICY "admin_delete_albums" ON gallery_albums
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 15. gallery_items
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid REFERENCES gallery_albums(id) ON DELETE SET NULL,
  type text NOT NULL DEFAULT 'image' CHECK (type IN ('image','video')),
  url text NOT NULL,
  title_en text,
  title_am text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_gallery_items" ON gallery_items;
CREATE POLICY "public_read_gallery_items" ON gallery_items
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_gallery_items" ON gallery_items;
CREATE POLICY "admin_insert_gallery_items" ON gallery_items
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_gallery_items" ON gallery_items;
CREATE POLICY "admin_update_gallery_items" ON gallery_items
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_gallery_items" ON gallery_items;
CREATE POLICY "admin_delete_gallery_items" ON gallery_items
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 16. news_articles
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'news' CHECK (type IN ('news','announcement','tip','event')),
  title_en text NOT NULL,
  title_am text NOT NULL,
  excerpt_en text NOT NULL,
  excerpt_am text NOT NULL,
  content_en text NOT NULL,
  content_am text NOT NULL,
  image_url text,
  author_en text NOT NULL DEFAULT 'Admin',
  author_am text NOT NULL DEFAULT 'አስተዳዳሪ',
  published boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  published_at timestamptz NOT NULL DEFAULT now(),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_news" ON news_articles;
CREATE POLICY "public_read_news" ON news_articles
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_news" ON news_articles;
CREATE POLICY "admin_insert_news" ON news_articles
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_news" ON news_articles;
CREATE POLICY "admin_update_news" ON news_articles
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_news" ON news_articles;
CREATE POLICY "admin_delete_news" ON news_articles
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 17. faqs
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_en text NOT NULL DEFAULT 'General',
  category_am text NOT NULL DEFAULT 'አጠቃላይ',
  question_en text NOT NULL,
  question_am text NOT NULL,
  answer_en text NOT NULL,
  answer_am text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_faqs" ON faqs;
CREATE POLICY "public_read_faqs" ON faqs
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_faqs" ON faqs;
CREATE POLICY "admin_insert_faqs" ON faqs
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_faqs" ON faqs;
CREATE POLICY "admin_update_faqs" ON faqs
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_faqs" ON faqs;
CREATE POLICY "admin_delete_faqs" ON faqs
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 18. branches
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_am text NOT NULL,
  region_en text NOT NULL,
  region_am text NOT NULL,
  city_en text NOT NULL,
  city_am text NOT NULL,
  subcity_en text,
  subcity_am text,
  woreda text,
  address_en text NOT NULL,
  address_am text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  office_hours_en text NOT NULL,
  office_hours_am text NOT NULL,
  maps_link text NOT NULL,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_branches" ON branches;
CREATE POLICY "public_read_branches" ON branches
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_branches" ON branches;
CREATE POLICY "admin_insert_branches" ON branches
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_branches" ON branches;
CREATE POLICY "admin_update_branches" ON branches
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_branches" ON branches;
CREATE POLICY "admin_delete_branches" ON branches
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 19. contact_submissions
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_insert_submissions" ON contact_submissions;
CREATE POLICY "public_insert_submissions" ON contact_submissions
  FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_read_submissions" ON contact_submissions;
CREATE POLICY "admin_read_submissions" ON contact_submissions
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "admin_update_submissions" ON contact_submissions;
CREATE POLICY "admin_update_submissions" ON contact_submissions
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_submissions" ON contact_submissions;
CREATE POLICY "admin_delete_submissions" ON contact_submissions
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 20. media_library
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media_library (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'image' CHECK (type IN ('image','video','pdf')),
  url text NOT NULL,
  name text NOT NULL,
  alt_en text,
  alt_am text,
  size_bytes bigint,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE media_library ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_media" ON media_library;
CREATE POLICY "public_read_media" ON media_library
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_media" ON media_library;
CREATE POLICY "admin_insert_media" ON media_library
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_media" ON media_library;
CREATE POLICY "admin_update_media" ON media_library
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_media" ON media_library;
CREATE POLICY "admin_delete_media" ON media_library
  FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------------------
-- 21. admin_profiles
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT 'Administrator',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admin_read_profiles" ON admin_profiles;
CREATE POLICY "admin_read_profiles" ON admin_profiles
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_own_profile" ON admin_profiles;
CREATE POLICY "admin_insert_own_profile" ON admin_profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "admin_update_own_profile" ON admin_profiles;
CREATE POLICY "admin_update_own_profile" ON admin_profiles
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "admin_delete_own_profile" ON admin_profiles;
CREATE POLICY "admin_delete_own_profile" ON admin_profiles
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_courses_sort ON courses(sort_order);
CREATE INDEX IF NOT EXISTS idx_instructors_sort ON instructors(sort_order);
CREATE INDEX IF NOT EXISTS idx_news_published ON news_articles(published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_faqs_sort ON faqs(sort_order);
CREATE INDEX IF NOT EXISTS idx_gallery_items_album ON gallery_items(album_id);
CREATE INDEX IF NOT EXISTS idx_branches_sort ON branches(sort_order);
CREATE INDEX IF NOT EXISTS idx_submissions_created ON contact_submissions(created_at DESC);
