import "server-only";
// ------------- Import api -------------
import { ActionError } from "./runAction";
import type { ServerSupabase } from "./requireAccess";
// ------------- Import utils -------------
import { toCamelCase } from "../../utils/toCamelCase";
// ------------- Import types -------------
import type { EditedMenu, Menu, NewMenu } from "../../types/menuType";

// ------------- Delete menus -------------
export const removeMenu = async (supabase: ServerSupabase, id: string) => {
  const { data, error } = await supabase
    .from("menus")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error(
      "Cardápio não encontrado ou você não tem permissão para excluí-lo.",
    );
  }
};

// ------------- Create complete menu -------------
export const insertCompleteMenu = async (
  supabase: ServerSupabase,
  menu: NewMenu,
) => {
  const { data, error } = await supabase.rpc("create_complete_menu", {
    p_name: menu.name,
    p_week_day: menu.weekDay,
    p_items: menu.menuItems.map((item) => ({
      tech_data_sheet_id: item.techDataSheetId,
      portions_predicted: item.portionsPredicted,
    })),
  });

  if (error) {
    if (error.code === "23505") {
      throw new ActionError(
        "Não é possível criar um cardápio com o mesmo nome.",
      );
    }

    throw error;
  }

  if (!data) {
    throw new ActionError("A criação do cardápio não retornou dados.");
  }

  return toCamelCase<Menu>(data.menu);
};

// ------------- Update complete menu -------------
export const saveCompleteMenu = async (
  supabase: ServerSupabase,
  menu: EditedMenu,
) => {
  const { data, error } = await supabase.rpc("update_complete_menu", {
    p_menu_id: menu.id,
    p_name: menu.name,
    p_week_day: menu.weekDay,
    p_items: menu.menuItems.map((item) => ({
      tech_data_sheet_id: item.techDataSheetId,
      portions_predicted: item.portionsPredicted,
    })),
  });

  if (error) {
    if (error.code === "23505") {
      throw new ActionError("Já existe um cadastro com este nome.");
    }

    throw error;
  }

  if (!data) {
    throw new ActionError("A atualização do cardápio não retornou dados.");
  }

  return toCamelCase<Menu>(data.menu);
};
