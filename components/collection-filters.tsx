"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { XIcon } from "lucide-react";
import { CONDITIONS } from "@/lib/constants";

interface CollectionFiltersProps {
  sets: Array<{ id: string; name: string }>;
  rarities: string[];
  filters: {
    setId?: string;
    rarity?: string;
    condition?: string;
    duplicatesOnly?: boolean;
  };
  onFiltersChange: (filters: {
    setId?: string;
    rarity?: string;
    condition?: string;
    duplicatesOnly?: boolean;
  }) => void;
}

export function CollectionFilters({
  sets,
  rarities,
  filters,
  onFiltersChange,
}: CollectionFiltersProps) {
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const clearFilters = () => {
    onFiltersChange({});
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Set Filter */}
      <Select
        value={filters.setId || "all"}
        onValueChange={(v) =>
          onFiltersChange({ ...filters, setId: v === "all" ? undefined : v })
        }
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Sets" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Sets</SelectItem>
          {sets.map((set) => (
            <SelectItem key={set.id} value={set.id}>
              {set.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Rarity Filter */}
      <Select
        value={filters.rarity || "all"}
        onValueChange={(v) =>
          onFiltersChange({ ...filters, rarity: v === "all" ? undefined : v })
        }
      >
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="All Rarities" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Rarities</SelectItem>
          {rarities.map((r) => (
            <SelectItem key={r} value={r}>
              {r}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Condition Filter */}
      <Select
        value={filters.condition || "all"}
        onValueChange={(v) =>
          onFiltersChange({
            ...filters,
            condition: v === "all" ? undefined : v,
          })
        }
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="All Conditions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Conditions</SelectItem>
          {CONDITIONS.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Duplicates Toggle */}
      <Button
        variant={filters.duplicatesOnly ? "default" : "outline"}
        size="sm"
        onClick={() =>
          onFiltersChange({
            ...filters,
            duplicatesOnly: !filters.duplicatesOnly,
          })
        }
      >
        Duplicates Only
      </Button>

      {/* Clear Filters */}
      {activeFilterCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="text-muted-foreground"
        >
          <XIcon className="mr-1 h-4 w-4" />
          Clear ({activeFilterCount})
        </Button>
      )}
    </div>
  );
}

// Extract unique sets from collection stats
export function extractSetsFromStats(
  bySet: Record<string, number>
): Array<{ id: string; name: string }> {
  return Object.keys(bySet)
    .filter((name) => name !== "Unknown")
    .map((name) => ({ id: name, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Extract unique rarities from collection stats
export function extractRaritiesFromStats(
  byRarity: Record<string, number>
): string[] {
  return Object.keys(byRarity)
    .filter((r) => r !== "Unknown")
    .sort();
}
