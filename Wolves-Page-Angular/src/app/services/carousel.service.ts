import { Injectable, signal, computed } from "@angular/core";
import { PROJECTS_DATA } from "../data/projects";
import { getUniqueSectionsCount } from "../utils/chunk-projects";

const BASE_SPEED = 3;
const ACCEL_SPEED = 15;
const INTERVAL_MS = 40;

@Injectable({ providedIn: "root" })
export class CarouselService {
  readonly totalUniqueSlides = getUniqueSectionsCount(PROJECTS_DATA);
  readonly totalSlides = this.totalUniqueSlides * 2;

  readonly isPaused = signal(false);
  readonly arrowDirection = signal<-1 | 0 | 1>(0);
  readonly wheelSpeedMultiplier = signal(1);
  readonly currentSlideIndex = signal(0);

  readonly effectiveSpeed = computed(() => {
    const dir = this.arrowDirection();
    const base = dir !== 0 ? dir * ACCEL_SPEED : BASE_SPEED;
    return base * Math.max(1, this.wheelSpeedMultiplier());
  });

  readonly currentSpeed = computed(() => Math.abs(this.effectiveSpeed()));

  private carouselEl: HTMLElement | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private scrollListener = () => this.onWindowScroll();
  private carouselScrollListener = () => this.onCarouselScroll();

  attach(el: HTMLElement): void {
    this.detach();
    this.carouselEl = el;
    el.scrollLeft = 0;

    window.addEventListener("scroll", this.scrollListener, { passive: true });
    el.addEventListener("scroll", this.carouselScrollListener, { passive: true });

    this.intervalId = setInterval(() => {
      if (!this.carouselEl || this.isPaused()) return;
      const speed = this.effectiveSpeed();
      this.carouselEl.scrollLeft += speed;

      if (speed > 0 && this.carouselEl.scrollLeft >= this.carouselEl.scrollWidth / 2) {
        this.carouselEl.scrollLeft = 0;
      } else if (speed < 0 && this.carouselEl.scrollLeft <= 0) {
        this.carouselEl.scrollLeft = this.carouselEl.scrollWidth / 2;
      }
    }, INTERVAL_MS);
  }

  detach(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    window.removeEventListener("scroll", this.scrollListener);
    if (this.carouselEl) {
      this.carouselEl.removeEventListener("scroll", this.carouselScrollListener);
      this.carouselEl = null;
    }
  }

  togglePause(): void {
    this.isPaused.update((v) => !v);
  }

  startAcceleration(direction: -1 | 1): void {
    this.arrowDirection.set(direction);
  }

  stopAcceleration(): void {
    this.arrowDirection.set(0);
  }

  private onWindowScroll(): void {
    const newMultiplier = Math.min(1 + window.scrollY * 0.05, 5);
    this.wheelSpeedMultiplier.set(newMultiplier);
  }

  private onCarouselScroll(): void {
    if (!this.carouselEl) return;
    const slideWidth = window.innerWidth || 1;
    const scrollLeft = this.carouselEl.scrollLeft;
    const safeTotal = Math.max(1, this.totalUniqueSlides);
    const index = Math.floor((scrollLeft + slideWidth / 2) / slideWidth) % safeTotal;
    if (index !== this.currentSlideIndex()) {
      this.currentSlideIndex.set(index);
    }
  }
}
