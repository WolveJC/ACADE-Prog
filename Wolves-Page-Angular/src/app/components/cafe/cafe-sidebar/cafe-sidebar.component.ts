import { Component, computed, inject, type OnDestroy, type OnInit, signal } from "@angular/core";
import { NUTRITION_DATA } from "../../../data/nutrition";
import type { NutrientItem, NutrientValue } from "../../../models/portfolio.models";
import { CafeApiService } from "../../../services/cafe-api.service";
import { NutritionBarComponent } from "../nutrition-bar/nutrition-bar.component";

const CORE_MACROS = ["Calorías", "Proteínas", "Carbohidratos", "Grasas Totales"];

interface DisplayedNutrient {
  item: NutrientItem;
  apiData: NutrientValue;
}

@Component({
  selector: "app-cafe-sidebar",
  standalone: true,
  imports: [NutritionBarComponent],
  template: `
    <div
      class="bg-moca p-4 rounded-lg shadow-xl border border-pan-tostado lg:h-[calc(100vh-8rem)] lg:overflow-y-auto lg:sticky lg:top-28 transition-all duration-300 ease-in-out flex flex-col"
      (mouseenter)="isHovering.set(true)"
      (mouseleave)="isHovering.set(false)"
    >
      <h3 class="text-xl font-serif font-bold text-pan-tostado mb-4 text-center">
        Nutrición
      </h3>

      @if (api.isNutritionLoading()) {
        <div class="text-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-pan-tostado mx-auto mb-2"></div>
          <p class="text-sm text-pan-tostado">Cargando...</p>
        </div>
      } @else if (displayed().length === 0) {
        <div class="text-center py-8 text-sm text-gray-300 italic">
          {{ api.nutritionError() ? 'No hay datos de nutrición disponibles.' : 'Sin datos nutricionales.' }}
        </div>
      } @else {
        <div class="space-y-1">
          @for (entry of displayed(); track entry.item.name) {
            <app-nutrition-bar
              [staticData]="entry.item"
              [apiData]="entry.apiData"
              [mousePosition]="mousePosition()"
              [isSidebarHovering]="isHovering()"
            />
          }
        </div>
      }
    </div>
  `,
})
export class CafeSidebarComponent implements OnInit, OnDestroy {
  readonly api = inject(CafeApiService);
  readonly mousePosition = signal({ x: 0, y: 0 });
  readonly isHovering = signal(false);

  private frameId: number | null = null;
  private readonly onMouseMove = (e: MouseEvent) => {
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
    this.frameId = requestAnimationFrame(() => {
      this.mousePosition.set({ x: e.clientX, y: e.clientY });
    });
  };

  readonly displayed = computed<DisplayedNutrient[]>(() => {
    const data = this.api.nutritionData();
    if (!data?.totalNutrients) return [];

    const result: DisplayedNutrient[] = [];
    for (const item of NUTRITION_DATA) {
      const info = data.totalNutrients[item.key];
      const isCore = CORE_MACROS.includes(item.name);
      if (!info && !isCore) continue;

      result.push({
        item,
        apiData: {
          quantity: info && typeof info.quantity === "number" ? info.quantity : 0,
          unit: info?.unit || item.unit,
        },
      });
    }
    return result;
  });

  ngOnInit(): void {
    window.addEventListener("mousemove", this.onMouseMove);
  }

  ngOnDestroy(): void {
    window.removeEventListener("mousemove", this.onMouseMove);
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
  }
}
