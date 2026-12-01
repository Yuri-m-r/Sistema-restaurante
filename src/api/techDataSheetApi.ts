// ------------- Import api -------------
import { supabase } from "./supabaseClient";
// ------------- Import utils -------------
import { toCamelCase } from "../utils/toCamelCase";
import { InUseError } from "../errors/InUseError";
import { normalizeSearch } from "../utils/normalizeSearch";
import { techDataSheetCategoryOptions } from "../constants/techDataSheetCategoryOptions";
// ------------- Import types -------------
import type {
  TechDataSheet,
  TechDataSheetItem,
  NewTechDataSheet,
  EditedTechDataSheet,
} from "../types/techDataSheetType";
import type { Product } from "../types/productType";

// ------------- Get tech data sheets -------------
export const searchDataSheets = async (search: string = "") => {
  const term = normalizeSearch(search.trim());

  const { data, error } = await supabase
    .from("tech_data_sheets")
    .select("*")
    .order("name");

  if (error) {
    throw error;
  }

  const TechDataSheets = (data ?? []).map((row) =>
    toCamelCase<TechDataSheet>(row),
  );

  if (!term) return TechDataSheets;

  // ------------- Filter by name or category -------------
  return TechDataSheets.filter((techDataSheet) => {
    const categoryLabel =
      techDataSheetCategoryOptions.find(
        (option) => option.value === techDataSheet.category,
      )?.label ?? "";

    return [techDataSheet.name, techDataSheet.category, categoryLabel].some(
      (text) => normalizeSearch(text).includes(term),
    );
  });
};

// ------------ Get tech data sheet items with products -------------
export const getDataSheetItems = async (ids: string[]) => {
  const { data, error } = await supabase
    .from("item_details")
    .select(
      `
      *,
      product:products(*)
    `,
    )
    .in("tech_data_sheet_id", ids);

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    ...toCamelCase<TechDataSheetItem>(row),
    product: toCamelCase<Product>(row.product),
  }));
};
// ------------- Delete tech data sheet -------------
export const deleteTechDataSheet = async (id: string) => {
  const { data, error } = await supabase
    .from("tech_data_sheets")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      throw new InUseError(
        "Não é possível excluir esta ficha técnica porque ela está sendo utilizada em um cardápio.",
      );
    }

    throw error;
  }

  if (!data) {
    throw new Error(
      "Ficha técnica não encontrada ou você não tem permissão para excluí-la.",
    );
  }

  return toCamelCase<TechDataSheet>(data);
};

// ------------- Create complete tech data sheet -------------
export const createCompleteTechDataSheet = async (
  dataSheet: NewTechDataSheet,
) => {
  const { data, error } = await supabase.rpc(
    "create_complete_tech_data_sheet",
    {
      p_name: dataSheet.name,
      p_yield: dataSheet.yield,
      p_yield_unit: dataSheet.yieldUnit,
      p_prep_time: dataSheet.prepTime,
      p_category: dataSheet.category,
      p_obs: dataSheet.obs,
      p_items: dataSheet.products.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
    },
  );

  if (error) {
    if (error.code === "23505") {
      throw new InUseError(
        "Não é possível criar uma ficha técnica com o mesmo nome.",
      );
    }

    throw error;
  }

  if (!data) {
    throw new Error("A criação da ficha técnica não retornou dados.");
  }

  return toCamelCase<TechDataSheet>(data.tech_data_sheet);
};
// ------------- Update complete tech data sheet -------------

export const updateCompleteTechDataSheet = async (
  dataSheet: EditedTechDataSheet,
) => {
  const { data, error } = await supabase.rpc(
    "update_complete_tech_data_sheet",
    {
      p_tech_data_sheet_id: dataSheet.id,
      p_name: dataSheet.name,
      p_yield: dataSheet.yield,
      p_yield_unit: dataSheet.yieldUnit,
      p_prep_time: dataSheet.prepTime,
      p_category: dataSheet.category,
      p_obs: dataSheet.obs,
      p_items: dataSheet.products.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
    },
  );

  if (error) {
    if (error.code === "23505") {
      throw new InUseError("Já existe um cadastro com este nome.");
    }
    throw error;
  }

  if (!data) {
    throw new Error("A atualização da ficha técnica não retornou dados.");
  }

  return toCamelCase<TechDataSheet>(data.tech_data_sheet);
};
