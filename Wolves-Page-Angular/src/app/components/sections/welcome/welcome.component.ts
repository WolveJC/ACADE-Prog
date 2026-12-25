import { Component, inject } from "@angular/core";
import { AvatarComponent } from "../../ui/avatar/avatar.component";
import { TransitionService } from "../../../services/transition.service";

@Component({
  selector: "app-welcome",
  standalone: true,
  imports: [AvatarComponent],
  template: `
    <div class="text-center w-full max-w-4xl mx-auto px-4 md:px-8 pt-4 md:pt-6">
      <div class="flex justify-center">
        <app-avatar size="medium" />
      </div>

      <h1 class="text-white font-extrabold tracking-tight mt-6 mb-3 text-3xl sm:text-4xl md:text-5xl">
        Hola, soy <span class="text-green-300">WolveJC</span>.
      </h1>

      <p class="text-gray-200 leading-relaxed mx-auto max-w-xl text-sm sm:text-base md:text-lg">
        Backend Developer. Bienvenido a mi rincón digital.
      </p>

      <div class="mt-6">
        <a
          href="/documentacion"
          (click)="openDocs($event)"
          class="inline-block px-5 sm:px-7 py-2.5 text-sm sm:text-base font-semibold text-white bg-green-600 rounded-full hover:bg-green-700 hover:scale-105 active:scale-95 transition duration-300 shadow-lg leaf-trigger"
        >
          Explorar mi Bosque de Proyectos
        </a>
      </div>
    </div>
  `,
})
export class WelcomeComponent {
  private readonly transition = inject(TransitionService);

  openDocs(event: MouseEvent): void {
    event.preventDefault();
    this.transition.startTransition("/documentacion");
  }
}
