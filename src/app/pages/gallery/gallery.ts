import { Component, HostListener, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  GALLERY_CATEGORIES,
  GALLERY_PHOTOS,
  GalleryCategory,
  GalleryPhoto,
} from '../../data/gallery.data';
import { I18n } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';

type GalleryLayoutMode = 'editorial' | 'grid';

@Component({
  selector: 'app-gallery',
  imports: [RouterLink, MOTION_DIRECTIVES],
  templateUrl: './gallery.html',
})
export class GalleryPage implements OnDestroy {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly l = this.i18n.l;

  protected readonly categories = GALLERY_CATEGORIES;
  protected readonly photos = GALLERY_PHOTOS;
  protected readonly heroPhoto = GALLERY_PHOTOS[0];

  protected readonly activeCategory = signal<GalleryCategory>('all');
  protected readonly layoutMode = signal<GalleryLayoutMode>('editorial');
  protected readonly activeIndex = signal<number | null>(null);
  protected readonly brokenImages = signal<Record<string, boolean>>({});

  protected readonly filteredPhotos = computed(() => {
    const cat = this.activeCategory();
    if (cat === 'all') return this.photos;
    return this.photos.filter((p) => p.category === cat);
  });

  protected readonly activePhoto = computed<GalleryPhoto | null>(() => {
    const idx = this.activeIndex();
    const list = this.filteredPhotos();
    if (idx === null || idx < 0 || idx >= list.length) return null;
    return list[idx];
  });

  protected readonly activeCounter = computed(() => {
    const idx = this.activeIndex();
    const total = this.filteredPhotos().length;
    if (idx === null || !total) return '';
    return `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  });

  protected categoryCount(cat: GalleryCategory): number {
    if (cat === 'all') return this.photos.length;
    return this.photos.filter((p) => p.category === cat).length;
  }

  protected setCategory(cat: GalleryCategory): void {
    this.activeCategory.set(cat);
    this.activeIndex.set(null);
  }

  protected setLayout(mode: GalleryLayoutMode): void {
    this.layoutMode.set(mode);
  }

  protected openLightbox(index: number): void {
    this.activeIndex.set(index);
    document.body.style.overflow = 'hidden';
  }

  protected closeLightbox(): void {
    this.activeIndex.set(null);
    document.body.style.overflow = '';
  }

  protected prevPhoto(): void {
    const list = this.filteredPhotos();
    const idx = this.activeIndex();
    if (idx === null || !list.length) return;
    this.activeIndex.set(idx <= 0 ? list.length - 1 : idx - 1);
  }

  protected nextPhoto(): void {
    const list = this.filteredPhotos();
    const idx = this.activeIndex();
    if (idx === null || !list.length) return;
    this.activeIndex.set((idx + 1) % list.length);
  }

  protected markBroken(id: string): void {
    this.brokenImages.update((prev) => ({ ...prev, [id]: true }));
  }

  protected formatIndex(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (this.activeIndex() === null) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prevPhoto();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextPhoto();
    }
  }
}
