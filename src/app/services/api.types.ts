import { LText } from '../i18n/i18n.service';

/** Réponses de l'API Laravel avec ?lang=all (textes bruts {fr, en}). */
export interface ActivityDto {
  id: number;
  type: 'excursion' | 'circuit';
  slug: string;
  name: LText;
  description: LText;
  place: LText | null;
  route: LText[] | null;
  tag: LText | null;
  duration: 'half' | 'full' | null;
  kind: 'terre' | 'mer' | null;
  days: number | null;
  image: string | null;
  gallery?: string[];
  price: number | null;
  private_price: number | null;
  price_note: LText | null;
  slots: string[];
  category: string | null;
  categories: string[];
  facts?: { label: LText; value: LText }[];
  highlights?: LText[];
  stops?: { title: LText; text: LText }[];
  included?: LText[];
  excluded?: LText[];
  notes?: LText[];
  bring?: LText[];
}

export interface CategoryDto {
  slug: string;
  label: LText;
  sort_order: number;
}

export interface Paginated<T> {
  data: T[];
  meta?: { current_page: number; last_page: number; total: number };
}

export interface BookingPayload {
  activity: string;
  formula: 'shared' | 'private';
  travel_date: string;
  slot: string | null;
  travellers: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  hotel: string;
  notes: string | null;
  locale: string;
  accept_terms: boolean;
}

export interface BookingResponse {
  reference: string;
  status: string;
  travel_date: string;
  slot: string | null;
  travellers: number;
  unit_price: number | null;
  total: number | null;
  currency: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  locale: string;
  consent: boolean;
  website: string;
}

export interface ContactSettings {
  address_lines: string[];
  map_query: string;
  map_link: string;
  phone_display: string;
  phone_href: string;
  email: string;
}
