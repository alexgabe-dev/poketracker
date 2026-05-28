"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useDebounce } from "@/hooks/use-debounce";
import { usePokemonSearch } from "@/hooks/use-pokemon-search";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";
import type { PokemonCard } from "@/lib/pokemon-tcg";

interface SearchCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCardSelect: (card: PokemonCard) => void;
}

export function SearchCommand({
  open,
  onOpenChange,
  onCardSelect,
}: SearchCommandProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const { data, isLoading, isFetching } = usePokemonSearch(debouncedSearch);

  // Keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "/" && !open) {
        e.preventDefault();
        onOpenChange(true);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const handleSelect = useCallback(
    (card: PokemonCard) => {
      onCardSelect(card);
      onOpenChange(false);
      setSearch("");
    },
    [onCardSelect, onOpenChange]
  );

  return (
    <CommandDialog
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange(isOpen);
        if (!isOpen) setSearch("");
      }}
      title="Search Pokemon Cards"
      description="Search for Pokemon cards to add to your collection"
    >
      <CommandInput
        placeholder="Search Pokemon cards... (e.g., Charizard, Pikachu)"
        value={search}
        onValueChange={setSearch}
      />
      <CommandList className="max-h-[60vh]">
        {search.length === 0 && (
          <div className="p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Start typing to search the Pokemon TCG database
            </p>
            <p className="mt-2 text-xs text-muted-foreground/70">
              Over 20,000 cards available
            </p>
          </div>
        )}

        {search.length > 0 && (isLoading || isFetching) && (
          <div className="p-4">
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-16 w-12 shrink-0 rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {search.length > 0 && !isLoading && !isFetching && data && (
          <>
            {data.data.length === 0 ? (
              <CommandEmpty>
                No cards found for &quot;{search}&quot;
              </CommandEmpty>
            ) : (
              <CommandGroup heading={`Found ${data.totalCount} cards`}>
                {data.data.map((card) => (
                  <CommandItem
                    key={card.id}
                    value={`${card.name}-${card.id}`}
                    onSelect={() => handleSelect(card)}
                    className="flex cursor-pointer items-center gap-3 py-3"
                  >
                    <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded bg-muted">
                      <Image
                        src={card.images.small}
                        alt={card.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate font-medium">{card.name}</span>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="truncate">{card.set.name}</span>
                        <span className="font-mono">#{card.number}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {card.rarity && (
                          <span className="rounded-full bg-accent px-2 py-0.5 text-xs">
                            {card.rarity}
                          </span>
                        )}
                        {card.types &&
                          card.types.slice(0, 2).map((type) => (
                            <span
                              key={type}
                              className="rounded-full bg-muted px-2 py-0.5 text-xs"
                            >
                              {type}
                            </span>
                          ))}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
