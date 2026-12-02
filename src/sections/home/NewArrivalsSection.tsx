"use client";

import { useMemo } from "react";
import SectionLayout from "@/components/layout/SectionLayout";
import ProductShowcase from "@/features/product/components/ProductShowcase";
import { useProducts } from "@/features/product/hooks/useProducts";
import { selectNewArrivals } from "@/features/product/lib/homeProducts";

const NewArrivalsSection = () => {
  const { data: products = [], isLoading, error } = useProducts();
  const latest = useMemo(() => selectNewArrivals(products), [products]);

  return (
    <SectionLayout className="flex flex-col items-center @container">
      <SectionLayout.Tag>Just Dropped</SectionLayout.Tag>
      <SectionLayout.Heading>New Arrivals</SectionLayout.Heading>
      <ProductShowcase
        products={latest}
        isLoading={isLoading}
        error={error}
        emptyText="New arrivals will appear here soon."
      />
    </SectionLayout>
  );
};

export default NewArrivalsSection;