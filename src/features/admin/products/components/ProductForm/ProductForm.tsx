import { FieldErrors, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from '@/components';
import { useProductFormToggle } from '../../provider/ProductFormToggleContext';
import { X } from 'lucide-react';
import ProductDetails from './ProductDetails';
import ProductPricing from './ProductPricing';
import ProductImage from './ProductImage';
import ProductVariants from './ProductVariants';
import ProductTags from './ProductTags';
import { ProductFormValues, draftSchema, productSchema } from "../../schema/product.schema";
import { PRODUCT_CATEGORIES, PRODUCT_TAGS } from "../../constants/product.constants";
import { createProduct, getProduct, updateProduct } from "@/features/product/api/product.services";
import { useEffect, useState } from "react";
import { mapProductFromDatabase } from "@/features/product/api/product.mappers";
import type { ProductStatus } from "@/features/product/types/product.types";
import { useRefreshProducts } from "../../hooks/useProductActions";

const emptyValues: ProductFormValues = {
  name: "", slug: "", description: "", category: "Clothing", brand: "",
  price: 0, discountedPrice: undefined, stock: 0, sku: "",
  image: { id: "", src: "", alt: "" },
  variants: [], tags: [], isFeatured: false, isNewArrival: false,
};

// Empty number inputs come back as NaN (valueAsNumber). Drafts skip full validation,
// so clean those up before saving.
const finite = (n: unknown) => (Number.isFinite(n) ? (n as number) : undefined);
const cleanDraft = (v: ProductFormValues): ProductFormValues => ({
  ...v,
  price: finite(v.price) ?? 0,
  stock: finite(v.stock) ?? 0,
  discountedPrice: finite(v.discountedPrice),
});

const ProductForm = () => {
  const { action, productId, isOpen, CloseProductForm } = useProductFormToggle();
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyValues,
  });

  const { reset } = form;
  const refreshProducts = useRefreshProducts();
  const [submitting, setSubmitting] = useState<ProductStatus | null>(null);
  const [submitError, setSubmitError] = useState("");

  const onInvalid = (errors: FieldErrors<ProductFormValues>) => {
    console.log("FORM ERRORS:", errors);
  };

  const close = () => {
    setSubmitError("");
    CloseProductForm();
  };

  const save = async (data: ProductFormValues, status: ProductStatus) => {
    setSubmitting(status);
    setSubmitError("");
    try {
      if (action === "edit" && productId) {
        await updateProduct(productId, data, status);
      } else {
        await createProduct(data, status);
      }
      await refreshProducts();
      close();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not save the product.");
    } finally {
      setSubmitting(null);
    }
  };

  // Publish: full validation.
  const onPublish = form.handleSubmit((data) => save(data, "published"), onInvalid);

  // Save as draft: only name, slug, SKU and category are required.
  const onSaveDraft = async () => {
    form.clearErrors();
    const values = form.getValues();
    const check = draftSchema.safeParse(values);
    if (!check.success) {
      check.error.issues.forEach((issue) => {
        form.setError(issue.path[0] as "name" | "slug" | "sku" | "category", {
          message: issue.message,
        });
      });
      return;
    }
    await save(cleanDraft(values), "draft");
  };

  useEffect(() => {
    if (!isOpen) return;

    if (action === "add") {
      reset(emptyValues);
      return;
    }
    if (!productId) return;

    let cancelled = false;
    (async () => {
      try {
        const row = await getProduct(productId);
        if (cancelled) return;
        const p = mapProductFromDatabase(row);
        reset({
          name: p.name, slug: p.slug, description: p.description,
          category: p.category, brand: p.brand, price: p.price,
          discountedPrice: p.discountedPrice, stock: p.stock, sku: p.sku,
          image: p.image, variants: p.variants, tags: p.tags,
          isFeatured: p.isFeatured, isNewArrival: p.isNewArrival,
        });
      } catch (e) {
        if (!cancelled) {
          console.error("Failed to load product:", e);
        }
      }
    })();

    return () => { cancelled = true; };
  }, [action, productId, isOpen, reset]);

  return (
    <FormProvider {...form}>
      <div className="bg-background inset-0 overflow-y-auto">
        <form className="flex flex-col flex-5 gap-6 p-8" onSubmit={onPublish}>
          <h1 className="flex items-center justify-between text-4xl font-serif capitalize">
            {action} Product
            <Button type="button" variant="ghost" size="icon" onClick={close}>
              <X size={16} className="cursor-pointer" />
            </Button>
          </h1>
          <ProductDetails categories={PRODUCT_CATEGORIES} />
          <ProductPricing />
          <ProductImage />
          <ProductVariants />
          <ProductTags tags={PRODUCT_TAGS} />
          {submitError && (
            <p role="alert" className="text-sm text-destructive self-end">
              {submitError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              className="w-fit"
              onClick={onSaveDraft}
              disabled={submitting !== null}
            >
              {submitting === "draft" ? "Saving..." : "Save as draft"}
            </Button>
            <Button type="submit" className="w-fit" disabled={submitting !== null}>
              {submitting === "published" ? "Publishing..." : "Publish"}
            </Button>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}

export default ProductForm