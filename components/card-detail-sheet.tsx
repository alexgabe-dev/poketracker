"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ExternalLinkIcon, PencilIcon, TrashIcon, PlusIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AddCardForm } from "./add-card-form";
import { EditCardForm } from "./edit-card-form";
import { useDeleteCollectionEntry, type CollectionWithCard } from "@/hooks/use-collection";
import type { PokemonCard } from "@/lib/pokemon-tcg";
import { toast } from "sonner";

interface CardDetailSheetProps {
  // Either a collection entry or a search result card
  entry?: CollectionWithCard | null;
  searchCard?: PokemonCard | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CardDetailSheet({
  entry,
  searchCard,
  open,
  onOpenChange,
}: CardDetailSheetProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const deleteEntry = useDeleteCollectionEntry();

  // Determine if we're showing a collection entry or a search result
  const isCollectionView = !!entry;
  const card = entry?.card;
  const apiCard = searchCard;

  // Get card data from either source
  const cardName = card?.name || apiCard?.name || "";
  const cardImage = card?.imageLarge || apiCard?.images.large || "";
  const cardImageSmall = card?.imageSmall || apiCard?.images.small || "";
  const setName = card?.setName || apiCard?.set.name || "";
  const setSeries = card?.setSeries || apiCard?.set.series || "";
  const cardNumber = card?.number || apiCard?.number || "";
  const rarity = card?.rarity || apiCard?.rarity;
  const artist = card?.artist || apiCard?.artist;
  const hp = card?.hp || apiCard?.hp;
  const supertype = card?.supertype || apiCard?.supertype;
  const tcgplayerUrl = card?.tcgplayerUrl || apiCard?.tcgplayer?.url;

  // Parse types
  const types: string[] = card?.types
    ? JSON.parse(card.types)
    : apiCard?.types || [];
  const subtypes: string[] = card?.subtypes
    ? JSON.parse(card.subtypes)
    : apiCard?.subtypes || [];

  const handleDelete = async () => {
    if (!entry) return;
    try {
      await deleteEntry.mutateAsync(entry.id);
      toast.success("Card removed from collection");
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to delete card");
      console.error(error);
    }
  };

  const handleClose = () => {
    setIsEditing(false);
    setShowAddForm(false);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:max-w-lg"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>{cardName}</SheetTitle>
          <SheetDescription>Card details and collection info</SheetDescription>
        </SheetHeader>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col gap-6 py-6"
        >
          {/* Card Image */}
          <div className="relative mx-auto aspect-[2.5/3.5] w-full max-w-xs overflow-hidden rounded-xl bg-muted shadow-2xl">
            {cardImage || cardImageSmall ? (
              <Image
                src={cardImage || cardImageSmall}
                alt={cardName}
                fill
                className="object-cover"
                sizes="320px"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No Image Available
              </div>
            )}
          </div>

          {/* Card Info */}
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {cardName}
              </h2>
              <p className="text-sm text-muted-foreground">
                {setName} {setSeries && `- ${setSeries}`}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {supertype && (
                <Badge variant="outline">{supertype}</Badge>
              )}
              {subtypes.map((subtype) => (
                <Badge key={subtype} variant="secondary">
                  {subtype}
                </Badge>
              ))}
              {types.map((type) => (
                <TypeBadge key={type} type={type} />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              {cardNumber && (
                <div>
                  <span className="text-muted-foreground">Card #</span>
                  <p className="font-mono font-medium">{cardNumber}</p>
                </div>
              )}
              {hp && (
                <div>
                  <span className="text-muted-foreground">HP</span>
                  <p className="font-medium">{hp}</p>
                </div>
              )}
              {rarity && (
                <div>
                  <span className="text-muted-foreground">Rarity</span>
                  <p className="font-medium">{rarity}</p>
                </div>
              )}
              {artist && (
                <div>
                  <span className="text-muted-foreground">Artist</span>
                  <p className="font-medium">{artist}</p>
                </div>
              )}
            </div>

            {tcgplayerUrl && (
              <Button variant="outline" className="w-full" asChild>
                <a
                  href={tcgplayerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLinkIcon className="mr-2 h-4 w-4" />
                  View on TCGplayer
                </a>
              </Button>
            )}
          </div>

          <Separator />

          {/* Collection Info or Add Form */}
          {isCollectionView && entry ? (
            <>
              {isEditing ? (
                <div className="space-y-4">
                  <h3 className="font-semibold">Edit Collection Entry</h3>
                  <EditCardForm
                    entry={entry}
                    onSuccess={() => setIsEditing(false)}
                    onCancel={() => setIsEditing(false)}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="font-semibold">Collection Info</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Quantity</span>
                      <p className="font-medium">{entry.quantity}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Condition</span>
                      <p className="font-medium">{entry.condition}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Language</span>
                      <p className="font-medium">{entry.language}</p>
                    </div>
                    {entry.location && (
                      <div>
                        <span className="text-muted-foreground">Location</span>
                        <p className="font-medium">{entry.location}</p>
                      </div>
                    )}
                  </div>
                  {entry.notes && (
                    <div>
                      <span className="text-sm text-muted-foreground">
                        Notes
                      </span>
                      <p className="text-sm">{entry.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setIsEditing(true)}
                    >
                      <PencilIcon className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="flex-1">
                          <TrashIcon className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete card?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will remove {cardName} from your collection.
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              )}
            </>
          ) : apiCard ? (
            <>
              {showAddForm ? (
                <div className="space-y-4">
                  <h3 className="font-semibold">Add to Collection</h3>
                  <AddCardForm
                    card={apiCard}
                    onSuccess={() => {
                      setShowAddForm(false);
                      handleClose();
                    }}
                    onCancel={() => setShowAddForm(false)}
                  />
                </div>
              ) : (
                <Button className="w-full" onClick={() => setShowAddForm(true)}>
                  <PlusIcon className="mr-2 h-4 w-4" />
                  Add to Collection
                </Button>
              )}
            </>
          ) : null}
        </motion.div>
      </SheetContent>
    </Sheet>
  );
}

function TypeBadge({ type }: { type: string }) {
  const typeColors: Record<string, string> = {
    Fire: "bg-red-500/20 text-red-400 border-red-500/30",
    Water: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    Grass: "bg-green-500/20 text-green-400 border-green-500/30",
    Lightning: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    Psychic: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    Fighting: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    Darkness: "bg-neutral-700/50 text-neutral-300 border-neutral-600/30",
    Metal: "bg-gray-400/20 text-gray-400 border-gray-500/30",
    Dragon: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
    Fairy: "bg-pink-500/20 text-pink-400 border-pink-500/30",
    Colorless: "bg-neutral-500/20 text-neutral-400 border-neutral-500/30",
  };

  return (
    <Badge
      variant="outline"
      className={typeColors[type] || "bg-muted text-muted-foreground"}
    >
      {type}
    </Badge>
  );
}
