import { LText } from '../i18n/i18n.service';

export interface Page<T> {
  items: T[];
  page: number;
  lastPage: number;
  total: number;
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface AdminBooking {
  id: number;
  reference: string;
  status: BookingStatus;
  activity: { slug: string; type: 'excursion' | 'circuit'; name: string };
  formula: 'shared' | 'private';
  travel_date: string;
  slot: string | null;
  travellers: number;
  unit_price: number | null;
  total: number | null;
  currency: string;
  customer: { first_name: string; last_name: string; email: string; phone: string; hotel: string };
  notes: string | null;
  locale: string;
  admin_note: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  ip: string | null;
  created_at: string;
}

export interface AdminDashboard {
  bookings: { total: number; pending: number; confirmed: number; cancelled: number; completed: number; upcoming: number };
  revenue_confirmed: number;
  messages_new: number;
  subscribers_active: number;
  activities: { active: number; inactive: number };
  recent_bookings: AdminBooking[];
}

export interface AdminCategory {
  id: number;
  slug: string;
  label: LText;
  sort_order: number;
  activities_count?: number;
}

export interface AdminActivity {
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
  gallery: string[] | null;
  price: number | null;
  private_price: number | null;
  price_note: LText | null;
  slots: string[] | null;
  facts: { label: LText; value: LText }[] | null;
  highlights: LText[] | null;
  stops: { title: LText; text: LText }[] | null;
  included: LText[] | null;
  excluded: LText[] | null;
  notes: LText[] | null;
  bring: LText[] | null;
  is_active: boolean;
  sort_order: number;
  primary_category: string | null;
  categories: string[];
  bookings_count?: number;
}

export interface AdminMessage {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: 'info' | 'booking' | 'custom' | 'other';
  message: string;
  locale: string;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export interface AdminSubscriber {
  id: number;
  email: string;
  locale: string;
  subscribed_at: string;
  unsubscribed_at: string | null;
}

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  cancelled: 'Annulée',
  completed: 'Terminée',
};

export const SUBJECT_LABELS: Record<AdminMessage['subject'], string> = {
  info: 'Demande d’information',
  booking: 'Réservation',
  custom: 'Circuit sur mesure',
  other: 'Autre',
};

export const MESSAGE_STATUS_LABELS: Record<AdminMessage['status'], string> = {
  new: 'Nouveau',
  read: 'Lu',
  replied: 'Répondu',
};
