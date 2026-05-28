"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import type { CollectionWithCard } from "@/hooks/use-collection";

interface CardItemProps {
  entry: CollectionWithCard;
  onClick: () => void;
  index?: number;
}

export function CardItem({ entry, onClick, index = 0 }: CardItemProps) {
  const card = entry.card;

  // Parse types from JSON string
  const types: string[] = card.types ? JSON.parse(card.types) : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      whileHover={{ scale: 1.03, y: -4 }}
      className="group cursor-pointer"
      onClick={onClick}
    >
      <div className="relative overflow-hidden rounded-lg bg-card shadow-md transition-shadow duration-300 group-hover:shadow-xl group-hover:shadow-primary/10">
        {/* Card Image */}
        <div className="relative aspect-[2.5/3.5] w-full overflow-hidden bg-muted">
          {card.imageSmall ? (
            <Image
              src={card.imageSmall}
              alt={card.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}

          {/* Quantity Badge */}
          {entry.quantity > 1 && (
            <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-lg">
              {entry.quantity}
            </div>
          )}

          {/* Condition Badge */}
          <div className="absolute bottom-2 left-2">
            <Badge
              variant="secondary"
              className="bg-background/90 text-xs backdrop-blur-sm"
            >
              {entry.condition}
            </Badge>
          </div>
        </div>

        {/* Card Info */}
        <div className="space-y-1 p-3">
          <h3 className="truncate text-sm font-semibold text-foreground">
            {card.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="truncate text-xs text-muted-foreground">
              {card.setName}
            </span>
            {card.number && (
              <span className="font-mono text-xs text-muted-foreground">
                #{card.number}
              </span>
            )}
          </div>
          {types.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {types.slice(0, 2).map((type) => (
                <TypeBadge key={type} type={type} />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TypeBadge({ type }: { type: string }) {
  const typeColors: Record<string, string> = {
    Fire: "bg-red-500/20 text-red-400",
    Water: "bg-blue-500/20 text-blue-400",
    Grass: "bg-green-500/20 text-green-400",
    Lightning: "bg-yellow-500/20 text-yellow-400",
    Psychic: "bg-purple-500/20 text-purple-400",
    Fighting: "bg-orange-500/20 text-orange-400",
    Darkness: "bg-neutral-700/50 text-neutral-300",
    Metal: "bg-gray-400/20 text-gray-400",
    Dragon: "bg-indigo-500/20 text-indigo-400",
    Fairy: "bg-pink-500/20 text-pink-400",
    Colorless: "bg-neutral-500/20 text-neutral-400",
  };

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs ${typeColors[type] || "bg-muted text-muted-foreground"}`}
    >
      {type}
    </span>
  );
}

// Search result card (from Pokemon TCG API)
interface SearchCardItemProps {
  card: {
    id: string;
    name: string;
    supertype?: string;
    subtypes?: string[];
    hp?: string;
    types?: string[];
    set: {
      id: string;
      name: string;
      series: string;
    };
    number: string;
    rarity?: string;
    images: {
      small: string;
      large: string;
    };
  };
  onClick: () => void;
  index?: number;
}

export function SearchCardItem({ card, onClick, index = 0 }: SearchCardItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      whileHover={{ scale: 1.03, y: -4 }}
      className="group cursor-pointer"
      onClick={onClick}
    >
      <div className="relative overflow-hidden rounded-lg bg-card shadow-md transition-shadow duration-300 group-hover:shadow-xl group-hover:shadow-primary/10">
        <div className="relative aspect-[2.5/3.5] w-full overflow-hidden bg-muted">
          <Image
            src={card.images.small}
            alt={card.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
            loading="lazy"
          />
          {card.rarity && (
            <div className="absolute bottom-2 left-2">
              <Badge
                variant="secondary"
                className="bg-background/90 text-xs backdrop-blur-sm"
              >
                {card.rarity}
              </Badge>
            </div>
          )}
        </div>
        <div className="space-y-1 p-3">
          <h3 className="truncate text-sm font-semibold text-foreground">
            {card.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="truncate text-xs text-muted-foreground">
              {card.set.name}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              #{card.number}
            </span>
          </div>
          {card.types && card.types.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {card.types.slice(0, 2).map((type) => (
                <TypeBadge key={type} type={type} />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
