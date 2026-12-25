import { Component, computed, inject } from "@angular/core";
import { TransitionService } from "../../../services/transition.service";

@Component({
  selector: "app-transition-overlay",
  standalone: true,
  template: `
    @if (transition.isTransitioning()) {
      <div
        class="fixed top-0 left-0 w-full h-full z-[9999] flex items-center justify-center transform origin-center"
        [class]="overlayClass()"
      >
        <div class="text-white text-lg font-bold">
          {{ overlayText() }}
        </div>
      </div>
    }
  `,
})
export class TransitionOverlayComponent {
  readonly transition = inject(TransitionService);

  private readonly isGoingToCafe = computed(
    () => this.transition.destinationPath() === "/cafe"
  );
  private readonly isComingFromCafe = computed(
    () => this.transition.originPath() === "/cafe"
  );

  readonly overlayText = computed(() => {
    if (this.isGoingToCafe()) return "Preparando...";
    if (this.isComingFromCafe()) return "Volviendo al Bosque...";
    return this.transition.destinationPath() === "/contact"
      ? "Contactando..."
      : "Explorando...";
  });

  readonly overlayClass = computed(() => {
    const exiting = this.transition.isExiting();
    if (this.isGoingToCafe()) {
      return `bg-cafe-oscuro ${exiting ? "overlay-cafe-exit" : "overlay-cafe-enter"}`;
    }
    return `bg-forest-start ${exiting ? "overlay-bosque-exit" : "overlay-bosque-enter"}`;
  });
}
