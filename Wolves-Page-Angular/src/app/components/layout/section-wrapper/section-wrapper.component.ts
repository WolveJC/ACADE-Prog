import { Component, computed, input } from "@angular/core";

@Component({
  selector: "app-section-wrapper",
  standalone: true,
  template: `
    <section [class]="sectionClasses()">
      @if (mode() === "panel") {
        <div class="flex-1 overflow-hidden">
          <ng-content />
        </div>
      } @else {
        <ng-content />
      }
    </section>
  `,
})
export class SectionWrapperComponent {
  readonly mode = input<"default" | "center" | "panel">("default");

  readonly sectionClasses = computed(() => {
    const base =
      "shrink-0 w-screen h-full px-6 md:px-12 py-0 overflow-hidden bg-black/30 backdrop-blur-xs shadow-2xl border-x border-gray-700/50";
    const modes: Record<"default" | "center" | "panel", string> = {
      default: "flex flex-col justify-start",
      center: "flex flex-col justify-center items-center",
      panel: "flex flex-col",
    };
    return `${base} ${modes[this.mode()]}`;
  });
}
