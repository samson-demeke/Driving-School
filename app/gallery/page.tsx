'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { X, Play, Video } from 'lucide-react';
import { GalleryAlbum, GalleryItem } from '@/lib/types';
import { L } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { getGalleryAlbums, getGalleryItems } from '@/lib/content';
import { PublicShell } from '@/components/public-shell';
import { PageHero, Spinner } from '@/components/section';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

export default function GalleryPage() {
  const { lang } = useLanguage();
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAlbum, setActiveAlbum] = useState<string>('all');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  useEffect(() => {
    Promise.all([getGalleryAlbums(), getGalleryItems()]).then(([a, it]) => {
      setAlbums(a);
      setItems(it);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (lightbox) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setLightbox(null);
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    }
  }, [lightbox]);

  if (loading) {
    return (
      <PublicShell>
        <Spinner className="min-h-[60vh]" />
      </PublicShell>
    );
  }

  const filtered = activeAlbum === 'all' ? items : items.filter((it) => it.album_id === activeAlbum);

  return (
    <PublicShell>
      <PageHero
        title={lang === 'am' ? 'ማዕከለ-ስዕላት' : 'Gallery'}
        subtitle={lang === 'am' ? 'የማሰልጠን እንቅስቃሴዎች፣ ምርቃት እና መገልገያዎችን ይመልከቱ።' : 'Explore our training activities, graduations, and facilities.'}
      />

      <section className="py-20 lg:py-28">
        <div className="container-wide">
          {albums.length > 0 && (
            <Tabs value={activeAlbum} onValueChange={setActiveAlbum} className="mb-10">
              <TabsList className="flex-wrap justify-center h-auto gap-1 bg-muted/50 p-1">
                <TabsTrigger value="all" className="rounded-md">
                  {lang === 'am' ? 'ሁሉም' : 'All'}
                </TabsTrigger>
                {albums.map((a) => (
                  <TabsTrigger key={a.id} value={a.id} className="rounded-md">
                    {L(a.name_en, a.name_am, lang)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}

          {filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-20">
              {lang === 'am' ? 'ምንም ምስል የለም።' : 'No items yet.'}
            </p>
          ) : (
            <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
              {filtered.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => setLightbox(item)}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-border animate-fade-in"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="relative aspect-[4/3] bg-muted">
                    {item.type === 'video' ? (
                      <>
                        <video src={item.url} className="h-full w-full object-cover" muted preload="metadata" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-primary">
                            <Play className="h-6 w-6 fill-current" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <Image
                        src={item.url}
                        alt={L(item.title_en, item.title_am, lang) || 'Gallery'}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width:640px) 100vw, 33vw"
                      />
                    )}
                  </div>
                  {(item.title_en || item.title_am) && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left opacity-0 transition-opacity group-hover:opacity-100">
                      <p className="text-sm font-medium text-white">{L(item.title_en, item.title_am, lang)}</p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {lightbox && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 animate-fade-in"
          onClick={() => setLightbox(null)}
        >
          <button className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
          <div className="relative max-h-[85vh] max-w-4xl overflow-hidden rounded-2xl" onClick={(e) => e.stopPropagation()}>
            {lightbox.type === 'video' ? (
              <video src={lightbox.url} controls autoPlay className="max-h-[85vh] w-full" />
            ) : (
              <Image src={lightbox.url} alt={L(lightbox.title_en, lightbox.title_am, lang) || 'Gallery'} width={1200} height={800} className="max-h-[85vh] w-full object-contain" />
            )}
            {(lightbox.title_en || lightbox.title_am) && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <p className="text-white">{L(lightbox.title_en, lightbox.title_am, lang)}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </PublicShell>
  );
}
