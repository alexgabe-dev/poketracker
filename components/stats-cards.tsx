"use client";

import { motion } from "motion/react";
import type { CollectionStats } from "@/hooks/use-collection";

interface StatsCardsProps {
  stats: CollectionStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const statItems = [
    {
      label: "Total Cards",
      value: stats.totalCards,
      description: "In your collection",
      color: "from-blue-500/20 to-blue-600/5",
    },
    {
      label: "Unique Cards",
      value: stats.uniqueCards,
      description: "Different cards",
      color: "from-emerald-500/20 to-emerald-600/5",
    },
    {
      label: "Sets",
      value: Object.keys(stats.bySet).filter((s) => s !== "Unknown").length,
      description: "Different sets",
      color: "from-amber-500/20 to-amber-600/5",
    },
    {
      label: "Mint Condition",
      value: stats.byCondition["Near Mint"] || 0,
      description: "Near Mint cards",
      color: "from-purple-500/20 to-purple-600/5",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statItems.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
          className={`relative overflow-hidden rounded-xl border border-border bg-gradient-to-br ${item.color} p-6`}
        >
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className="text-3xl font-bold tracking-tight text-foreground">
              {item.value.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground/70">
              {item.description}
            </p>
          </div>
          {/* Decorative element */}
          <div className="absolute -right-4 -bottom-4 h-24 w-24 rounded-full bg-gradient-to-br from-white/5 to-transparent" />
        </motion.div>
      ))}
    </div>
  );
}
