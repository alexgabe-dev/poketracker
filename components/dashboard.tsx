"use client";

import { useState, useCallback } from "react";
import { motion } from "motion/react";
import { SearchIcon, DownloadIcon, PlusIcon } from "lucide-react";
import { useCollection, type CollectionWithCard } from "@/hooks/use-collection";
import { CardGrid } from "@/components/card-grid";
import { StatsCards } from "@/components/stats-cards";
import { SearchCommand } from "@/components/search-command";
import { CardDetailSheet } from "@/components/card-detail-sheet";
import {
  CollectionFilters,
  extractSetsFromStats,
  extractRaritiesFromStats,
} from "@/components/collection-filters";
import { SkeletonStats, SkeletonGrid } from "@/components/skeleton-grid";
import { Button } from "@/components/ui/button";
import type { PokemonCard } from "@/lib/pokemon-tcg";

export default function DashboardPage() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<CollectionWithCard | null>(
    null
  );
  const [selectedSearchCard, setSelectedSearchCard] =
    useState<PokemonCard | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filters, setFilters] = useState<{
    setId?: string;
    rarity?: string;
    condition?: string;
    duplicatesOnly?: boolean;
  }>({});

  const { data, isLoading, error } = useCollection(filters);

  const handleCardClick = useCallback((entry: CollectionWithCard) => {
    setSelectedEntry(entry);
    setSelectedSearchCard(null);
    setSheetOpen(true);
  }, []);

  const handleSearchCardSelect = useCallback((card: PokemonCard) => {
    setSelectedSearchCard(card);
    setSelectedEntry(null);
    setSheetOpen(true);
  }, []);

  const handleExport = () => {
    window.open("/api/collection/export", "_blank");
  };

  // Extract filter options from stats
  const sets = data?.stats ? extractSetsFromStats(data.stats.bySet) : [];
  const rarities = data?.stats
    ? extractRaritiesFromStats(data.stats.byRarity)
    : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <svg
                className="h-6 w-6 text-primary-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Pokemon Card Tracker
              </h1>
              <p className="text-xs text-muted-foreground">
                Manage your collection
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={!data?.entries.length}
            >
              <DownloadIcon className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
            <Button onClick={() => setSearchOpen(true)} size="sm">
              <PlusIcon className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Add Card</span>
              <kbd className="ml-2 hidden rounded bg-primary-foreground/20 px-1.5 py-0.5 text-xs font-mono sm:inline">
                /
              </kbd>
            </Button>
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Stats */}
          <section>
            {isLoading ? (
              <SkeletonStats />
            ) : data?.stats ? (
              <StatsCards stats={data.stats} />
            ) : null}
          </section>

          {/* Filters */}
          {data?.entries && data.entries.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <CollectionFilters
                sets={sets}
                rarities={rarities}
                filters={filters}
                onFiltersChange={setFilters}
              />
            </motion.section>
          )}

          {/* Card Grid */}
          <section>
            {error ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed border-destructive/50 bg-destructive/5 p-8 text-center">
                <p className="text-sm text-destructive">
                  Failed to load collection. Please try again.
                </p>
              </div>
            ) : isLoading ? (
              <SkeletonGrid count={12} />
            ) : (
              <CardGrid
                entries={data?.entries || []}
                onCardClick={handleCardClick}
              />
            )}
          </section>
        </div>
      </main>

      {/* Search Command Palette */}
      <SearchCommand
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onCardSelect={handleSearchCardSelect}
      />

      {/* Card Detail Sheet */}
      <CardDetailSheet
        entry={selectedEntry}
        searchCard={selectedSearchCard}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
}
