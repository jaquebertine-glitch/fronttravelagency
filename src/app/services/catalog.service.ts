import { Injectable, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CATEGORIES,
  CIRCUITS,
  Category,
  Circuit,
  Duration,
  EXCURSIONS,
  Excursion,
  ExcursionKind,
} from '../data/tours.data';
import { ApiService } from './api.service';
import { ActivityDto } from './api.types';

/**
 * Catalogue du site : catégories, excursions et circuits.
 * Chargé depuis l'API Laravel ; tant que la réponse n'est pas arrivée (ou si l'API est
 * injoignable et que `useStaticFallback` est actif), on affiche les données statiques.
 */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly api = inject(ApiService);

  readonly categories = signal<Category[]>(environment.useStaticFallback ? CATEGORIES : []);
  readonly excursions = signal<Excursion[]>(environment.useStaticFallback ? EXCURSIONS : []);
  readonly circuits = signal<Circuit[]>(environment.useStaticFallback ? CIRCUITS : []);

  /** D'où viennent les données affichées */
  readonly source = signal<'static' | 'api'>('static');
  readonly loading = signal(true);
  readonly failed = signal(false);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.failed.set(false);

    forkJoin({ categories: this.api.categories(), activities: this.api.activities() }).subscribe({
      next: ({ categories, activities }) => {
        this.categories.set(categories.map((c) => ({ slug: c.slug, label: c.label })));
        this.excursions.set(activities.filter((a) => a.type === 'excursion').map(toExcursion));
        this.circuits.set(activities.filter((a) => a.type === 'circuit').map(toCircuit));
        this.source.set('api');
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }
}

/** Fiche API → modèle d'excursion utilisé par les pages. */
function toExcursion(dto: ActivityDto): Excursion {
  const category = dto.category ?? '';

  return {
    slug: dto.slug,
    name: dto.name,
    description: dto.description,
    place: dto.place ?? { fr: '', en: '' },
    duration: (dto.duration ?? 'half') as Duration,
    category,
    also: dto.categories.filter((c) => c !== category),
    kind: (dto.kind ?? 'terre') as ExcursionKind,
    image: dto.image ?? '',
    price: dto.price ?? undefined,
    private: dto.private_price ?? undefined,
    priceNote: dto.price_note ?? undefined,
    slots: dto.slots?.length ? dto.slots : undefined,
    facts: dto.facts ?? [],
    highlights: dto.highlights ?? [],
    stops: dto.stops ?? [],
    included: dto.included ?? [],
    excluded: dto.excluded ?? [],
    notes: dto.notes ?? [],
    bring: dto.bring ?? [],
  };
}

/** Fiche API → modèle de circuit. */
function toCircuit(dto: ActivityDto): Circuit {
  return {
    slug: dto.slug,
    name: dto.name,
    description: dto.description,
    route: dto.route ?? [],
    days: dto.days ?? 1,
    tag: dto.tag ?? { fr: '', en: '' },
    image: dto.image ?? '',
    gallery: dto.gallery?.length ? dto.gallery : dto.image ? [dto.image] : [],
    price: dto.price ?? undefined,
    priceNote: dto.price_note ?? undefined,
    facts: dto.facts ?? [],
    highlights: dto.highlights ?? [],
    itinerary: dto.stops ?? [],
    included: dto.included ?? [],
    notIncluded: dto.excluded ?? [],
    notes: dto.notes ?? [],
  };
}
