import { AfterViewInit, Component, ElementRef, OnDestroy, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import Swiper from 'swiper';
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules';
import { I18n, LText, T } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';
import { ApiService, toApiError } from '../../services/api.service';

interface Destination {
  name: LText;
  subtitle: LText;
  cat: string;
  image: string;
}

interface Place {
  name: LText;
  zone: LText;
  type: LText;
  cat: string;
  image: string;
}

interface Slide {
  image: string;
  subtitle: LText;
  lines: LText[];
  cta: LText;
  link: string[];
  query?: Record<string, string>;
  fragment?: string;
}

const IMG = {
  heroLagoon: 'assets/images/hero_mauritius_lagoon_1796757584608.jpg',
  catamaran: 'assets/images/banner_catamaran_parallax_1796757584596.jpg',
  peaks: 'assets/images/banner_south_west_peaks_1796757585634.jpg',
  sunset: 'assets/images/banner_sunset_coast_1796757586373.jpg',
  dolphins: 'assets/images/exp_dolphins_tamarin_1796757585929.jpg',
  ileAuxCerfs: 'assets/images/exp_ile_aux_cerfs_1796757587055.jpg',
} as const;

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

  protected readonly img = IMG;

  private readonly swiperEl = viewChild.required<ElementRef<HTMLElement>>('discoverSwiper');
  private readonly discoverPrev = viewChild.required<ElementRef<HTMLElement>>('discoverPrev');
  private readonly discoverNext = viewChild.required<ElementRef<HTMLElement>>('discoverNext');
  private swiper?: Swiper;

  private readonly heroEl = viewChild.required<ElementRef<HTMLElement>>('heroSwiper');
  private readonly heroPrev = viewChild.required<ElementRef<HTMLElement>>('heroPrev');
  private readonly heroNext = viewChild.required<ElementRef<HTMLElement>>('heroNext');
  private readonly heroPag = viewChild.required<ElementRef<HTMLElement>>('heroPag');
  private readonly heroBar = viewChild.required<ElementRef<HTMLElement>>('heroBar');
  private hero?: Swiper;

  protected readonly activeIndex = signal(0);
  protected readonly slideCounter = computed(() => {
    const cur = String(this.activeIndex() + 1).padStart(2, '0');
    const total = String(this.slides.length).padStart(2, '0');
    return `${cur} / ${total}`;
  });

  protected readonly slides: Slide[] = [
    {
      image: IMG.heroLagoon,
      subtitle: T('Évasion sur mesure à l’île Maurice', 'Tailor-made escapes in Mauritius'),
      lines: [T('Vivez', 'Experience'), T('L’île Maurice', 'Mauritius'), T('d’exception', 'at its finest')],
      cta: T('Découvrir nos offres', 'Explore our tours'),
      link: ['/excursions'],
    },
    {
      image: IMG.dolphins,
      subtitle: T('Instant magique à l’aube', 'Magical sunrise encounter'),
      lines: [T('Nagez avec', 'Swim with'), T('les dauphins', 'wild dolphins'), T('en liberté', 'at sunrise')],
      cta: T('Réserver cette sortie', 'Book this trip'),
      link: ['/excursions'],
      query: { cat: 'dauphins' },
    },
    {
      image: IMG.catamaran,
      subtitle: T('Journée lagon & farniente', 'Lagoon cruise & island bliss'),
      lines: [T('Cap sur', 'Sail to'), T('l’Île aux Cerfs', 'Île aux Cerfs'), T('en catamaran', 'by catamaran')],
      cta: T('Voir les croisières', 'See the cruises'),
      link: ['/excursions'],
      query: { cat: 'ile-aux-cerfs' },
    },
    {
      image: IMG.peaks,
      subtitle: T('Panoramas & culture créole', 'Scenic peaks & Creole heritage'),
      lines: [T('Explorez', 'Explore'), T('le Sud-Ouest', 'the untamed'), T('authentique', 'South-West')],
      cta: T('Découvrir les circuits', 'Explore tours'),
      link: ['/circuits'],
    },
  ];

  protected readonly pillars = [
    { num: '01.', titleKey: 'about.p1.title', descKey: 'about.p1.desc' },
    { num: '02.', titleKey: 'about.p2.title', descKey: 'about.p2.desc' },
    { num: '03.', titleKey: 'about.p3.title', descKey: 'about.p3.desc' },
  ];

  private readonly videoEl = viewChild.required<ElementRef<HTMLVideoElement>>('videoFile');
  protected readonly playing = signal(false);

  protected readonly socials = [
    { icon: 'ri-facebook-box-fill', label: 'Facebook', href: 'https://facebook.com/' },
    { icon: 'ri-instagram-fill', label: 'Instagram', href: 'https://instagram.com/' },
    { icon: 'ri-twitter-fill', label: 'Twitter', href: 'https://twitter.com/' },
  ];

  protected readonly destinations: Destination[] = [
    { name: T('Tamarin Bay', 'Tamarin Bay'), subtitle: T('Dauphins au lever du jour', 'Sunrise dolphin swimming'), cat: 'dauphins', image: IMG.dolphins },
    { name: T('Île aux Cerfs', 'Île aux Cerfs'), subtitle: T('Catamaran, BBQ & lagon', 'Catamaran, BBQ & lagoon'), cat: 'ile-aux-cerfs', image: IMG.ileAuxCerfs },
    { name: T('Chamarel', 'Chamarel'), subtitle: T('Terres des 7 Couleurs & cascades', '7-Coloured Earth & waterfalls'), cat: 'terrestres', image: IMG.peaks },
    { name: T('Le Morne', 'Le Morne'), subtitle: T('Lagon & sommet UNESCO', 'Lagoon & UNESCO summit'), cat: 'randonnee', image: IMG.heroLagoon },
    { name: T('Côte Ouest', 'West Coast'), subtitle: T('Croisières & couchers de soleil', 'Cruises & golden sunsets'), cat: 'en-mer', image: IMG.sunset },
  ];

  protected readonly stats = [
    { value: '8', label: [T('Catégories', 'Signature'), T('d’expériences', 'experiences')] },
    { value: '12', label: [T('Excursions', 'Curated'), T('sur mesure', 'day trips')] },
    { value: '3', label: [T('Véhicules', 'Comfort'), T('tout confort', 'vehicles')] },
  ];

  protected readonly places: Place[] = [
    { name: T('Excursions terrestres', 'Land excursions'), zone: T('Sud-ouest & sites phares', 'South-West & iconic sites'), type: T('Terre', 'Land'), cat: 'terrestres', image: IMG.peaks },
    { name: T('Excursions en mer', 'Sea excursions'), zone: T('Lagons & îlots paradisiaques', 'Lagoons & paradise islets'), type: T('Mer', 'Sea'), cat: 'en-mer', image: IMG.catamaran },
    { name: T('Activités exclusives', 'Exclusive activities'), zone: T('Expériences privées sur mesure', 'Private tailor-made trips'), type: T('Exclusif', 'Exclusive'), cat: 'exclusives', image: IMG.sunset },
    { name: T('Nage avec les dauphins', 'Swimming with dolphins'), zone: T('Tamarin Bay · Sortie matinale', 'Tamarin Bay · Morning trip'), type: T('Mer', 'Sea'), cat: 'dauphins', image: IMG.dolphins },
    { name: T('Observation des baleines', 'Whale watching'), zone: T('Côte ouest · En pleine mer', 'West coast · Open ocean'), type: T('Mer', 'Sea'), cat: 'baleines', image: IMG.heroLagoon },
    { name: T('Île aux Cerfs', 'Île aux Cerfs'), zone: T('Côte est · Catamaran ou bateau', 'East coast · Catamaran or boat'), type: T('Mer', 'Sea'), cat: 'ile-aux-cerfs', image: IMG.ileAuxCerfs },
    { name: T('Tortues géantes', 'Giant turtles'), zone: T('Parcs naturels & îlots', 'Nature parks & islets'), type: T('Terre', 'Land'), cat: 'tortues', image: IMG.peaks },
    { name: T('Randonnée', 'Hiking'), zone: T('Sommets, cascades & forêts', 'Peaks, waterfalls & forests'), type: T('Terre', 'Land'), cat: 'randonnee', image: IMG.heroLagoon },
  ];

  protected readonly sponsors = ['airbnb', 'amazon', 'shopify', 'paypal', 'slack'];

  protected readonly email = signal('');
  protected readonly status = signal<'' | 'ok' | 'err' | 'fail'>('');
  protected readonly sending = signal(false);

  ngAfterViewInit(): void {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bar = this.heroBar().nativeElement;
    this.hero = new Swiper(this.heroEl().nativeElement, {
      modules: [EffectFade, Autoplay, Navigation, Pagination],
      loop: true,
      speed: 1100,
      effect: 'fade',
      fadeEffect: { crossFade: true },
      autoplay: reduceMotion ? false : { delay: 6500, disableOnInteraction: false },
      navigation: { prevEl: this.heroPrev().nativeElement, nextEl: this.heroNext().nativeElement },
      pagination: { el: this.heroPag().nativeElement, clickable: true },
      on: {
        slideChange: (swiper) => {
          this.activeIndex.set(swiper.realIndex);
        },
        autoplayTimeLeft: (_swiper, _time, progress) => {
          bar.style.transform = `scaleX(${1 - progress})`;
        },
      },
    });

    this.swiper = new Swiper(this.swiperEl().nativeElement, {
      modules: [Navigation],
      loop: false,
      spaceBetween: 24,
      grabCursor: true,
      slidesPerView: 1.2,
      navigation: { prevEl: this.discoverPrev().nativeElement, nextEl: this.discoverNext().nativeElement },
      breakpoints: {
        568: { slidesPerView: 2.15, spaceBetween: 24 },
        968: { slidesPerView: 3.15, spaceBetween: 28 },
      },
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
