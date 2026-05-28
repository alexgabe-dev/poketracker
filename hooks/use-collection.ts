import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { Card, CollectionEntry } from "@/lib/db/schema";
import type { Condition, Language } from "@/lib/constants";

export interface CollectionWithCard extends CollectionEntry {
  card: Card;
}

export interface CollectionStats {
  totalCards: number;
  uniqueCards: number;
  byCondition: Record<string, number>;
  bySet: Record<string, number>;
  byRarity: Record<string, number>;
}

// Fetch all collection entries
export function useCollection(filters?: {
  setId?: string;
  rarity?: string;
  condition?: string;
  duplicatesOnly?: boolean;
}) {
  const params = new URLSearchParams();
  if (filters?.setId) params.set("setId", filters.setId);
  if (filters?.rarity) params.set("rarity", filters.rarity);
  if (filters?.condition) params.set("condition", filters.condition);
  if (filters?.duplicatesOnly) params.set("duplicatesOnly", "true");

  return useQuery({
    queryKey: ["collection", filters],
    queryFn: async () => {
      const response = await fetch(`/api/collection?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch collection");
      }
      return response.json() as Promise<{
        entries: CollectionWithCard[];
        stats: CollectionStats;
      }>;
    },
  });
}

// Add card to collection
export function useAddToCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      cardId: string;
      cardData: {
        id: string;
        name: string;
        supertype?: string;
        subtypes?: string[];
        hp?: string;
        types?: string[];
        setId: string;
        setName: string;
        setSeries?: string;
        number: string;
        artist?: string;
        rarity?: string;
        imageSmall: string;
        imageLarge: string;
        tcgplayerUrl?: string;
      };
      quantity?: number;
      condition?: Condition;
      language?: Language;
      location?: string;
      notes?: string;
    }) => {
      const response = await fetch("/api/collection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to add card");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collection"] });
    },
  });
}

// Update collection entry
export function useUpdateCollectionEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: {
        quantity?: number;
        condition?: Condition;
        language?: Language;
        location?: string;
        notes?: string;
      };
    }) => {
      const response = await fetch(`/api/collection/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to update entry");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collection"] });
    },
  });
}

// Delete collection entry
export function useDeleteCollectionEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/collection/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete entry");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collection"] });
    },
  });
}
