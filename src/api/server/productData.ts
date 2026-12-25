import "server-only";
// ------------- Import api -------------
import { ActionError } from "./runAction";
import type { ServerSupabase } from "./requireAccess";
// ------------- Import utils -------------
import { toCamelCase } from "../../utils/toCamelCase";
// ------------- Import types -------------
import type {
  Product,
  NewProduct,
  EditedProduct,
} from "../../types/productType";

// ------------- Delete products -------------
export const removeProduct = async (supabase: ServerSupabase, id: string) => {
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      throw new ActionError(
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
};

// ------------- Create products -------------
export const insertProduct = async (
  supabase: ServerSupabase,
  product: NewProduct,
) => {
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
      throw new ActionError(
        "Não é possível criar um produto com o mesmo nome.",
      );
    }

    throw error;
  }

  if (!data) {
    throw new ActionError("A criação do produto não retornou dados.");
  }

  return toCamelCase<Product>(data);
};

// ------------- Update products -------------
export const saveProduct = async (
  supabase: ServerSupabase,
  product: EditedProduct,
) => {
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
      throw new ActionError("Já existe um cadastro com este nome.");
    }

    throw error;
  }

  if (!data) {
    throw new ActionError(
      "Produto não encontrado ou você não tem permissão para editá-lo.",
    );
  }

  return toCamelCase<Product>(data);
};
