import "server-only";
// ------------- Import api -------------
import { ActionError } from "./runAction";
import type { ServerSupabase } from "./requireAccess";
// ------------- Import utils -------------
import { toCamelCase } from "../../utils/toCamelCase";
// ------------- Import types -------------
import type {
  TechDataSheet,
  NewTechDataSheet,
  EditedTechDataSheet,
} from "../../types/techDataSheetType";

// ------------- Delete tech data sheet -------------
export const removeTechDataSheet = async (
  supabase: ServerSupabase,
  id: string,
) => {
  const { data, error } = await supabase
    .from("tech_data_sheets")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      throw new ActionError(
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
};

// ------------- Create complete tech data sheet -------------
export const insertCompleteTechDataSheet = async (
  supabase: ServerSupabase,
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
      throw new ActionError(
        "Não é possível criar uma ficha técnica com o mesmo nome.",
      );
    }

    throw error;
  }

  if (!data) {
    throw new ActionError("A criação da ficha técnica não retornou dados.");
  }

  return toCamelCase<TechDataSheet>(data.tech_data_sheet);
};

// ------------- Update complete tech data sheet -------------
export const saveCompleteTechDataSheet = async (
  supabase: ServerSupabase,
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
      throw new ActionError("Já existe um cadastro com este nome.");
    }

    throw error;
  }

  if (!data) {
    throw new ActionError("A atualização da ficha técnica não retornou dados.");
  }

  return toCamelCase<TechDataSheet>(data.tech_data_sheet);
};
