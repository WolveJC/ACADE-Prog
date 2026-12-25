import { Injectable, inject, signal } from "@angular/core";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import {
  EdamamResponse,
  MealDbResponse,
  MealRecipe,
  NutrientValue,
  TriviaResponse,
} from "../models/portfolio.models";

const EDAMAM_TO_SPANISH: Record<string, string> = {
  ENERC_KCAL: "Calorías",
  PROCNT: "Proteínas",
  CHOCDF: "Carbohidratos",
  FAT: "GrasasTotales",
  FASAT: "GrasasSaturadas",
  FAMS: "GrasasMonoinsaturadas",
  FAPU: "GrasasPoliinsaturadas",
  FIBTG: "Fibra",
  SUGAR: "Azúcares",
  NA: "Sodio",
  CHOLE: "Colesterol",
  P: "Fósforo",
  CA: "Calcio",
  FE: "Hierro",
  MG: "Magnesio",
  K: "Potasio",
  ZN: "Zinc",
  VITA_RAE: "VitaminaA",
  VITC: "VitaminaC",
  VITD: "VitaminaD",
  TOCPHA: "VitaminaE",
  VITK1: "VitaminaK",
  VITB6A: "ComplejoB",
};

@Injectable({ providedIn: "root" })
export class CafeApiService {
  private readonly http = inject(HttpClient);

  readonly nutritionData = signal<EdamamResponse | null>(null);
  readonly isNutritionLoading = signal(false);
  readonly nutritionError = signal<string | null>(null);

  getRecipe(): Promise<MealDbResponse> {
    return firstValueFrom(this.http.get<MealDbResponse>("/api/receta"));
  }

  getTrivia(): Promise<TriviaResponse> {
    return firstValueFrom(this.http.get<TriviaResponse>("/api/trivia"));
  }

  getProxiedImageUrl(imageUrl: string): string {
    return `/api/proxy-imagen?url=${encodeURIComponent(imageUrl)}`;
  }

  async fetchNutrition(recipe: MealRecipe): Promise<void> {
    this.isNutritionLoading.set(true);
    try {
      const data = await firstValueFrom(
        this.http.post<EdamamResponse>("/api/nutricion", { recipe })
      );
      this.nutritionData.set(this.normalizeEdamam(data));
      this.nutritionError.set(null);
    } catch (err) {
      this.nutritionData.set(null);
      if (err instanceof HttpErrorResponse) {
        if (err.status === 429) {
          this.nutritionError.set(
            "Ya usaste tu análisis nutricional del día. Vuelve más tarde."
          );
        } else {
          this.nutritionError.set(
            err.error?.error ||
              "El análisis nutricional no está disponible en este momento."
          );
        }
      } else {
        this.nutritionError.set(
          "No se pudo conectar con el servicio nutricional."
        );
      }
    } finally {
      this.isNutritionLoading.set(false);
    }
  }

  private normalizeEdamam(data: EdamamResponse): EdamamResponse {
    const source = data?.totalNutrients || {};
    const mapped: Record<string, NutrientValue> = {};

    for (const [edamamKey, spanishKey] of Object.entries(EDAMAM_TO_SPANISH)) {
      if (source[edamamKey]) {
        mapped[spanishKey] = source[edamamKey];
      }
    }

    if (!mapped["Calorías"] && typeof data?.calories === "number") {
      mapped["Calorías"] = { quantity: data.calories, unit: "kcal" };
    }

    return { ...data, totalNutrients: mapped };
  }
}
