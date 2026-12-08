import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { animate, hover, inView, press, scroll, stagger } from 'motion';

export type MotionPreset = 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'zoom' | 'fade';
export type MotionInteractiveKind = 'card' | 'button' | 'lift';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function reduceMotionEnabled(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function initialStyleFor(preset: MotionPreset): { opacity: string; transform: string } {
  switch (preset) {
    case 'fade-up':
      return { opacity: '0', transform: 'translateY(26px)' };
    case 'fade-down':
      return { opacity: '0', transform: 'translateY(-20px)' };
    case 'fade-left':
      return { opacity: '0', transform: 'translateX(28px)' };
    case 'fade-right':
      return { opacity: '0', transform: 'translateX(-28px)' };
    case 'zoom':
      return { opacity: '0', transform: 'scale(0.95)' };
    case 'fade':
      return { opacity: '0', transform: 'none' };
  }
}

/** Révélation fluide au défilement propulsée par Motion.js. */
@Directive({
  selector: '[motionInView]',
})
export class MotionInViewDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly motionInView = input<MotionPreset | ''>('fade-up');
  readonly motionDelay = input(0);
  readonly motionDuration = input(0.65);
  readonly motionAmount = input<'some' | 'all' | number>('some');

  constructor() {
    afterNextRender(() => {
      if (reduceMotionEnabled()) return;

      const node = this.el.nativeElement;
      const preset: MotionPreset = this.motionInView() || 'fade-up';
      const initial = initialStyleFor(preset);
      node.style.opacity = initial.opacity;
      if (initial.transform !== 'none') {
        node.style.transform = initial.transform;
      }

      let done = false;
      let stop: VoidFunction | undefined;

      stop = inView(
        node,
        () => {
          if (done) return;
          done = true;
          stop?.();

          const controls = animate(
            node,
            { opacity: 1, x: 0, y: 0, scale: 1 },
            {
              duration: this.motionDuration(),
              delay: this.motionDelay(),
              ease: EASE_OUT_EXPO,
            },
          );
          void controls.then(() => {
            node.style.transform = '';
            node.style.opacity = '';
          });
        },
        { amount: this.motionAmount() },
      );

      this.destroyRef.onDestroy(() => stop?.());
    });
  }
}

/** Apparition en cascade (stagger) des enfants directs ou d'un sélecteur, y compris lors du filtrage dynamique. */
@Directive({
  selector: '[motionStagger]',
})
export class MotionStaggerDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly motionStagger = input('');
  readonly motionStaggerDelay = input(0.065);
  readonly motionStaggerDuration = input(0.55);
  readonly motionStaggerPreset = input<'fade-up' | 'zoom' | 'fade-left'>('fade-up');

  constructor() {
    afterNextRender(() => {
      if (reduceMotionEnabled()) return;

      const host = this.el.nativeElement;
      const animated = new WeakSet<HTMLElement>();
      let entered = false;

      const collectTargets = (): HTMLElement[] => {
        const selector = this.motionStagger().trim();
        const nodes = selector
          ? Array.from(host.querySelectorAll(selector))
          : Array.from(host.children);
        return nodes.filter((n): n is HTMLElement => n instanceof HTMLElement && !animated.has(n));
      };

      const prime = (targets: HTMLElement[]): void => {
        const init = initialStyleFor(this.motionStaggerPreset());
        for (const t of targets) {
          t.style.opacity = init.opacity;
          if (init.transform !== 'none') t.style.transform = init.transform;
        }
      };

      const reveal = (targets: HTMLElement[]): void => {
        if (targets.length === 0) return;
        for (const t of targets) animated.add(t);
        const controls = animate(
          targets,
          { opacity: 1, x: 0, y: 0, scale: 1 },
          {
            duration: this.motionStaggerDuration(),
            delay: stagger(this.motionStaggerDelay()),
            ease: EASE_OUT_EXPO,
          },
        );
        void controls.then(() => {
          for (const t of targets) {
            t.style.transform = '';
            t.style.opacity = '';
          }
        });
      };

      const initialTargets = collectTargets();
      prime(initialTargets);

      let stopInView: VoidFunction | undefined;
      stopInView = inView(
        host,
        () => {
          if (entered) return;
          entered = true;
          stopInView?.();
          reveal(collectTargets());
        },
        { amount: 'some' },
      );

      const observer = new MutationObserver(() => {
        const pending = collectTargets();
        if (pending.length === 0) return;
        prime(pending);
        if (entered) {
          reveal(pending);
        }
      });
      observer.observe(host, { childList: true });

      this.destroyRef.onDestroy(() => {
        stopInView?.();
        observer.disconnect();
      });
    });
  }
}

/** Parallaxe verticale liée au défilement via Motion scroll(). */
@Directive({
  selector: '[motionParallax]',
})
export class MotionParallaxDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly motionParallax = input(32);
  readonly motionParallaxPreset = input<'center' | 'hero'>('center');

  constructor() {
    afterNextRender(() => {
      if (reduceMotionEnabled()) return;

      const node = this.el.nativeElement;
      const raw = Number(this.motionParallax());
      const offset = Number.isFinite(raw) ? raw : 32;
      if (offset === 0) return;

      const isHero = this.motionParallaxPreset() === 'hero';
      const target = isHero
        ? (node.closest<HTMLElement>('.home, .page-hero') ?? node)
        : node;

      const stop = scroll(
        animate(
          node,
          { y: isHero ? [0, offset] : [-offset, offset] },
          { ease: 'linear' },
        ),
        {
          target,
          offset: isHero ? ['start start', 'end start'] : ['start end', 'end start'],
        },
      );

      this.destroyRef.onDestroy(() => stop());
    });
  }
}

/** Compteur animé à l'entrée dans le viewport via Motion animate(). */
@Directive({
  selector: '[motionCounter]',
})
export class MotionCounterDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly motionCounter = input.required<string | number>();

  constructor() {
    afterNextRender(() => {
      if (reduceMotionEnabled()) return;

      const node = this.el.nativeElement;
      const raw = String(this.motionCounter()).trim();
      const match = /^(\d+)/.exec(raw);
      if (!match) return;

      const target = Number(match[1]);
      const suffix = raw.slice(match[1].length);
      if (!Number.isFinite(target) || target <= 0) return;

      let played = false;
      let stop: VoidFunction | undefined;

      stop = inView(
        node,
        () => {
          if (played) return;
          played = true;
          stop?.();

          node.textContent = `0${suffix}`;
          animate(0, target, {
            duration: 1.15,
            ease: EASE_OUT_EXPO,
            onUpdate: (latest) => {
              node.textContent = `${Math.round(latest)}${suffix}`;
            },
          });
        },
        { amount: 0.4 },
      );

      this.destroyRef.onDestroy(() => stop?.());
    });
  }
}

/** Micro-interactions tactiles (hover & press à ressort) via Motion hover() / press(). */
@Directive({
  selector: '[motionInteractive]',
})
export class MotionInteractiveDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly motionInteractive = input<MotionInteractiveKind | ''>('button');

  constructor() {
    afterNextRender(() => {
      if (reduceMotionEnabled()) return;

      const node = this.el.nativeElement;
      const kind: MotionInteractiveKind = this.motionInteractive() || 'button';

      const stopHover = hover(node, () => {
        if (kind === 'card') {
          animate(node, { y: -6 }, { type: 'spring', stiffness: 320, damping: 24 });
          return () => {
            animate(node, { y: 0 }, { type: 'spring', stiffness: 320, damping: 24 });
          };
        }
        if (kind === 'lift') {
          animate(node, { y: -3, scale: 1.015 }, { type: 'spring', stiffness: 340, damping: 24 });
          return () => {
            animate(node, { y: 0, scale: 1 }, { type: 'spring', stiffness: 340, damping: 24 });
          };
        }
        animate(node, { scale: 1.03, y: -1 }, { type: 'spring', stiffness: 380, damping: 22 });
        return () => {
          animate(node, { scale: 1, y: 0 }, { type: 'spring', stiffness: 380, damping: 22 });
        };
      });

      const stopPress = press(node, () => {
        const downScale = kind === 'card' ? 0.985 : 0.96;
        animate(node, { scale: downScale }, { duration: 0.1 });
        return () => {
          animate(node, { scale: 1 }, { type: 'spring', stiffness: 420, damping: 22 });
        };
      });

      this.destroyRef.onDestroy(() => {
        stopHover();
        stopPress();
      });
    });
  }
}

/** Barre de progression de lecture globale liée au scroll de la page. */
@Directive({
  selector: '[motionScrollProgress]',
})
export class MotionScrollProgressDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (reduceMotionEnabled()) return;
      const node = this.el.nativeElement;
      node.style.transformOrigin = 'left center';
      node.style.transform = 'scaleX(0)';
      const stop = scroll((progress: number) => {
        node.style.transform = `scaleX(${progress})`;
      });
      this.destroyRef.onDestroy(() => stop());
    });
  }
}

export const MOTION_DIRECTIVES = [
  MotionInViewDirective,
  MotionStaggerDirective,
  MotionParallaxDirective,
  MotionCounterDirective,
  MotionInteractiveDirective,
  MotionScrollProgressDirective,
] as const;
