import { parseDbDate } from "@/lib/formatDate";
import type { Product } from "../types/product.types";

const time = (p: Product) => (p.createdAt ? parseDbDate(p.createdAt).getTime() : 0);
const newestFirst = (a: Product, b: Product) => time(b) - time(a);
const mostReviewed = (a: Product, b: Product) => b.reviewCount - a.reviewCount;
const inStock = (p: Product) => p.stock > 0;

export function selectNewArrivals(products: Product[], limit = 4): Product[] {
  const available = products.filter(inStock);
  const flagged = available.filter((p) => p.isNewArrival).sort(newestFirst);
  const rest = available.filter((p) => !p.isNewArrival).sort(newestFirst);
  return [...flagged, ...rest].slice(0, limit);
}

export function selectBestSellers(products: Product[], limit = 4): Product[] {
  const available = products.filter(inStock);
  const tagged = available.filter((p) => p.tags?.includes("Best-Seller"));
  const featured = available.filter(
    (p) => !tagged.includes(p) && p.isFeatured,
  );
  const rest = available
    .filter((p) => !tagged.includes(p) && !p.isFeatured)
    .sort(mostReviewed);
  return [...tagged, ...featured, ...rest].slice(0, limit);
}