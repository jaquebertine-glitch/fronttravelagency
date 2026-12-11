import { Injectable, signal } from '@angular/core';

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

const CONSENT_KEY = 'lh_cookie_consent';

function readStoredConsent(): CookiePreferences | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    if (raw === 'accepted') {
      return {
        essential: true,
        preferences: true,
        analytics: true,
        updatedAt: new Date().toISOString(),
      };
    }
    if (raw === 'essential') {
      return {
        essential: true,
        preferences: false,
        analytics: false,
        updatedAt: new Date().toISOString(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.preferences === 'boolean' && typeof parsed.analytics === 'boolean') {
      return {
        essential: true,
        preferences: parsed.preferences,
        analytics: parsed.analytics,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredConsent(prefs: CookiePreferences): void {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(prefs));
  } catch {
    /* stockage indisponible */
  }
}

@Injectable({ providedIn: 'root' })
export class CookieConsentService {
  private readonly initial = readStoredConsent();

  readonly visible = signal(this.initial === null);
  readonly customizing = signal(false);
  readonly preferences = signal(this.initial?.preferences ?? true);
  readonly analytics = signal(this.initial?.analytics ?? false);

  open(withPreferences = false): void {
    const stored = readStoredConsent();
    if (stored) {
      this.preferences.set(stored.preferences);
      this.analytics.set(stored.analytics);
    }
    this.customizing.set(withPreferences);
    this.visible.set(true);
  }

  toggleCustomizing(): void {
    this.customizing.update((v) => !v);
  }

  togglePref(): void {
    this.preferences.update((v) => !v);
  }

  toggleAnalytics(): void {
    this.analytics.update((v) => !v);
  }

  acceptAll(): void {
    this.preferences.set(true);
    this.analytics.set(true);
    this.persist(true, true);
  }

  acceptEssential(): void {
    this.preferences.set(false);
    this.analytics.set(false);
    this.persist(false, false);
  }

  saveSelection(): void {
    this.persist(this.preferences(), this.analytics());
  }

  private persist(preferences: boolean, analytics: boolean): void {
    writeStoredConsent({
      essential: true,
      preferences,
      analytics,
      updatedAt: new Date().toISOString(),
    });
    this.customizing.set(false);
    this.visible.set(false);
  }
}
