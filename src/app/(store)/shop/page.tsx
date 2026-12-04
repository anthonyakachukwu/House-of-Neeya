"use client";

import { Suspense, useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Loader from "@/components/ui/Loader";
import ShopSearch from "@/features/product/components/ShopSearch";
import { filterProducts, searchProducts } from "@/features/product/lib/productFilters";
import {
  PRODUCTS_PER_PAGE,
  buildShopQuery,
  parseShopParams,
  type ShopUrlState,
} from "@/features/product/lib/shopUrlState";
import { Button } from "@/components";
import SectionLayout from "@/components/layout/SectionLayout";
import PageNavigator from "@/components/ui/PageNavigator";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";
import ProductCard from "@/features/product/components/ProductCard";
import ProductCardLoader from "@/features/product/components/ProductCardLoader";
import ProductGrid from "@/features/product/components/ProductGrid";
import ProductFilter from "@/features/product/components/ProductFilter";
import { FilterIcon, FilterXIcon, Heart } from "lucide-react";
import { useProducts } from "@/features/product/hooks/useProducts";
import {
  SORT_OPTIONS,
  SortOption,
  sortProducts,
} from "@/features/product/lib/productSort";
import Select from "@/components/ui/SelectInput";
import {
  FilterToggleProvider,
  useFilterToggle,
} from "@/features/product/provider/filterMenuToggleContext";
import ErrorState from "@/components/ui/ErrorState";

export default function Home() {
  return (
    <FilterToggleProvider>
      <Suspense fallback={<Loader />}>
        <Shop />
      </Suspense>
    </FilterToggleProvider>
  );
}

function Shop() {
  const { isOpen, toggleFilter } = useFilterToggle();
  const { data: products = [], isLoading: loading, error } = useProducts();
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { addToCart } = useCartStore();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const state = useMemo(() => parseShopParams(searchParams), [searchParams]);
  const { q, filters, sort, page } = state;

  const update = useCallback(
    (patch: Partial<ShopUrlState>, options?: { push?: boolean; keepScroll?: boolean }) => {
      const next = { ...state, ...patch };
      if (!("page" in patch)) next.page = 1; // any change except paging goes back to page 1
      const query = buildShopQuery(next);
      const url = query ? `${pathname}?${query}` : pathname;
      const navigate = options?.push ? router.push : router.replace;
      navigate(url, { scroll: !options?.keepScroll });
    },
    [state, pathname, router],
  );

  const filteredProducts = useMemo(
    () => filterProducts(searchProducts(products, q), filters),
    [products, q, filters],
  );

  const priceCeiling = useMemo(() => {
    const highest = Math.max(0, ...products.map((p) => p.price));
    return Math.max(1000, Math.ceil(highest / 1000) * 1000);
  }, [products]);

  const sortedProducts = useMemo(
    () => sortProducts(filteredProducts, sort),
    [filteredProducts, sort],
  );

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  // A shared link with page=9 on a 2-page result lands on the last page.
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const paginatedProducts = sortedProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);

  const handleFiltersChange = (next: typeof filters) =>
    update({ filters: next }, { keepScroll: true });

  const sortSelect = (
    <Select
      className="text-xs"
      aria-label="Sort products"
      value={sort}
      onChange={(e) => update({ sort: e.target.value as SortOption }, { keepScroll: true })}
    >
      {SORT_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );

  const toolbar = (statusText: string) => (
    <div className="flex flex-col md:flex-row w-full md:items-center md:justify-between gap-4 my-4 py-2 text-xs text-foreground/60">
      <div className="flex items-center gap-4">
        {isOpen ? (
          <FilterXIcon width={18} strokeWidth={1.5} className="cursor-pointer hover:text-foreground" onClick={toggleFilter} />
        ) : (
          <FilterIcon width={18} strokeWidth={1.5} className="cursor-pointer hover:text-foreground" onClick={toggleFilter} />
        )}
        {statusText}
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <ShopSearch key={q} value={q} onSearch={(query) => update({ q: query }, { push: true })} />
        {sortSelect}
      </div>
    </div>
  );

  return (
    <>
      <SectionLayout className="relative text-center overflow-hidden py-8!">
        <div className="flex flex-col items-center justify-center">
          <SectionLayout.Tag className="mb-6 text-xs">The Collection</SectionLayout.Tag>
          <SectionLayout.Heading className="italic text-[clamp(36px,6vw,68px)]">
            Shop All Wears
          </SectionLayout.Heading>
        </div>
      </SectionLayout>
      <SectionLayout className="flex flex-col md:flex-row gap-8 py-0!">
        {isOpen && (
          <ProductFilter
            isOpen={isOpen}
            filters={filters}
            onChange={handleFiltersChange}
            priceCeiling={priceCeiling}
          />
        )}
        {loading ? (
          <div className="flex flex-col w-full @container">
            {toolbar("Loading....")}
            <ProductGrid>
              {[...Array(12)].map((_, index) => {
                return <ProductCardLoader key={index} />;
              })}
            </ProductGrid>
          </div>
        ) : (
          <div className="flex flex-col w-full @container">
            {toolbar(`Showing ${filteredProducts.length} of ${products.length} products`)}   {/* loaded branch */}
            {error && <ErrorState error={error.message} />}
            {!error && filteredProducts.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-12 text-center text-sm text-foreground/60">
                <p>{q ? `No products match "${q}".` : "No products match these filters."}</p>
                <button
                  type="button"
                  onClick={() => router.replace(pathname)}
                  className="cursor-pointer underline underline-offset-4"
                >
                  Clear search and filters
                </button>
              </div>
            )}
            <ProductGrid>
              {paginatedProducts.map((product) => {
                const inWishlist = isInWishlist(product.id);

                return (
                  <ProductCard key={product.id}>
                    {(selectedOption, handleClick) => {
                      return (
                        <>
                          <ProductCard.Image
                            src={product.image.src}
                            alt={product.image.alt}
                          />
                          <ProductCard.Tags>
                            {product.tags?.map((tag) => {
                              return (
                                <ProductCard.Tag key={tag}>
                                  {tag}
                                </ProductCard.Tag>
                              );
                            })}
                          </ProductCard.Tags>
                          <ProductCard.Wishlist
                            isActive={inWishlist}
                            onClick={() => toggleWishlist(product)}
                          >
                            <Heart
                              size={16}
                              className={
                                inWishlist
                                  ? "fill-red-600 stroke-red-600"
                                  : "fill-none stroke-foreground"
                              }
                            />
                          </ProductCard.Wishlist>
                          <ProductCard.VariantSelector>
                            <ProductCard.VariantGroup>
                              {product.variants?.map((variant, key) => {
                                return (
                                  variant && (
                                    <ProductCard.VariantOption
                                      key={key}
                                      variant={variant}
                                      selectedOption={selectedOption}
                                      handleClick={() => handleClick(variant)}
                                    />
                                  )
                                );
                              })}
                            </ProductCard.VariantGroup>
                          </ProductCard.VariantSelector>
                          <ProductCard.Content>
                            <ProductCard.Category>
                              {product.category}
                            </ProductCard.Category>
                            <ProductCard.Name>{product.name}</ProductCard.Name>
                            <ProductCard.Price product={product} />
                            <ProductCard.Description>
                              {product.description}
                            </ProductCard.Description>
                            <Button
                              variant="secondary"
                              disabled={!!product.variants?.length && !selectedOption.color && !selectedOption.size || product.stock === 0}
                              onClick={() =>
                                addToCart({
                                  ...product,
                                  color: selectedOption.color,
                                  size: selectedOption.size,
                                  quantity: 0,
                                })
                              }
                            >
                              {product.stock === 0 ? "Sold Out" : !!product.variants?.length && !selectedOption.color && !selectedOption.size ? "Select an Option" : "Add to Cart"}
                            </Button>
                          </ProductCard.Content>
                        </>
                      );
                    }}
                  </ProductCard>
                );
              })}
            </ProductGrid>
            <PageNavigator
              onPageClick={(n) => update({ page: n }, { push: true })}
              onNextPage={() => update({ page: currentPage + 1 }, { push: true })}
              onPrevPage={() => update({ page: currentPage - 1 }, { push: true })}
              currentPage={currentPage}
              totalPages={totalPages}
              className="py-6"
            />
          </div>
        )}
      </SectionLayout>
    </>
  );
}
