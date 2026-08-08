'use client';

import {
  GraduationCap,
  Users,
  Award,
  CheckCircle2,
  Car,
  Clock,
  ShieldCheck,
  Banknote,
  MapPin,
  FileText,
  BookOpen,
  ClipboardCheck,
  BadgeCheck,
  Heart,
  Handshake,
  Star,
  Facebook,
  Instagram,
  Youtube,
  Link as LinkIcon,
  Send,
  type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  'graduation-cap': GraduationCap,
  users: Users,
  award: Award,
  'check-circle': CheckCircle2,
  'badge-check': BadgeCheck,
  car: Car,
  clock: Clock,
  'shield-check': ShieldCheck,
  banknote: Banknote,
  'map-pin': MapPin,
  'file-text': FileText,
  'book-open': BookOpen,
  'clipboard-check': ClipboardCheck,
  heart: Heart,
  handshake: Handshake,
  star: Star,
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  telegram: Send,
  tiktok: LinkIcon,
  link: LinkIcon,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = MAP[name] ?? LinkIcon;
  return <Cmp className={className} />;
}
