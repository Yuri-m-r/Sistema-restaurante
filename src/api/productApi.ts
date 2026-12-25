// ------------- Import api -------------
import { supabase } from "./supabaseClient";
// ------------- Import utils -------------
import { toCamelCase } from "../utils/toCamelCase";
import { productCategoryOptions } from "../constants/productCategoryOptions";
// ------------- Import types -------------
import type { Product } from "../types/productType";
import { normalizeSearch } from "../utils/normalizeSearch";

// ------------- Get products -------------
export const searchProducts = async (search: string = "") => {
  const term = normalizeSearch(search.trim());

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("name");

  if (error) {
    throw error;
  }

  const products = (data ?? []).map((row) => toCamelCase<Product>(row));

  if (!term) return products;

  // ------------- Filter by name or category -------------
  return products.filter((product) => {
    const categoryLabel =
      productCategoryOptions.find((option) => option.value === product.category)
        ?.label ?? "";

    return [product.name, product.category, categoryLabel].some((text) =>
      normalizeSearch(text).includes(term),
    );
  });
};
