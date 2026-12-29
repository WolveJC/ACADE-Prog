import {
  Component,
  computed,
  type ElementRef,
  input,
  type OnDestroy,
  signal,
  ViewChild,
} from "@angular/core";
import type { Skill } from "../../../models/portfolio.models";

const INFLUENCE_RADIUS = 120;
const MAX_SCALE = 1.6;

@Component({
  selector: "app-skill-icon",
  standalone: true,
  template: `
    <div
      class="relative w-full flex items-center justify-center h-10 transition-transform duration-100 ease-out"
      (mouseenter)="onEnter()"
      (mouseleave)="onLeave()"
    >
      <div #iconEl class="flex justify-center items-center">
        @switch (skill().iconType) {
          @case ("image") {
            <img
              [src]="skill().iconSrc"
              [alt]="skill().name + ' Logo'"
              class="w-7 h-7 object-contain transition-all duration-100 ease-out"
              [style.transform]="'scale(' + scale() + ')'"
            />
          }
          @case ("cpp") {
            <span
              class="w-7 h-7 inline-flex items-center justify-center font-bold text-xs rounded bg-blue-900/60 border border-blue-400/50 transition-all duration-100 ease-out"
              [class]="skill().iconColor"
              [style.transform]="'scale(' + scale() + ')'"
            >C++</span>
          }
          @case ("js") {
            <span
              class="w-7 h-7 inline-flex items-center justify-center font-bold text-xs rounded bg-yellow-900/40 border border-yellow-400/50 transition-all duration-100 ease-out"
              [class]="skill().iconColor"
              [style.transform]="'scale(' + scale() + ')'"
            >JS</span>
          }
          @case ("html") {
            <span
              class="w-7 h-7 inline-flex items-center justify-center font-bold text-[10px] rounded bg-orange-900/40 border border-orange-400/50 transition-all duration-100 ease-out"
              [class]="skill().iconColor"
              [style.transform]="'scale(' + scale() + ')'"
            >H5</span>
          }
          @case ("css") {
            <span
              class="w-7 h-7 inline-flex items-center justify-center font-bold text-[10px] rounded bg-blue-900/40 border border-blue-400/50 transition-all duration-100 ease-out"
              [class]="skill().iconColor"
              [style.transform]="'scale(' + scale() + ')'"
            >C3</span>
          }
        }
      </div>

      @if (showTooltip()) {
        <div
          class="absolute left-full top-1/2 -translate-y-1/2 ml-4 flex items-center w-48 z-50 bg-forest-end/95 p-2 rounded-md shadow-xl border border-green-300/30 transition-opacity duration-300 ease-in-out"
        >
          <span class="text-sm font-semibold text-white mr-2 whitespace-nowrap">
            {{ skill().name }}
          </span>
          <div class="relative w-full h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-200"
              [class]="barColor()"
              [style.width.%]="animatedValue()"
            ></div>
          </div>
          <span class="text-xs ml-2 font-bold text-green-300 whitespace-nowrap">
            {{ animatedValue() }}%
          </span>
        </div>
      }
    </div>
  `,
})
export class SkillIconComponent implements OnDestroy {
  readonly skill = input.required<Skill>();
  readonly mousePosition = input<{ x: number; y: number }>({ x: 0, y: 0 });
  readonly isSidebarHovering = input<boolean>(false);

  @ViewChild("iconEl") private iconRef?: ElementRef<HTMLElement>;

  readonly isFocused = signal(false);
  readonly animatedValue = signal(0);
  private frameId: number | null = null;

  readonly showTooltip = computed(() => this.isFocused() && this.isSidebarHovering());

  readonly barColor = computed(() => {
    const s = this.skill();
    if (s.barColor) return s.barColor;
    if (s.percentage >= 50) return "bg-green-500";
    if (s.percentage >= 20) return "bg-yellow-500";
    return "bg-blue-400";
  });

  readonly scale = computed(() => {
    const pos = this.mousePosition();
    const el = this.iconRef?.nativeElement;
    if (!el) return 1;

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(cx - pos.x, cy - pos.y);
    if (dist < INFLUENCE_RADIUS) {
      return 1 + (MAX_SCALE - 1) * (1 - dist / INFLUENCE_RADIUS);
    }
    return 1;
  });

  onEnter(): void {
    this.isFocused.set(true);
    this.cancelAnim();
    const target = this.skill().percentage;
    const duration = 600;
    let start: number | null = null;

    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = ts - start;
      const current = Math.min(target, (progress / duration) * target);
      this.animatedValue.set(Math.round(current));
      if (progress < duration) {
        this.frameId = requestAnimationFrame(step);
      }
    };
    this.frameId = requestAnimationFrame(step);
  }

  onLeave(): void {
    this.isFocused.set(false);
    this.cancelAnim();
    this.animatedValue.set(0);
  }

  ngOnDestroy(): void {
    this.cancelAnim();
  }

  private cancelAnim(): void {
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }
}
