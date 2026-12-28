export interface Project {
  id: string;
  title: string;
  imageUrl: string;
  description: string;
  repoLink: string;
}

export interface Skill {
  name: string;
  percentage: number;
  iconType: "image" | "cpp" | "js" | "html" | "css";
  iconSrc?: string;
  iconColor: string;
  barColor?: string;
}

export interface NutrientItem {
  name: string;
  key: string;
  unit: string;
  iconColor: string;
  barColor: string;
  symbol: string;
}

export interface NutrientValue {
  quantity: number;
  unit: string;
}

export interface EdamamResponse {
  calories?: number;
  totalNutrients: Record<string, NutrientValue>;
}

export interface MealRecipe {
  strMeal: string;
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  strMealThumb?: string;
  [key: string]: string | undefined;
}

export interface MealDbResponse {
  meals: MealRecipe[] | null;
}

export interface TriviaResponse {
  text: string;
}
