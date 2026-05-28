"use client";

import { CardItem } from "./card-item";
import { SkeletonGrid } from "./skeleton-grid";
import type { CollectionWithCard } from "@/hooks/use-collection";

interface CardGridProps {
  entries: CollectionWithCard[];
  isLoading?: boolean;
  onCardClick: (entry: CollectionWithCard) => void;
}

export function CardGrid({ entries, isLoading, onCardClick }: CardGridProps) {
  if (isLoading) {
    return <SkeletonGrid count={12} />;
  }

  if (entries.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/50 p-8 text-center">
        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
          <div className="rounded-full bg-muted p-4">
            <svg
              className="h-8 w-8 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">
              No cards in your collection
            </h3>
            <p className="text-sm text-muted-foreground">
              Press{" "}
              <kbd className="rounded-sm bg-muted px-2 py-1 font-mono text-xs">
                /
              </kbd>{" "}
              to search and add Pokemon cards to your collection.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {entries.map((entry, index) => (
        <CardItem
          key={entry.id}
          entry={entry}
          onClick={() => onCardClick(entry)}
          index={index}
        />
      ))}
    </div>
  );
}
