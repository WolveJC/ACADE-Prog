import { Component, computed, inject, input } from "@angular/core";
import { ProjectCardComponent } from "../../ui/project-card/project-card.component";
import { PROJECTS_DATA } from "../../../data/projects";
import { CarouselService } from "../../../services/carousel.service";
import { PROJECTS_PAGE_SIZE, chunkProjects } from "../../../utils/chunk-projects";

@Component({
  selector: "app-projects",
  standalone: true,
  imports: [ProjectCardComponent],
  template: `
    <div class="w-full max-w-7xl mx-auto px-6 md:px-12 py-4 md:py-6">
      @if (pageIndex() === 0) {
        <h2 class="text-center font-extrabold tracking-wide text-white mb-6 text-3xl sm:text-4xl md:text-5xl">
          Mi <span class="text-green-300">Portafolio</span>
        </h2>

        <p class="text-center text-gray-300 mx-auto max-w-3xl mb-8 text-sm sm:text-base">
          Una colección de mis trabajos más representativos. Haz clic en cualquier
          tarjeta para acceder al repositorio y explorar el código.
        </p>
      }

      <div class="grid grid-cols-5 grid-rows-2 gap-6">
        @for (project of currentPageProjects(); track project.id) {
          <app-project-card
            [project]="project"
            [isPaused]="carousel.isPaused()"
          />
        }

        @for (slot of emptySlots(); track slot) {
          <div class="opacity-0 pointer-events-none"></div>
        }
      </div>
    </div>
  `,
})
export class ProjectsComponent {
  readonly pageIndex = input<number>(0);
  readonly carousel = inject(CarouselService);

  private readonly pages = chunkProjects(PROJECTS_DATA, PROJECTS_PAGE_SIZE);

  readonly currentPageProjects = computed(
    () => this.pages[this.pageIndex()] || []
  );

  readonly emptySlots = computed(() =>
    Array.from(
      { length: Math.max(0, PROJECTS_PAGE_SIZE - this.currentPageProjects().length) },
      (_, i) => i
    )
  );
}
