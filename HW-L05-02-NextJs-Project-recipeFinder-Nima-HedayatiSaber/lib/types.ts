export type RecipeSource = "spoonacular" | "mealdb";

export interface RecipeSummary {
  id: string;
  title: string;
  image: string;
  summary: string;
  source: RecipeSource;
}

export interface RecipeDetail {
  id: string;
  title: string;
  image: string;
  summary: string;
  readyInMinutes: number | null;
  servings: number | null;
  ingredients: string[];
  steps: string[];
  source: RecipeSource;
}

export interface SearchOptions {
  query?: string;
  diet?: string;
  sort?: string;
  offset?: number;
}

export interface SearchResult {
  total: number;
  pageSize: number;
  demoMode?: boolean;
  results: RecipeSummary[];
}

export interface FavoriteItem {
  id: string;
  title: string;
  image: string;
}
