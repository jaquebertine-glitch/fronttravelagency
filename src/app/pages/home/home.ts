import { AfterViewInit, Component, ElementRef, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import Swiper from 'swiper';
import { Autoplay, EffectCoverflow, EffectFade, Navigation, Pagination } from 'swiper/modules';
import { I18n, LText, T } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';
import { ApiService, toApiError } from '../../services/api.service';

interface Destination {
  name: LText;
  subtitle: LText;
  image: string;
}

interface Place {
  name: LText;
  zone: LText;
  type: LText;
  cat: string;
  image: string;
}

const pexels = (id: number, w = 1920): string => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

interface Slide {
  image: string;
  subtitle: LText;
  lines: LText[];
  cta: LText;
  link: string[];
  query?: Record<string, string>;
  fragment?: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, MOTION_DIRECTIVES],
  templateUrl: './home.html',
})
export class Home implements AfterViewInit, OnDestroy {
  protected readonly i18n = inject(I18n);
  private readonly api = inject(ApiService);
  protected readonly t = this.i18n.t;
  protected readonly l = this.i18n.l;

  private readonly swiperEl = viewChild.required<ElementRef<HTMLElement>>('discoverSwiper');
  private swiper?: Swiper;

  private readonly heroEl = viewChild.required<ElementRef<HTMLElement>>('heroSwiper');
  private readonly heroPrev = viewChild.required<ElementRef<HTMLElement>>('heroPrev');
  private readonly heroNext = viewChild.required<ElementRef<HTMLElement>>('heroNext');
  private readonly heroPag = viewChild.required<ElementRef<HTMLElement>>('heroPag');
  private readonly heroBar = viewChild.required<ElementRef<HTMLElement>>('heroBar');
  private hero?: Swiper;

  protected readonly activeIndex = signal(0);

  protected nextDestination(): void {
    this.activeIndex.update((i) => (i + 1) % this.destinations.length);
  }
  protected prevDestination(): void {
    this.activeIndex.update((i) => (i - 1 + this.destinations.length) % this.destinations.length);
  }
  protected setDestination(index: number): void {
    this.activeIndex.set(index);
  }

  /** Diapositives du hero (la ligne en gras est la deuxième) */
  protected readonly slides: Slide[] = [
    {
      image: pexels(7744992),
      subtitle: T('Évasion sur mesure à l’île Maurice', 'Tailor-made escapes in Mauritius'),
      lines: [T('Vivez', 'Experience'), T('L’île Maurice', 'Mauritius'), T('d’exception', 'at its finest')],
      cta: T('Découvrir nos offres', 'Explore our tours'),
      link: ['/excursions'],
    },
    {
      image: pexels(7450260),
      subtitle: T('Instant magique à l’aube', 'Magical sunrise encounter'),
      lines: [T('Nagez avec', 'Swim with'), T('les dauphins', 'wild dolphins'), T('en liberté', 'at sunrise')],
      cta: T('Réserver cette sortie', 'Book this trip'),
      link: ['/excursions'],
      query: { cat: 'dauphins' },
    },
    {
      image: pexels(7450373),
      subtitle: T('Journée lagon & farniente', 'Lagoon cruise & island bliss'),
      lines: [T('Cap sur', 'Sail to'), T('l’Île aux Cerfs', 'Île aux Cerfs'), T('en catamaran', 'by catamaran')],
      cta: T('Voir les croisières', 'See the cruises'),
      link: ['/excursions'],
      query: { cat: 'ile-aux-cerfs' },
    },
    {
      image: pexels(7836851),
      subtitle: T('Panoramas & culture créole', 'Scenic peaks & Creole heritage'),
      lines: [T('Explorez', 'Explore'), T('le Sud-Ouest', 'the untamed'), T('authentique', 'South-West')],
      cta: T('Découvrir les circuits', 'Explore tours'),
      link: ['/circuits'],
    },
  ];

  private readonly videoEl = viewChild.required<ElementRef<HTMLVideoElement>>('videoFile');
  protected readonly playing = signal(false);

  protected readonly socials = [
    { icon: 'ri-facebook-box-fill', label: 'Facebook', href: 'https://facebook.com/' },
    { icon: 'ri-instagram-fill', label: 'Instagram', href: 'https://instagram.com/' },
    { icon: 'ri-twitter-fill', label: 'Twitter', href: 'https://twitter.com/' },
  ];

  protected readonly destinations: Destination[] = [
    { name: T('Tamarin Bay', 'Tamarin Bay'), subtitle: T('Dauphins au lever du jour', 'Sunrise dolphin swimming'), image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=700' },
    { name: T('Île aux Cerfs', 'Île aux Cerfs'), subtitle: T('Catamaran, BBQ & lagon', 'Catamaran, BBQ & lagoon'), image: 'https://images.pexels.com/photos/7450373/pexels-photo-7450373.jpeg?auto=compress&cs=tinysrgb&w=700' },
    { name: T('Chamarel', 'Chamarel'), subtitle: T('Terres des 7 Couleurs', '7-Coloured Earth'), image: 'https://images.unsplash.com/flagged/photo-1587843734892-d18f1e98e17b?auto=format&fit=crop&q=70&w=1200' },
    { name: T('Le Morne', 'Le Morne'), subtitle: T('Ascension UNESCO', 'UNESCO summit hike'), image: 'https://images.pexels.com/photos/7836849/pexels-photo-7836849.jpeg?auto=compress&cs=tinysrgb&w=700' },
    { name: T('Port-Louis', 'Port Louis'), subtitle: T('Saveurs & patrimoine', 'Flavours & heritage'), image: 'https://images.pexels.com/photos/7836850/pexels-photo-7836850.jpeg?auto=compress&cs=tinysrgb&w=700' },
  ];

  protected readonly stats = [
    { value: '8', label: [T('Catégories', 'Signature'), T('d’expériences', 'experiences')] },
    { value: '12', label: [T('Excursions', 'Curated'), T('sur mesure', 'day trips')] },
    { value: '3', label: [T('Véhicules', 'Comfort'), T('tout confort', 'vehicles')] },
  ];

  protected readonly places: Place[] = [
    { name: T('Excursions terrestres', 'Land excursions'), zone: T('Sud-ouest & sites phares', 'South-West & iconic sites'), type: T('Terre', 'Land'), cat: 'terrestres', image: 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { name: T('Excursions en mer', 'Sea excursions'), zone: T('Lagons & îlots paradisiaques', 'Lagoons & paradise islets'), type: T('Mer', 'Sea'), cat: 'en-mer', image: 'https://images.pexels.com/photos/7836849/pexels-photo-7836849.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { name: T('Activités exclusives', 'Exclusive activities'), zone: T('Expériences privées sur mesure', 'Private tailor-made trips'), type: T('Exclusif', 'Exclusive'), cat: 'exclusives', image: 'https://images.pexels.com/photos/7450373/pexels-photo-7450373.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { name: T('Nage avec les dauphins', 'Swimming with dolphins'), zone: T('Tamarin Bay · Sortie matinale', 'Tamarin Bay · Morning trip'), type: T('Mer', 'Sea'), cat: 'dauphins', image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { name: T('Observation des baleines', 'Whale watching'), zone: T('Côte ouest · En pleine mer', 'West coast · Open ocean'), type: T('Mer', 'Sea'), cat: 'baleines', image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { name: T('Île aux Cerfs', 'Île aux Cerfs'), zone: T('Côte est · Catamaran ou bateau', 'East coast · Catamaran or boat'), type: T('Mer', 'Sea'), cat: 'ile-aux-cerfs', image: 'https://images.pexels.com/photos/7450373/pexels-photo-7450373.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { name: T('Tortues géantes', 'Giant turtles'), zone: T('Parcs naturels & îlots', 'Nature parks & islets'), type: T('Terre', 'Land'), cat: 'tortues', image: 'https://images.pexels.com/photos/7836850/pexels-photo-7836850.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { name: T('Randonnée', 'Hiking'), zone: T('Sommets, cascades & forêts', 'Peaks, waterfalls & forests'), type: T('Terre', 'Land'), cat: 'randonnee', image: 'https://images.unsplash.com/flagged/photo-1587843734892-d18f1e98e17b?auto=format&fit=crop&q=70&w=800' },
  ];

  protected readonly sponsors = ['airbnb', 'amazon', 'shopify', 'paypal', 'slack'];

  protected readonly email = signal('');
  /** '' | 'ok' | 'err' : le texte affiché dépend de la langue */
  protected readonly status = signal<'' | 'ok' | 'err' | 'fail'>('');
  protected readonly sending = signal(false);

  ngAfterViewInit(): void {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bar = this.heroBar().nativeElement;
    this.hero = new Swiper(this.heroEl().nativeElement, {
      modules: [EffectFade, Autoplay, Navigation, Pagination],
      loop: true,
      speed: 1200,
      effect: 'fade',
      fadeEffect: { crossFade: true },
      autoplay: reduceMotion ? false : { delay: 6500, disableOnInteraction: false },
      navigation: { prevEl: this.heroPrev().nativeElement, nextEl: this.heroNext().nativeElement },
      pagination: { el: this.heroPag().nativeElement, clickable: true },
      on: {
        autoplayTimeLeft: (_swiper, _time, progress) => {
          bar.style.transform = `scaleX(${1 - progress})`;
        },
      },
    });

    this.swiper = new Swiper(this.swiperEl().nativeElement, {
      modules: [EffectCoverflow],
      loop: true,
      spaceBetween: 32,
      grabCursor: true,
      centeredSlides: true,
      slidesPerView: 'auto',
      effect: 'coverflow',
      coverflowEffect: { rotate: 0 },
    });
  }

  ngOnDestroy(): void {
    this.swiper?.destroy();
    this.hero?.destroy();
  }

  protected toggleVideo(): void {
    const video = this.videoEl().nativeElement;
    if (video.paused) {
      void video.play();
      this.playing.set(true);
    } else {
      video.pause();
      this.playing.set(false);
    }
  }

  protected onEmailInput(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
    this.status.set('');
  }

  protected subscribe(event: Event): void {
    event.preventDefault();
    const email = this.email().trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!valid) {
      this.status.set('err');
      return;
    }
    if (this.sending()) return;

    this.sending.set(true);
    this.api.subscribe(email, this.i18n.lang()).subscribe({
      next: () => {
        this.sending.set(false);
        this.status.set('ok');
        this.email.set('');
      },
      error: (error) => {
        this.sending.set(false);
        this.status.set(toApiError(error).status === 422 ? 'err' : 'fail');
      },
    });
  }
}
