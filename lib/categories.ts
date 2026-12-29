import { API_URL } from "@/lib/api";

export type Category = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedExamples: string[];
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ActiveCategoriesResult = {
  categories: Category[];
  unavailable: boolean;
};

export async function getActiveCategories(): Promise<ActiveCategoriesResult> {
  try {
    const response = await fetch(`${API_URL}/api/categories`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return { categories: [], unavailable: true };
    }

    const payload = (await response.json().catch(() => null)) as {
      data?: unknown;
    } | null;

    if (!Array.isArray(payload?.data)) {
      return { categories: [], unavailable: true };
    }

    const categories = payload.data.filter(
      (item): item is Category =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Category).name === "string" &&
        typeof (item as Category).slug === "string"
    );

    return { categories, unavailable: false };
  } catch {
    return { categories: [], unavailable: true };
  }
}

export function formatPricePerKg(pricePerKg: number) {
  const value = Number.isFinite(pricePerKg) ? pricePerKg : 0;
  return `$${value.toFixed(2)}/kg`;
}
