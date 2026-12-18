import { supabase } from "@/utils/supabase/client";
import { ProductStatus } from "@/features/product/types/product.types"
import { ProductFormValues } from "@/features/admin/products/schema/product.schema";
import { mapProductFormToDatabase } from "./product.mappers";

// Storefront: published products only.
export async function getProducts() {
  const { data, error } = await supabase()
    .from("Products")
    .select("*")
    .eq("status", "published");

  if (error) {
    throw new Error(error.message);
  }

  return { products: data ?? [] };
}

// Admin: everything, drafts included. RLS only returns drafts to admins.
export async function getAdminProducts() {
  const { data, error } = await supabase().from("Products").select("*");

  if (error) {
    throw new Error(error.message);
  }

  return { products: data ?? [] };
}

export async function getProduct(id: string) {
  const { data, error } = await supabase()
    .from("Products")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw Error(error.message);
  }

  return data;
}

export async function createProduct(data: ProductFormValues, status: ProductStatus) {
  const product = mapProductFormToDatabase(data, status);

  const { data: createdProduct, error } = await supabase()
    .from("Products")
    .insert(product)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return createdProduct;
}

export async function updateProduct(id: string, formData: ProductFormValues, status: ProductStatus) {
  const product = mapProductFormToDatabase(formData, status);

  const { data, error } = await supabase()
    .from("Products")
    .update(product)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function setProductStatus(id: string, status: ProductStatus) {
  const { data, error } = await supabase()
    .from("Products")
    .update({ status, updatedAt: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  // RLS blocks the update silently (0 rows) for non-admins
  if (!data) throw new Error("Update not allowed for this account.");
}

export async function deleteProduct(id: string) {
  const { data, error } = await supabase()
    .from("Products")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    // 23503 = foreign key violation: the product is on past orders
    if (error.code === "23503") {
      throw new Error("This product is on existing orders, so it can't be deleted. Move it to draft instead.");
    }
    throw new Error(error.message);
  }
  if (!data?.length) throw new Error("Delete not allowed for this account.");
}
