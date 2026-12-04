import type { ProductCategory } from "../types/product.types";
import { DEFAULT_FILTERS, type ProductFilters } from "./productFilters";
import { SORT_OPTIONS, type SortOption } from "./productSort";

export const PRODUCTS_PER_PAGE = 12;

export type ShopUrlState = {
  q: string;
  filters: ProductFilters;
  sort: SortOption;
  page: number;
};

// Readable slugs instead of "Men's Footwear" in the URL.
const SLUG_TO_CATEGORY: Record<string, ProductCategory> = {
  "mens-footwear": "Men's Footwear",
  "womens-footwear": "Women's Footwear",
  clothing: "Clothing",
  handbags: "Handbags",
};
const CATEGORY_TO_SLUG = Object.fromEntries(
  Object.entries(SLUG_TO_CATEGORY).map(([slug, category]) => [category, slug]),
) as Record<ProductCategory, string>;

export function parseShopParams(params: { get(name: string): string | null }): ShopUrlState {
  const q = (params.get("q") ?? "").trim().slice(0, 100);

  const categories = (params.get("category") ?? "")
    .split(",")
    .map((slug) => SLUG_TO_CATEGORY[slug])
    .filter((c): c is ProductCategory => Boolean(c));

  const max = Number(params.get("maxPrice"));
  const maxPrice = Number.isFinite(max) && max > 0 ? Math.round(max) : null;

  const sortParam = params.get("sort");
  const sort = SORT_OPTIONS.some((o) => o.value === sortParam)
    ? (sortParam as SortOption)
    : "featured";

  const pageNumber = Number.parseInt(params.get("page") ?? "1", 10);
  const page = Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1;

  return {
    q,
    filters: { categories, maxPrice, inStockOnly: params.get("inStock") === "1" },
    sort,
    page,
  };
}

export function buildShopQuery(state: ShopUrlState): string {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.filters.categories.length) {
    p.set("category", state.filters.categories.map((c) => CATEGORY_TO_SLUG[c]).join(","));
  }
  if (state.filters.maxPrice !== null) p.set("maxPrice", String(state.filters.maxPrice));
  if (state.filters.inStockOnly) p.set("inStock", "1");
  if (state.sort !== "featured") p.set("sort", state.sort);
  if (state.page > 1) p.set("page", String(state.page));
  return p.toString();
}

export { DEFAULT_FILTERS };