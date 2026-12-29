import {
  Component,
  computed,
  type ElementRef,
  input,
  type OnDestroy,
  signal,
  ViewChild,
} from "@angular/core";
import type { NutrientItem, NutrientValue } from "../../../models/portfolio.models";

const INFLUENCE_RADIUS = 120;
const MAX_SCALE = 1.6;
const MAX_VALUE_STANDARD = 100;
const MAX_VALUE_KCAL = 1500;

@Component({
  selector: "app-nutrition-bar",
  standalone: true,
  template: `
    <div
      class="relative w-full flex items-center justify-center h-10 transition-transform duration-100 ease-out"
      (mouseenter)="onEnter()"
      (mouseleave)="onLeave()"
    >
      <div #iconEl class="flex justify-center items-center">
        <span
          class="w-7 h-7 inline-flex items-center justify-center text-sm font-bold transition-all duration-100 ease-out"
          [class]="staticData().iconColor"
          [style.transform]="'scale(' + scale() + ')'"
          [attr.aria-label]="staticData().name"
        >
          {{ staticData().symbol }}
        </span>
      </div>

      @if (showTooltip()) {
        <div
          class="absolute left-full top-1/2 -translate-y-1/2 ml-4 flex items-center w-52 z-50 bg-cafe-oscuro/95 p-2 rounded-md shadow-xl transition-opacity duration-300 ease-in-out"
        >
          <span class="text-sm font-semibold text-pan-tostado mr-2 whitespace-nowrap">
            {{ staticData().name }}:
          </span>
          <div class="relative w-full h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-300"
              [class]="barColor()"
              [style.width.%]="animatedBarPercentage()"
            ></div>
          </div>
          <span class="text-xs ml-2 font-bold text-pan-tostado whitespace-nowrap">
            {{ animatedValue() }} {{ apiData().unit }}
          </span>
        </div>
      }
    </div>
  `,
})
export class NutritionBarComponent implements OnDestroy {
  readonly staticData = input.required<NutrientItem>();
  readonly apiData = input.required<NutrientValue>();
  readonly mousePosition = input<{ x: number; y: number }>({ x: 0, y: 0 });
  readonly isSidebarHovering = input<boolean>(false);

  @ViewChild("iconEl") private iconRef?: ElementRef<HTMLElement>;

  readonly isFocused = signal(false);
  readonly animatedValue = signal(0);
  private frameId: number | null = null;

  private readonly maxValue = computed(() =>
    this.apiData().unit === "kcal" ? MAX_VALUE_KCAL : MAX_VALUE_STANDARD,
  );

  private readonly fillPercentage = computed(() =>
    Math.min(100, (this.apiData().quantity / this.maxValue()) * 100),
  );

  readonly animatedBarPercentage = computed(() =>
    Math.min(100, (this.animatedValue() / this.maxValue()) * 100),
  );

  readonly barColor = computed(() => {
    const pct = this.fillPercentage();
    if (pct >= 70) return "bg-red-600";
    if (pct >= 50) return "bg-orange-500";
    if (pct >= 20) return "bg-yellow-500";
    return "bg-green-500";
  });

  readonly showTooltip = computed(() => this.isFocused() && this.isSidebarHovering());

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
    const target = this.apiData().quantity;
    const unit = this.apiData().unit;
    const decimals = unit === "mg" || unit === "µg" ? 0 : 1;
    const duration = 800;
    let start: number | null = null;

    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = ts - start;
      const current = Math.min(target, (progress / duration) * target);
      this.animatedValue.set(parseFloat(current.toFixed(decimals)));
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
