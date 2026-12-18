"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProduct, setProductStatus } from "@/features/product/api/product.services";
import { productKeys } from "@/features/product/hooks/useProducts";
import type { ProductStatus } from "@/features/product/types/product.types";

/** Refetches everything that shows products: admin table, dashboard, storefront. */
export function useRefreshProducts() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
    ]);
}

export function useProductActions() {
  const refresh = useRefreshProducts();

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ProductStatus }) =>
      setProductStatus(id, status),
    onSuccess: refresh,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: refresh,
  });

  const busyId = statusMutation.isPending
    ? statusMutation.variables?.id
    : deleteMutation.isPending
      ? deleteMutation.variables
      : null;

  return {
    busyId,
    error: statusMutation.error ?? deleteMutation.error,
    setStatus: (id: string, status: ProductStatus) => {
      deleteMutation.reset();
      statusMutation.mutate({ id, status });
    },
    remove: (id: string) => {
      statusMutation.reset();
      deleteMutation.mutate(id);
    },
  };
}