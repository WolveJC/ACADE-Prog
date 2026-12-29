import {
  Component,
  computed,
  inject,
  input,
  type OnDestroy,
  type OnInit,
  signal,
} from "@angular/core";
import { CarouselService } from "../../../services/carousel.service";
import { TransitionService } from "../../../services/transition.service";
import { getSectionBackgroundColor } from "../../../utils/section-color";
import { AvatarComponent } from "../../ui/avatar/avatar.component";

@Component({
  selector: "app-header",
  standalone: true,
  imports: [AvatarComponent],
  template: `
    <header
      class="fixed top-0 w-full z-50 p-3 sm:p-4 shadow-xl transition-all duration-1000 ease-in-out"
      [class]="headerClasses()"
      [style.backgroundColor]="headerBgStyle()"
    >
      <nav class="flex items-center justify-between max-w-7xl mx-auto">
        <div class="flex items-center space-x-3 sm:space-x-4">
          <a
            href="/"
            (click)="navigate($event, '/')"
            aria-label="Volver a la página principal"
            class="cursor-pointer leaf-trigger flex items-center"
          >
            <app-avatar size="small" />
          </a>

          <span class="text-lg sm:text-xl font-bold text-white hidden sm:block">
            WolveJC
          </span>
        </div>

        <div class="flex items-center space-x-4 sm:space-x-6">
          <a
            [href]="buttonTo()"
            (click)="navigate($event, buttonTo())"
            class="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-semibold text-xs sm:text-sm md:text-base shadow-md transition-all duration-300 ease-in-out cursor-pointer leaf-trigger"
            [class]="buttonBgClass()"
          >
            {{ buttonText() }}
          </a>

          <div class="hidden md:flex space-x-4">
            <a
              href="https://ve.linkedin.com/in/wolvejc-467456172"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enlace a mi perfil de LinkedIn"
              [class]="iconClass() + ' leaf-trigger'"
            >
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/>
              </svg>
            </a>

            <a
              href="https://github.com/WolveJC"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enlace a mi perfil de GitHub"
              [class]="iconClass() + ' leaf-trigger'"
            >
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/>
              </svg>
            </a>

            <a
              href="https://www.instagram.com/wolvejc05?igsh=bTFqem5scnU1cGh4"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enlace a mi perfil de Instagram"
              [class]="iconClass() + ' leaf-trigger'"
            >
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5a5 5 0 0 1-5 5a5 5 0 0 1-5-5a5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3Z"/>
              </svg>
            </a>
          </div>

          <a
            href="/contact"
            (click)="navigate($event, '/contact')"
            aria-label="Ir a la página de contacto"
            [class]="'cursor-pointer leaf-trigger ' + iconClass()"
          >
            <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
            </svg>
          </a>
        </div>
      </nav>
    </header>
  `,
})
export class HeaderComponent implements OnInit, OnDestroy {
  readonly isCafePage = input<boolean>(false);

  private readonly carousel = inject(CarouselService);
  private readonly transition = inject(TransitionService);
  private readonly scrollY = signal(0);

  private readonly onScroll = () => this.scrollY.set(window.scrollY || 0);

  readonly buttonText = computed(() => (this.isCafePage() ? "Volver al Bosque" : "Ir al Café ☕"));
  readonly buttonTo = computed(() => (this.isCafePage() ? "/" : "/cafe"));
  readonly buttonBgClass = computed(() =>
    this.isCafePage()
      ? "bg-bosque-verde hover:bg-green-700 text-white"
      : "bg-pan-tostado text-cafe-oscuro hover:bg-white",
  );
  readonly iconClass = computed(() =>
    this.isCafePage()
      ? "w-6 h-6 text-pan-tostado hover:text-white transition duration-300"
      : "w-6 h-6 text-green-300 hover:text-white transition duration-300",
  );
  readonly headerBgStyle = computed(() =>
    this.isCafePage()
      ? null
      : getSectionBackgroundColor(
          this.carousel.currentSlideIndex(),
          this.carousel.totalUniqueSlides,
        ),
  );
  readonly headerClasses = computed(() => {
    if (this.isCafePage()) {
      return "bg-cafe-oscuro border-b border-pan-tostado backdrop-blur-none";
    }
    const opacity = this.scrollY() > 50 ? "opacity-100" : "opacity-90 backdrop-blur-xs";
    return `border-transparent ${opacity} backdrop-blur-xs`;
  });

  ngOnInit(): void {
    window.addEventListener("scroll", this.onScroll, { passive: true });
  }

  ngOnDestroy(): void {
    window.removeEventListener("scroll", this.onScroll);
  }

  navigate(event: MouseEvent, path: string): void {
    event.preventDefault();
    this.transition.startTransition(path);
  }
}
