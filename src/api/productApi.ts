// ------------- Import api -------------
import { supabase } from "./supabaseClient";
// ------------- Import utils -------------
import { toCamelCase } from "../utils/toCamelCase";
import { InUseError } from "../errors/InUseError";
import { productCategoryOptions } from "../constants/productCategoryOptions";
// ------------- Import types -------------
import type { Product, NewProduct, EditedProduct } from "../types/productType";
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
// ------------- Delete products -------------
export const deleteProduct = async (id: string) => {
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      throw new InUseError(
        "Não é possível excluir este produto porque ele está sendo utilizado em uma ficha técnica.",
      );
    }

    throw error;
  }

  if (!data) {
    throw new Error(
      "Produto não encontrado ou você não tem permissão para excluí-lo.",
    );
  }

  return toCamelCase<Product>(data);
};

// ------------- Create products -------------
export const createProduct = async (product: NewProduct) => {
  const { data, error } = await supabase
    .from("products")
    .insert({
      name: product.name,
      unit: product.unit,
      cost: product.cost,
      category: product.category,
    })
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      throw new InUseError("Não é possível criar um produto com o mesmo nome.");
    }

    throw error;
  }

  if (!data) {
    throw new Error("A criação do produto não retornou dados.");
  }

  return toCamelCase<Product>(data);
};

// ------------- Update products -------------
export const updateProduct = async (product: EditedProduct) => {
  const { data, error } = await supabase
    .from("products")
    .update({
      name: product.name,
      unit: product.unit,
      cost: product.cost,
      category: product.category,
    })
    .eq("id", product.id)
    .select()
    .maybeSingle();
  if (error) {
    if (error.code === "23505") {
      throw new InUseError("Já existe um cadastro com este nome.");
    }
    throw error;
  }

  if (!data) {
    throw new Error(
      "Produto não encontrado ou você não tem permissão para editá-lo.",
    );
  }

  return toCamelCase<Product>(data);
};
