// ------------- Import api -------------
import { supabase } from "./supabaseClient";
// ------------- Import utils -------------
import { toCamelCase } from "../utils/toCamelCase";
import { weekDayOptions } from "../constants/weekDayOptions";
// ------------- Import types -------------
import type { Menu, MenuItems } from "../types/menuType";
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
