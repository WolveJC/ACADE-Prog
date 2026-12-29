import { Component, type OnDestroy, type OnInit, signal } from "@angular/core";
import { SKILLS_DATA } from "../../../data/skills";
import { SkillIconComponent } from "../skill-icon/skill-icon.component";

@Component({
  selector: "app-sidebar",
  standalone: true,
  imports: [SkillIconComponent],
  template: `
    <div
      class="fixed top-0 left-0 h-dvh z-40 p-2 pt-16 sm:pt-20 bg-forest-start/90 shadow-2xl transition-all duration-300 ease-in-out w-14 sm:w-16 flower-trigger"
      (mouseenter)="isHovering.set(true)"
      (mouseleave)="isHovering.set(false)"
    >
      <div class="flex flex-col space-y-4 sm:space-y-6 mt-4">
        @for (skill of skills; track skill.name) {
          <app-skill-icon
            [skill]="skill"
            [mousePosition]="mousePosition()"
            [isSidebarHovering]="isHovering()"
          />
        }
      </div>
    </div>
  `,
})
export class SidebarComponent implements OnInit, OnDestroy {
  readonly skills = SKILLS_DATA;
  readonly mousePosition = signal({ x: 0, y: 0 });
  readonly isHovering = signal(false);

  private frameId: number | null = null;
  private readonly onMouseMove = (e: MouseEvent) => {
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
    this.frameId = requestAnimationFrame(() => {
      this.mousePosition.set({ x: e.clientX, y: e.clientY });
    });
  };

  ngOnInit(): void {
    window.addEventListener("mousemove", this.onMouseMove);
  }

  ngOnDestroy(): void {
    window.removeEventListener("mousemove", this.onMouseMove);
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
  }
}
