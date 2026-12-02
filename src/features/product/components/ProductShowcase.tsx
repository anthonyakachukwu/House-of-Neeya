"use client";

import { Heart } from "lucide-react";
import { Button } from "@/components";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";
import type { Product } from "../types/product.types";
import ProductCard from "./ProductCard";
import ProductCardLoader from "./ProductCardLoader";
import ProductGrid from "./ProductGrid";

type ProductShowcaseProps = {
  products: Product[];
  isLoading: boolean;
  error?: Error | null;
  emptyText: string;
  /** Number of skeleton cards while loading. */
  count?: number;
};

const note = "w-full py-10 text-center text-sm text-foreground/60";

export default function ProductShowcase({
  products,
  isLoading,
  error,
  emptyText,
  count = 4,
}: ProductShowcaseProps) {
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { addToCart } = useCartStore();

  if (isLoading) {
    return (
      <ProductGrid>
        {Array.from({ length: count }, (_, i) => (
          <ProductCardLoader key={i} />
        ))}
      </ProductGrid>
    );
  }
  if (error) {
    return (
      <p role="alert" className={note}>
        We could not load products right now. Please refresh the page.
      </p>
    );
  }
  if (products.length === 0) return <p className={note}>{emptyText}</p>;

  return (
    <ProductGrid>
      {products.map((product) => {
        const inWishlist = isInWishlist(product.id);
        return (
          <ProductCard key={product.id}>
            {(selectedOption, handleClick) => {
              const needsOption =
                !!product.variants?.length &&
                !selectedOption.color &&
                !selectedOption.size;
              return (
                <>
                  <ProductCard.Image src={product.image.src} alt={product.image.alt} />
                  <ProductCard.Tags>
                    {product.tags?.map((tag) => (
                      <ProductCard.Tag key={tag}>{tag}</ProductCard.Tag>
                    ))}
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
                      {product.variants?.map((variant, key) => (
                        <ProductCard.VariantOption
                          key={key}
                          variant={variant}
                          selectedOption={selectedOption}
                          handleClick={() => handleClick(variant)}
                        />
                      ))}
                    </ProductCard.VariantGroup>
                  </ProductCard.VariantSelector>
                  <ProductCard.Content>
                    <ProductCard.Category>{product.category}</ProductCard.Category>
                    <ProductCard.Name>{product.name}</ProductCard.Name>
                    <ProductCard.Price product={product} />
                    <ProductCard.Description>{product.description}</ProductCard.Description>
                    <Button
                      variant="secondary"
                      disabled={needsOption || product.stock === 0}
                      onClick={() =>
                        addToCart({
                          ...product,
                          color: selectedOption.color,
                          size: selectedOption.size,
                          quantity: 0,
                        })
                      }
                    >
                      {product.stock === 0
                        ? "Sold Out"
                        : needsOption
                          ? "Select an Option"
                          : "Add to Cart"}
                    </Button>
                  </ProductCard.Content>
                </>
              );
            }}
          </ProductCard>
        );
      })}
    </ProductGrid>
  );
}