import { supabase } from './supabase/client';
import {
  SiteSettings,
  NavigationItem,
  SocialLink,
  HomepageContent,
  Statistic,
  WhyChooseUs,
  TrainingStep,
  Testimonial,
  AboutContent,
  CoreValue,
  AboutMedia,
  Course,
  Instructor,
  GalleryAlbum,
  GalleryItem,
  NewsArticle,
  Faq,
  Branch,
  MediaLibraryItem,
  Resource,
  CourseBatch,
  Enrollment,
} from './types';

/**
 * Client-side content fetch helpers. All use the anon-key client so public RLS
 * policies apply. Returns sensible defaults when rows are missing so the site
 * never renders blank.
 */

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
  return data as SiteSettings | null;
}

export async function getNavigation(): Promise<NavigationItem[]> {
  const { data } = await supabase
    .from('navigation_items')
    .select('*')
    .eq('visible', true)
    .order('sort_order', { ascending: true });
  return (data as NavigationItem[]) ?? [];
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  const { data } = await supabase
    .from('social_links')
    .select('*')
    .eq('visible', true)
    .order('sort_order', { ascending: true });
  return (data as SocialLink[]) ?? [];
}

export async function getHomepageContent(): Promise<HomepageContent | null> {
  const { data } = await supabase.from('homepage_content').select('*').eq('id', 1).maybeSingle();
  return data as HomepageContent | null;
}

export async function getStatistics(): Promise<Statistic[]> {
  const { data } = await supabase.from('statistics').select('*').order('sort_order', { ascending: true });
  return (data as Statistic[]) ?? [];
}

export async function getWhyChooseUs(): Promise<WhyChooseUs[]> {
  const { data } = await supabase.from('why_choose_us').select('*').order('sort_order', { ascending: true });
  return (data as WhyChooseUs[]) ?? [];
}

export async function getTrainingSteps(): Promise<TrainingStep[]> {
  const { data } = await supabase.from('training_steps').select('*').order('sort_order', { ascending: true });
  return (data as TrainingStep[]) ?? [];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const { data } = await supabase.from('testimonials').select('*').order('sort_order', { ascending: true });
  return (data as Testimonial[]) ?? [];
}

export async function getAboutContent(): Promise<AboutContent | null> {
  const { data } = await supabase.from('about_content').select('*').eq('id', 1).maybeSingle();
  return data as AboutContent | null;
}

export async function getCoreValues(): Promise<CoreValue[]> {
  const { data } = await supabase.from('core_values').select('*').order('sort_order', { ascending: true });
  return (data as CoreValue[]) ?? [];
}

export async function getAboutMedia(): Promise<AboutMedia[]> {
  const { data } = await supabase.from('about_media').select('*').order('sort_order', { ascending: true });
  return (data as AboutMedia[]) ?? [];
}

export async function getCourses(): Promise<Course[]> {
  const { data } = await supabase
    .from('courses')
    .select('*')
    .eq('visible', true)
    .order('sort_order', { ascending: true });
  return (data as Course[]) ?? [];
}

export async function getAllCourses(): Promise<Course[]> {
  const { data } = await supabase.from('courses').select('*').order('sort_order', { ascending: true });
  return (data as Course[]) ?? [];
}

export async function getCourseBatches(courseId: string): Promise<CourseBatch[]> {
  const { data } = await supabase
    .from('course_batches')
    .select('*')
    .eq('course_id', courseId)
    .eq('visible', true)
    .order('start_date', { ascending: true });
  return (data as CourseBatch[]) ?? [];
}

export async function submitEnrollment(payload: {
  course_id: string;
  batch_id: string;
  student_name: string;
  email: string;
  phone: string;
  notes?: string;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('enrollments').insert({
    course_id: payload.course_id,
    batch_id: payload.batch_id,
    student_name: payload.student_name,
    email: payload.email,
    phone: payload.phone,
    notes: payload.notes || null,
  });
  return { error: error ? error.message : null };
}

export async function getInstructors(): Promise<Instructor[]> {
  const { data } = await supabase
    .from('instructors')
    .select('*')
    .eq('visible', true)
    .order('sort_order', { ascending: true });
  return (data as Instructor[]) ?? [];
}

export async function getAllInstructors(): Promise<Instructor[]> {
  const { data } = await supabase.from('instructors').select('*').order('sort_order', { ascending: true });
  return (data as Instructor[]) ?? [];
}

export async function getGalleryAlbums(): Promise<GalleryAlbum[]> {
  const { data } = await supabase.from('gallery_albums').select('*').order('sort_order', { ascending: true });
  return (data as GalleryAlbum[]) ?? [];
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const { data } = await supabase.from('gallery_items').select('*').order('sort_order', { ascending: true });
  return (data as GalleryItem[]) ?? [];
}

export async function getNews(): Promise<NewsArticle[]> {
  const { data } = await supabase
    .from('news_articles')
    .select('*')
    .eq('published', true)
    .order('published_at', { ascending: false });
  return (data as NewsArticle[]) ?? [];
}

export async function getAllNews(): Promise<NewsArticle[]> {
  const { data } = await supabase.from('news_articles').select('*').order('published_at', { ascending: false });
  return (data as NewsArticle[]) ?? [];
}

export async function getFaqs(): Promise<Faq[]> {
  const { data } = await supabase.from('faqs').select('*').order('sort_order', { ascending: true });
  return (data as Faq[]) ?? [];
}

export async function getBranches(): Promise<Branch[]> {
  const { data } = await supabase
    .from('branches')
    .select('*')
    .eq('visible', true)
    .order('sort_order', { ascending: true });
  return (data as Branch[]) ?? [];
}

export async function getAllBranches(): Promise<Branch[]> {
  const { data } = await supabase.from('branches').select('*').order('sort_order', { ascending: true });
  return (data as Branch[]) ?? [];
}

export async function getResources(): Promise<Resource[]> {
  const { data } = await supabase
    .from('resources')
    .select('*')
    .eq('visible', true)
    .order('sort_order', { ascending: true });
  return (data as Resource[]) ?? [];
}

export async function getAllResources(): Promise<Resource[]> {
  const { data } = await supabase.from('resources').select('*').order('sort_order', { ascending: true });
  return (data as Resource[]) ?? [];
}

export async function getMediaLibrary(): Promise<MediaLibraryItem[]> {
  const { data } = await supabase.from('media_library').select('*').order('created_at', { ascending: false });
  return (data as MediaLibraryItem[]) ?? [];
}

export async function uploadMedia(file: File): Promise<{ url: string; error: string | null }> {
  const ext = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const path = `media/${fileName}`;
  const { error } = await supabase.storage.from('media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) return { url: '', error: error.message };
  const { data: pub } = supabase.storage.from('media').getPublicUrl(path);

  // Record the upload in the media library so it's browsable/reusable from
  // the admin Media Library page, regardless of which editor it was
  // uploaded from. Best-effort: a failure here shouldn't block the caller,
  // since the file itself uploaded successfully.
  const type: MediaLibraryItem['type'] = file.type.startsWith('image/')
    ? 'image'
    : file.type.startsWith('video/')
    ? 'video'
    : 'pdf';
  await supabase.from('media_library').insert({
    type,
    url: pub.publicUrl,
    name: file.name,
    size_bytes: file.size,
  });

  return { url: pub.publicUrl, error: null };
}
