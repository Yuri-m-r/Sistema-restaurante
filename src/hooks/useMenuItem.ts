import { useCallback } from "react";
import { useFetch } from "./useFetch";

import { getMenuItems } from "../api/menuApi";
import type { MenuItemsWithTechDataSheet } from "../types/menuType";

// ------------- Fetch menu items -------------
export const useMenuItem = (menuId: string | undefined) => {
  const fetchMenuItems = useCallback(async () => {
    if (!menuId) {
      return [];
    }

    return getMenuItems(menuId);
  }, [menuId]);

  const { response } = useFetch<MenuItemsWithTechDataSheet[]>({
    fetcher: fetchMenuItems,
    errorMessage: "Não foi possível carregar os itens do cardápio",
  });

  return { response };
};
