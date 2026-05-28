import { useQuery } from "@tanstack/react-query";
import type { PokemonCard, SearchResponse } from "@/lib/pokemon-tcg";

async function searchCards(
  query: string,
  page: number
): Promise<SearchResponse> {
  const params = new URLSearchParams({
    q: query,
    page: page.toString(),
  });

  const response = await fetch(`/api/cards/search?${params}`);

  if (!response.ok) {
    throw new Error("Failed to search cards");
  }

  return response.json();
}

export function usePokemonSearch(query: string, page: number = 1) {
  return useQuery({
    queryKey: ["pokemon-search", query, page],
    queryFn: () => searchCards(query, page),
    enabled: query.length > 0,
    placeholderData: (previousData) => previousData,
  });
}

export function usePokemonCard(id: string | null) {
  return useQuery({
    queryKey: ["pokemon-card", id],
    queryFn: async () => {
      if (!id) return null;
      const response = await fetch(`/api/cards/${id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch card");
      }
      const data = await response.json();
      return data.data as PokemonCard;
    },
    enabled: !!id,
  });
}
