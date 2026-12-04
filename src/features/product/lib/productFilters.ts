import type { Product, ProductCategory } from "../types/product.types";

export type ProductFilters = {
  categories: ProductCategory[];
  maxPrice: number | null; // null = no price cap
  inStockOnly: boolean;
};

export const DEFAULT_FILTERS: ProductFilters = {
  categories: [],
  maxPrice: null,
  inStockOnly: false,
};

export function filterProducts(products: Product[], filters: ProductFilters) {
  return products.filter((product) => {
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(product.category)
    ) {
      return false;
    }

    // Same price the card shows: discounted if present, otherwise regular.
    const price = product.discountedPrice || product.price;
    if (filters.maxPrice !== null && price > filters.maxPrice) return false;

    if (filters.inStockOnly && product.stock <= 0) return false;

    return true;
  });
}

/** Every word typed must appear in the name, brand, category, description, SKU, tags or a variant color. */
export function searchProducts(products: Product[], query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return products;

  return products.filter((p) => {
    const text = [
      p.name,
      p.brand,
      p.category,
      p.description,
      p.sku,
      ...(p.tags ?? []),
      ...(p.variants ?? []).map((v) => v.color),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}