import type { FavoriteItem } from "./types";

const KEY = "recipe-finder-favorites";

export function getFavorites(): FavoriteItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveFavorites(list: FavoriteItem[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function isFavorite(id: string): boolean {
  return getFavorites().some((item) => String(item.id) === String(id));
}

export function toggleFavorite(recipe: FavoriteItem): {
  list: FavoriteItem[];
  saved: boolean;
} {
  const list = getFavorites();
  const exists = list.some((item) => String(item.id) === String(recipe.id));
  const next = exists
    ? list.filter((item) => String(item.id) !== String(recipe.id))
    : [
        {
          id: String(recipe.id),
          title: recipe.title,
          image: recipe.image,
        },
        ...list,
      ];
  saveFavorites(next);
  return { list: next, saved: !exists };
}

export function removeFavorite(id: string): FavoriteItem[] {
  const next = getFavorites().filter((item) => String(item.id) !== String(id));
  saveFavorites(next);
  return next;
}
