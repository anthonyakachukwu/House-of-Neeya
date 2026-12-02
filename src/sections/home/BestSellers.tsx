"use client";

import { useMemo } from "react";
import SectionLayout from "@/components/layout/SectionLayout";
import ProductShowcase from "@/features/product/components/ProductShowcase";
import { useProducts } from "@/features/product/hooks/useProducts";
import { selectBestSellers } from "@/features/product/lib/homeProducts";

const BestSellers = () => {
  const { data: products = [], isLoading, error } = useProducts();
  const bestSellers = useMemo(() => selectBestSellers(products), [products]);

  return (
    <SectionLayout className="flex flex-col items-center bg-white @container">
      <SectionLayout.Tag>Most Loved</SectionLayout.Tag>
      <SectionLayout.Heading>Best Sellers</SectionLayout.Heading>
      <SectionLayout.Subheading className="text-center text-foreground/40">
        The pieces our customers keep coming back for.
      </SectionLayout.Subheading>
      <ProductShowcase
        products={bestSellers}
        isLoading={isLoading}
        error={error}
        emptyText="Our best sellers will appear here soon."
      />
    </SectionLayout>
  );
};

export default BestSellers;