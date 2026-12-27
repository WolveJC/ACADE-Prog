import { Component, computed, inject, input, output, signal } from "@angular/core";
import { MealRecipe } from "../../../models/portfolio.models";
import { CafeApiService } from "../../../services/cafe-api.service";

@Component({
  selector: "app-recipe-card",
  standalone: true,
  template: `
    @if (isLoading()) {
      <div class="bg-moca/90 text-leche-crema rounded-xl p-8 shadow-xl border border-pan-tostado text-center">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-pan-tostado mx-auto mb-3"></div>
        <p class="font-serif text-lg">Preparando la receta del día...</p>
      </div>
    } @else if (error() || !recipe()) {
      <div class="bg-moca/90 text-leche-crema rounded-xl p-8 shadow-xl border border-pan-tostado text-center">
        <p class="font-serif text-lg mb-4">
          {{ error() || "No se pudo cargar la receta del día." }}
        </p>
        <button
          type="button"
          (click)="reload.emit()"
          class="px-5 py-2 rounded-full bg-pan-tostado text-cafe-oscuro font-semibold hover:bg-white transition"
        >
          Reintentar
        </button>
      </div>
    } @else {
      <article class="bg-moca text-leche-crema rounded-xl shadow-2xl border border-pan-tostado overflow-hidden">
        @if (imageSrc()) {
          <div class="w-full h-64 sm:h-80 overflow-hidden bg-cafe-oscuro">
            <img
              [src]="imageSrc()"
              [alt]="recipe()!.strMeal"
              (error)="onImageError()"
              class="w-full h-full object-cover"
            />
          </div>
        }

        <div class="p-6 sm:p-8 space-y-6">
          <div class="flex flex-wrap items-start justify-between gap-4 border-b border-pan-tostado/40 pb-4">
            <div>
              <h2 class="text-2xl sm:text-3xl font-serif font-bold text-pan-tostado">
                {{ recipe()!.strMeal }}
              </h2>
              <div class="flex flex-wrap gap-2 mt-2 text-xs font-semibold">
                @if (recipe()!.strCategory) {
                  <span class="px-3 py-1 rounded-full bg-cafe-oscuro text-pan-tostado">
                    {{ recipe()!.strCategory }}
                  </span>
                }
                @if (recipe()!.strArea) {
                  <span class="px-3 py-1 rounded-full bg-pan-tostado/20 text-leche-crema border border-pan-tostado/40">
                    {{ recipe()!.strArea }}
                  </span>
                }
              </div>
            </div>

            <button
              type="button"
              (click)="reload.emit()"
              class="px-4 py-2 rounded-full bg-pan-tostado text-cafe-oscuro font-semibold text-sm hover:bg-white transition shadow"
            >
              Otra receta
            </button>
          </div>

          <section>
            <h3 class="text-lg font-serif font-bold text-pan-tostado mb-3">
              Ingredientes
            </h3>
            <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              @for (item of ingredients(); track $index) {
                <li class="flex items-center gap-2 bg-cafe-oscuro/40 px-3 py-1.5 rounded-md">
                  <span class="w-1.5 h-1.5 rounded-full bg-pan-tostado shrink-0"></span>
                  <span>{{ item.measure ? item.measure + ' ' : '' }}{{ item.name }}</span>
                </li>
              }
            </ul>
          </section>

          @if (recipe()!.strInstructions) {
            <section>
              <h3 class="text-lg font-serif font-bold text-pan-tostado mb-3">
                Preparación
              </h3>
              <p class="text-sm leading-relaxed whitespace-pre-line text-leche-crema/95">
                {{ recipe()!.strInstructions }}
              </p>
            </section>
          }
        </div>
      </article>
    }
  `,
})
export class RecipeCardComponent {
  readonly recipe = input<MealRecipe | null>(null);
  readonly isLoading = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly reload = output<void>();

  private readonly api = inject(CafeApiService);
  private readonly imageFailed = signal(false);

  readonly ingredients = computed(() => {
    const meal = this.recipe();
    if (!meal) return [];
    const list: { name: string; measure: string }[] = [];
    for (let i = 1; i <= 20; i++) {
      const name = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (name && name.trim()) {
        list.push({ name: name.trim(), measure: (measure || "").trim() });
      }
    }
    return list;
  });

  readonly imageSrc = computed(() => {
    const thumb = this.recipe()?.strMealThumb;
    if (!thumb) return "";
    return this.imageFailed() ? thumb : this.api.getProxiedImageUrl(thumb);
  });

  onImageError(): void {
    if (!this.imageFailed()) {
      this.imageFailed.set(true);
    }
  }
}
