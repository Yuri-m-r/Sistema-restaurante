// ------------- Import api -------------
import { supabase } from "./supabaseClient";
// ------------- Import utils -------------
import { toCamelCase } from "../utils/toCamelCase";
import { normalizeSearch } from "../utils/normalizeSearch";
import { techDataSheetCategoryOptions } from "../constants/techDataSheetCategoryOptions";
// ------------- Import types -------------
import type {
  TechDataSheet,
  TechDataSheetItem,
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
