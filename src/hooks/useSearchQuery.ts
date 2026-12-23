import { useState } from "react";
import { useSearchParams } from "next/navigation";

//------------- Manage search query in URL -------------
export const useSearchQuery = () => {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";

  const [search, setSearch] = useState(urlSearch);
  const [syncedParams, setSyncedParams] = useState(searchParams);

  if (searchParams !== syncedParams) {
    setSyncedParams(searchParams);
    setSearch(urlSearch);
  }

  // ------------- Update input and URL  -------------
  const updateSearch = (value: string) => {
    const params = new URLSearchParams(window.location.search);

    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }

    const query = params.toString();

    setSearch(value);
    window.history.replaceState(
      null,
      "",
      query ? `?${query}` : window.location.pathname,
    );
  };

  const handleSearchChange = (value: string) =>
    updateSearch(value.trim() ? value : "");

  const clearSearch = () => updateSearch("");

  return {
    search,
    handleSearchChange,
    clearSearch,
  };
};
