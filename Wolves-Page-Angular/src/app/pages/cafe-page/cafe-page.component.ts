import { Component, OnInit, inject, signal } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { CafeSidebarComponent } from "../../components/cafe/cafe-sidebar/cafe-sidebar.component";
import { RecipeCardComponent } from "../../components/cafe/recipe-card/recipe-card.component";
import { TriviaWidgetComponent } from "../../components/cafe/trivia-widget/trivia-widget.component";
import { CafeApiService } from "../../services/cafe-api.service";
import { MealRecipe } from "../../models/portfolio.models";

@Component({
  selector: "app-cafe-page",
  standalone: true,
  imports: [CafeSidebarComponent, RecipeCardComponent, TriviaWidgetComponent],
  template: `
    <div class="min-h-[calc(100vh-4rem)] bg-leche-crema text-cafe-oscuro px-4 sm:px-8 py-8">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="text-center">
          <h1 class="text-3xl sm:text-4xl font-serif font-bold text-cafe-oscuro">
            Bienvenido al Café
          </h1>
          <p class="text-moca mt-2">
            Una pausa cálida con la receta del día y una curiosidad culinaria.
          </p>
        </div>

        @if (api.nutritionError()) {
          <div class="bg-pan-tostado/80 border-l-4 border-cafe-oscuro text-cafe-oscuro px-4 py-3 rounded-md shadow text-sm">
            {{ api.nutritionError() }}
          </div>
        }

        <div class="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 items-start">
          <app-cafe-sidebar />

          <div class="space-y-6">
            <app-recipe-card
              [recipe]="recipe()"
              [isLoading]="isRecipeLoading()"
              [error]="recipeError()"
              (reload)="loadRecipe()"
            />
            <app-trivia-widget />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CafePageComponent implements OnInit {
  readonly api = inject(CafeApiService);

  readonly recipe = signal<MealRecipe | null>(null);
  readonly isRecipeLoading = signal(true);
  readonly recipeError = signal<string | null>(null);

  ngOnInit(): void {
    this.loadRecipe();
  }

  async loadRecipe(): Promise<void> {
    this.isRecipeLoading.set(true);
    this.recipeError.set(null);
    try {
      const data = await this.api.getRecipe();
      const meal = data?.meals?.[0];
      if (!meal) {
        throw new Error("No se encontró ninguna receta.");
      }
      this.recipe.set(meal);
      void this.api.fetchNutrition(meal);
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 429) {
        this.recipeError.set("Ya alcanzaste el límite de recetas por ahora.");
      } else {
        this.recipeError.set(
          "No se pudo cargar la receta del día. Intenta más tarde."
        );
      }
    } finally {
      this.isRecipeLoading.set(false);
    }
  }
}
