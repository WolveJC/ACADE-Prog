import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
} from "@angular/core";
import { CarouselService } from "../../services/carousel.service";
import { PROJECTS_DATA } from "../../data/projects";
import { PROJECTS_PAGE_SIZE, chunkProjects } from "../../utils/chunk-projects";
import { SectionWrapperComponent } from "../../components/layout/section-wrapper/section-wrapper.component";
import { WelcomeComponent } from "../../components/sections/welcome/welcome.component";
import { ProjectsComponent } from "../../components/sections/projects/projects.component";
import { AboutMeComponent } from "../../components/sections/about-me/about-me.component";

interface CarouselSlide {
  key: string;
  type: "welcome" | "projects" | "about";
  mode: "center" | "panel";
  pageIndex?: number;
}

@Component({
  selector: "app-main-content",
  standalone: true,
  imports: [
    SectionWrapperComponent,
    WelcomeComponent,
    ProjectsComponent,
    AboutMeComponent,
  ],
  template: `
    <div class="relative w-full h-[calc(100vh-4rem)] overflow-hidden">
      <div
        #carouselTrack
        class="flex w-full h-full overflow-x-auto scrollbar-none"
      >
        @for (slide of loopedSlides; track slide.key) {
          <app-section-wrapper [mode]="slide.mode">
            @switch (slide.type) {
              @case ("welcome") {
                <app-welcome />
              }
              @case ("projects") {
                <app-projects [pageIndex]="slide.pageIndex ?? 0" />
              }
              @case ("about") {
                <app-about-me />
              }
            }
          </app-section-wrapper>
        }
      </div>

      <div
        class="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center space-x-3 bg-black/60 backdrop-blur-xs border border-gray-700/60 px-4 py-2 rounded-full shadow-2xl"
      >
        <button
          type="button"
          (mousedown)="carousel.startAcceleration(-1)"
          (mouseup)="carousel.stopAcceleration()"
          (mouseleave)="carousel.stopAcceleration()"
          (touchstart)="carousel.startAcceleration(-1)"
          (touchend)="carousel.stopAcceleration()"
          aria-label="Desplazar hacia atrás"
          class="p-2 text-green-300 hover:text-white transition leaf-trigger"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
          </svg>
        </button>

        <button
          type="button"
          (click)="carousel.togglePause()"
          [attr.aria-label]="carousel.isPaused() ? 'Reanudar carrusel' : 'Pausar carrusel'"
          class="p-2 rounded-full bg-green-700 hover:bg-green-600 text-white transition leaf-trigger"
        >
          @if (carousel.isPaused()) {
            <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
          } @else {
            <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
            </svg>
          }
        </button>

        <button
          type="button"
          (mousedown)="carousel.startAcceleration(1)"
          (mouseup)="carousel.stopAcceleration()"
          (mouseleave)="carousel.stopAcceleration()"
          (touchstart)="carousel.startAcceleration(1)"
          (touchend)="carousel.stopAcceleration()"
          aria-label="Desplazar hacia adelante"
          class="p-2 text-green-300 hover:text-white transition leaf-trigger"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </button>
      </div>
    </div>
  `,
})
export class MainContentComponent implements AfterViewInit, OnDestroy {
  readonly carousel = inject(CarouselService);
  @ViewChild("carouselTrack") private trackRef?: ElementRef<HTMLElement>;

  readonly loopedSlides: CarouselSlide[];

  constructor() {
    const projectPages = chunkProjects(PROJECTS_DATA, PROJECTS_PAGE_SIZE);
    const base: Omit<CarouselSlide, "key">[] = [
      { type: "welcome", mode: "center" },
      ...projectPages.map((_, i) => ({
        type: "projects" as const,
        mode: "panel" as const,
        pageIndex: i,
      })),
      { type: "about", mode: "center" },
    ];

    this.loopedSlides = [
      ...base.map((s, idx) => ({ ...s, key: `a-${idx}` })),
      ...base.map((s, idx) => ({ ...s, key: `b-${idx}` })),
    ];
  }

  ngAfterViewInit(): void {
    if (this.trackRef?.nativeElement) {
      this.carousel.attach(this.trackRef.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.carousel.detach();
  }
}
