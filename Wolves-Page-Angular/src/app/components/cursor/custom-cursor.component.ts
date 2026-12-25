import {
  Component,
  OnDestroy,
  OnInit,
  computed,
  effect,
  input,
  signal,
} from "@angular/core";

type CursorState = "trunk" | "leaf" | "flower" | "coffee" | "bread";

const ICON_CYCLE_INTERVAL = 5000;
const SPIN_DURATION = 300;

@Component({
  selector: "app-custom-cursor",
  standalone: true,
  template: `
    <div
      class="fixed top-0 left-0 pointer-events-none z-[9999]"
      [style.transform]="'translate(' + x() + 'px, ' + y() + 'px)'"
      style="transition: transform 0.05s linear"
    >
      <div
        class="absolute top-0 left-0 w-6 h-6"
        [style.transform]="innerTransform()"
        style="transition: transform 300ms ease-in-out"
      >
        <img
          [src]="iconSrc()"
          [alt]="altText()"
          class="w-full h-full object-contain"
        />
      </div>
    </div>
  `,
})
export class CustomCursorComponent implements OnInit, OnDestroy {
  readonly isCafePage = input<boolean>(false);

  readonly x = signal(-100);
  readonly y = signal(-100);
  readonly cursorState = signal<CursorState>("trunk");
  readonly isSpinning = signal(false);

  private cycleId: ReturnType<typeof setInterval> | null = null;
  private spinTimeout: ReturnType<typeof setTimeout> | null = null;

  private readonly onMouseMove = (e: MouseEvent) => {
    this.x.set(e.clientX);
    this.y.set(e.clientY);

    if (this.isCafePage()) return;

    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.closest(".flower-trigger")) {
      this.cursorState.set("flower");
    } else if (
      target.closest(".leaf-trigger") ||
      target.closest("a") ||
      target.closest("button")
    ) {
      this.cursorState.set("leaf");
    } else {
      this.cursorState.set("trunk");
    }
  };

  readonly iconSrc = computed(() => {
    switch (this.cursorState()) {
      case "leaf":
        return "/assets/cursor/leaf_32x32.png";
      case "flower":
        return "/assets/cursor/flower_32x32.png";
      case "coffee":
        return "/assets/cursor/coffee_32x32.png";
      case "bread":
        return "/assets/cursor/bread_32x32.png";
      default:
        return "/assets/cursor/wood_32x32.png";
    }
  });

  readonly altText = computed(() => {
    switch (this.cursorState()) {
      case "leaf":
        return "Hoja";
      case "flower":
        return "Flor";
      case "coffee":
        return "Café";
      case "bread":
        return "Pan";
      default:
        return "Tronco";
    }
  });

  readonly innerTransform = computed(() => {
    let scale = "scale(1)";
    switch (this.cursorState()) {
      case "leaf":
        scale = "scale(1.4)";
        break;
      case "bread":
        scale = "scale(1.2)";
        break;
      case "flower":
        scale = "scale(1)";
        break;
    }
    const rotation = this.isSpinning() ? "rotate(360deg)" : "rotate(0deg)";
    return `translate(-50%, -50%) ${scale} ${rotation}`;
  });

  constructor() {
    effect(() => {
      const cafe = this.isCafePage();
      this.stopCycle();

      if (cafe) {
        this.cursorState.set("coffee");
        this.cycleId = setInterval(() => {
          this.isSpinning.set(true);
          this.spinTimeout = setTimeout(() => {
            this.cursorState.update((prev) =>
              prev === "coffee" ? "bread" : "coffee"
            );
            this.isSpinning.set(false);
          }, SPIN_DURATION);
        }, ICON_CYCLE_INTERVAL);
      } else {
        this.cursorState.set("trunk");
      }
    });
  }

  ngOnInit(): void {
    window.addEventListener("mousemove", this.onMouseMove);
  }

  ngOnDestroy(): void {
    window.removeEventListener("mousemove", this.onMouseMove);
    this.stopCycle();
  }

  private stopCycle(): void {
    if (this.cycleId) {
      clearInterval(this.cycleId);
      this.cycleId = null;
    }
    if (this.spinTimeout) {
      clearTimeout(this.spinTimeout);
      this.spinTimeout = null;
    }
    this.isSpinning.set(false);
  }
}
