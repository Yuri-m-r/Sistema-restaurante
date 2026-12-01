// ------------- Import api -------------
import { supabase } from "./supabaseClient";
// ------------- Import utils -------------
import { toCamelCase } from "../utils/toCamelCase";
import { InUseError } from "../errors/InUseError";
import { weekDayOptions } from "../constants/weekDayOptions";
// ------------- Import types -------------
import type { EditedMenu, Menu, MenuItems, NewMenu } from "../types/menuType";
import type { TechDataSheet } from "../types/techDataSheetType";
import { normalizeSearch } from "../utils/normalizeSearch";

// ------------- Get menus -------------
export const searchMenus = async (search = "") => {
  const term = normalizeSearch(search.trim());

  const { data, error } = await supabase
    .from("menus")
    .select("*")
    .order("name");

  if (error) {
    throw error;
  }

  const menus = (data ?? []).map((row) => toCamelCase<Menu>(row));

  if (!term) return menus;

  // ------------- Filter by name or category -------------
  return menus.filter((menu) => {
    const categoryLabel =
      weekDayOptions.find((option) => option.value === menu.weekDay)?.label ??
      "";

    return [menu.name, menu.weekDay, categoryLabel].some((text) =>
      normalizeSearch(text).includes(term),
    );
  });
};
// ------------- Get menu items with tech data sheet -------------
export const getMenuItems = async (id: string) => {
  const { data, error } = await supabase
    .from("menu_items")
    .select(
      `
      *,
      tech_data_sheet:tech_data_sheets(*)
    `,
    )
    .eq("menu_id", id);

  if (error) throw error;

  return (data ?? []).map((item) => ({
    ...toCamelCase<MenuItems>(item),
    techDataSheet: toCamelCase<TechDataSheet>(item.tech_data_sheet),
  }));
};
// ------------- Delete menus -------------
export const deleteMenu = async (id: string) => {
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

  return toCamelCase<Menu>(data);
};

// ------------- Create complete menu -------------

export const createCompleteMenu = async (menu: NewMenu) => {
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
      throw new InUseError(
        "Não é possível criar um cardápio com o mesmo nome.",
      );
    }

    throw error;
  }

  if (!data) {
    throw new Error("A criação do cardápio não retornou dados.");
  }

  return toCamelCase<Menu>(data.menu);
};
// ------------- Update complete menu -------------
export const updateCompleteMenu = async (menu: EditedMenu) => {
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
      throw new InUseError("Já existe um cadastro com este nome.");
    }
    throw error;
  }

  if (!data) {
    throw new Error("A atualização do cardápio não retornou dados.");
  }

  return toCamelCase<Menu>(data.menu);
};
