export type Language = 'en' | 'am';

export interface SiteSettings {
  id: number;
  school_name_en: string;
  school_name_am: string;
  logo_url: string | null;
  favicon_url: string | null;
  site_title_en: string;
  site_title_am: string;
  meta_description_en: string;
  meta_description_am: string;
  footer_text_en: string;
  footer_text_am: string;
  copyright_en: string;
  copyright_am: string;
  primary_phone: string;
  secondary_phone: string | null;
  primary_email: string;
  secondary_email: string | null;
  office_hours_en: string;
  office_hours_am: string;
  address_en: string;
  address_am: string;
  maps_embed_url: string;
  updated_at: string;
}

export interface NavigationItem {
  id: string;
  label_en: string;
  label_am: string;
  url: string;
  sort_order: number;
  visible: boolean;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
  sort_order: number;
  visible: boolean;
}

export interface HomepageContent {
  id: number;
  hero_title_en: string;
  hero_title_am: string;
  hero_subtitle_en: string;
  hero_subtitle_am: string;
  hero_image_url: string | null;
  hero_video_url: string | null;
  hero_button1_text_en: string;
  hero_button1_text_am: string;
  hero_button1_url: string;
  hero_button2_text_en: string;
  hero_button2_text_am: string;
  hero_button2_url: string;
  welcome_title_en: string;
  welcome_title_am: string;
  welcome_body_en: string;
  welcome_body_am: string;
  welcome_image_url: string | null;
  process_title_en: string;
  process_title_am: string;
  process_subtitle_en: string;
  process_subtitle_am: string;
  cta_title_en: string;
  cta_title_am: string;
  cta_subtitle_en: string;
  cta_subtitle_am: string;
  cta_button_text_en: string;
  cta_button_text_am: string;
  cta_button_url: string;
  show_statistics: boolean;
  show_why_choose_us: boolean;
  show_training_process: boolean;
  show_testimonials: boolean;
  show_instructors: boolean;
  show_news: boolean;
  updated_at: string;
}

export interface Statistic {
  id: string;
  value_en: string;
  value_am: string;
  label_en: string;
  label_am: string;
  icon: string;
  sort_order: number;
}

export interface WhyChooseUs {
  id: string;
  icon: string;
  title_en: string;
  title_am: string;
  description_en: string;
  description_am: string;
  sort_order: number;
}

export interface TrainingStep {
  id: string;
  step_number: number;
  icon: string;
  title_en: string;
  title_am: string;
  description_en: string;
  description_am: string;
  sort_order: number;
}

export interface Testimonial {
  id: string;
  student_name_en: string;
  student_name_am: string;
  quote_en: string;
  quote_am: string;
  rating: number;
  photo_url: string | null;
  location_en: string | null;
  location_am: string | null;
  sort_order: number;
}

export interface AboutContent {
  id: number;
  history_title_en: string;
  history_title_am: string;
  history_en: string;
  history_am: string;
  history_image_url: string | null;
  mission_title_en: string;
  mission_title_am: string;
  mission_en: string;
  mission_am: string;
  vision_title_en: string;
  vision_title_am: string;
  vision_en: string;
  vision_am: string;
  why_title_en: string;
  why_title_am: string;
  why_en: string;
  why_am: string;
  experience_title_en: string;
  experience_title_am: string;
  experience_en: string;
  experience_am: string;
  experience_image_url: string | null;
  updated_at: string;
}

export interface CoreValue {
  id: string;
  icon: string;
  title_en: string;
  title_am: string;
  description_en: string;
  description_am: string;
  sort_order: number;
}

export interface AboutMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  caption_en: string | null;
  caption_am: string | null;
  sort_order: number;
}

export interface Course {
  id: string;
  name_en: string;
  name_am: string;
  description_en: string;
  description_am: string;
  duration_en: string;
  duration_am: string;
  price_en: string;
  price_am: string;
  requirements_en: string;
  requirements_am: string;
  schedule_en: string;
  schedule_am: string;
  image_url: string | null;
  featured: boolean;
  visible: boolean;
  sort_order: number;
}

export interface CourseBatch {
  id: string;
  course_id: string;
  name_en: string;
  name_am: string;
  start_date: string;
  end_date: string | null;
  schedule_en: string;
  schedule_am: string;
  capacity: number | null;
  status: 'open' | 'full' | 'closed' | 'completed';
  sort_order: number;
  visible: boolean;
  created_at: string;
}

export interface Enrollment {
  id: string;
  course_id: string;
  batch_id: string;
  student_name: string;
  email: string;
  phone: string;
  notes: string | null;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
}

export interface Instructor {
  id: string;
  photo_url: string | null;
  name_en: string;
  name_am: string;
  position_en: string;
  position_am: string;
  experience_en: string;
  experience_am: string;
  bio_en: string;
  bio_am: string;
  sort_order: number;
  visible: boolean;
}

export interface GalleryAlbum {
  id: string;
  name_en: string;
  name_am: string;
  description_en: string | null;
  description_am: string | null;
  cover_url: string | null;
  sort_order: number;
}

export interface GalleryItem {
  id: string;
  album_id: string | null;
  type: 'image' | 'video';
  url: string;
  title_en: string | null;
  title_am: string | null;
  sort_order: number;
}

export interface NewsArticle {
  id: string;
  type: 'news' | 'announcement' | 'tip' | 'event';
  title_en: string;
  title_am: string;
  excerpt_en: string;
  excerpt_am: string;
  content_en: string;
  content_am: string;
  image_url: string | null;
  author_en: string;
  author_am: string;
  published: boolean;
  featured: boolean;
  published_at: string;
  sort_order: number;
}

export interface Faq {
  id: string;
  category_en: string;
  category_am: string;
  question_en: string;
  question_am: string;
  answer_en: string;
  answer_am: string;
  sort_order: number;
}

export interface Branch {
  id: string;
  name_en: string;
  name_am: string;
  region_en: string;
  region_am: string;
  city_en: string;
  city_am: string;
  subcity_en: string | null;
  subcity_am: string | null;
  woreda: string | null;
  address_en: string;
  address_am: string;
  phone: string;
  email: string;
  office_hours_en: string;
  office_hours_am: string;
  maps_link: string;
  image_url: string | null;
  sort_order: number;
  visible: boolean;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  read: boolean;
  created_at: string;
}

export interface Resource {
  id: string;
  title_en: string;
  title_am: string;
  description_en: string;
  description_am: string;
  file_url: string;
  file_size_bytes: number | null;
  icon: string;
  sort_order: number;
  visible: boolean;
  created_at: string;
}

export interface MediaLibraryItem {
  id: string;
  type: 'image' | 'video' | 'pdf';
  url: string;
  name: string;
  alt_en: string | null;
  alt_am: string | null;
  size_bytes: number | null;
  sort_order: number;
}

export interface AdminProfile {
  id: string;
  user_id: string;
  full_name: string;
  created_at: string;
}
