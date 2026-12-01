import { useCallback } from "react";

import type { TechDataSheetItemWithProduct } from "../types/techDataSheetType";

import { getDataSheetItems } from "../api/techDataSheetApi";
import { useFetch } from "./useFetch";

// ------------- Fetch tech data sheet items -------------
export const useTechDataSheetItem = (
  dataSheetId: string | string[] | undefined,
) => {
  const ids = !dataSheetId
    ? []
    : typeof dataSheetId === "string"
      ? [dataSheetId]
      : dataSheetId;

  // ------------- Create a stable key for the fetcher -------------
  const key = JSON.stringify(ids);

  const fetchDataSheetItems = useCallback(async (): Promise<
    TechDataSheetItemWithProduct[]
  > => {
    const stableIds: string[] = JSON.parse(key);

    if (stableIds.length === 0) return [];

    return getDataSheetItems(stableIds);
  }, [key]);
  const { response } = useFetch<TechDataSheetItemWithProduct[]>({
    fetcher: fetchDataSheetItems,
    errorMessage: "Não foi possível carregar os ingredientes",
  });
  return { response };
};
