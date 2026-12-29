import { Component, input } from "@angular/core";
import type { Project } from "../../../models/portfolio.models";

@Component({
  selector: "app-project-card",
  standalone: true,
  template: `
    <div class="ProjectCard group relative">
      <a
        [href]="project().repoLink"
        target="_blank"
        rel="noopener noreferrer"
        [attr.aria-label]="'Ver el repositorio de ' + project().title + ' en GitHub'"
        class="block mx-auto min-w-[180px] max-w-[260px] w-full h-[150px] sm:h-[120px] md:h-[135px] p-4 sm:p-5 rounded-xl bg-black/50 hover:bg-black/70 border border-gray-700/80 transition-all duration-300 shadow-lg hover:shadow-2xl flex flex-col justify-between leaf-trigger"
      >
        <div class="flex items-start space-x-4">
          <div class="shrink-0 w-10 h-10 sm:w-12 sm:h-12">
            <img
              [src]="project().imageUrl"
              [alt]="'Logo de ' + project().title"
              class="w-full h-full object-cover rounded-md border border-gray-600 group-hover:scale-105 transition-transform"
            />
          </div>

          <h3 class="text-base sm:text-lg font-bold text-white group-hover:text-green-300 transition-colors leading-tight break-words">
            {{ project().title }}
          </h3>
        </div>

        <div class="mt-2 pt-2 border-t border-gray-700/50">
          <span class="text-xs sm:text-sm font-semibold text-green-300 group-hover:text-white transition duration-300 inline-flex items-center">
            Ver Repositorio
            <svg
              class="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              ></path>
            </svg>
          </span>
        </div>
      </a>

      @if (isPaused()) {
        <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-4 bg-black/80 text-gray-200 rounded-xl shadow-xl border border-gray-700 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
          {{ project().description }}
        </div>
      }
    </div>
  `,
})
export class ProjectCardComponent {
  readonly project = input.required<Project>();
  readonly isPaused = input<boolean>(false);
}
