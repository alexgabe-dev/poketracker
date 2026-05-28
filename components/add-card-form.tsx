"use client";

import { useState } from "react";
import { useAddToCollection } from "@/hooks/use-collection";
import { CONDITIONS, LANGUAGES } from "@/lib/constants";
import type { Condition, Language } from "@/lib/constants";
import type { PokemonCard } from "@/lib/pokemon-tcg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface AddCardFormProps {
  card: PokemonCard;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function AddCardForm({ card, onSuccess, onCancel }: AddCardFormProps) {
  const [quantity, setQuantity] = useState(1);
  const [condition, setCondition] = useState<Condition>("Near Mint");
  const [language, setLanguage] = useState<Language>("English");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  const addToCollection = useAddToCollection();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await addToCollection.mutateAsync({
        cardId: card.id,
        cardData: {
          id: card.id,
          name: card.name,
          supertype: card.supertype,
          subtypes: card.subtypes,
          hp: card.hp,
          types: card.types,
          setId: card.set.id,
          setName: card.set.name,
          setSeries: card.set.series,
          number: card.number,
          artist: card.artist,
          rarity: card.rarity,
          imageSmall: card.images.small,
          imageLarge: card.images.large,
          tcgplayerUrl: card.tcgplayer?.url,
        },
        quantity,
        condition,
        language,
        location: location || undefined,
        notes: notes || undefined,
      });

      toast.success(`Added ${card.name} to your collection!`);
      onSuccess?.();
    } catch (error) {
      toast.error("Failed to add card to collection");
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Input
            id="quantity"
            type="number"
            min={1}
            max={999}
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="condition">Condition</Label>
          <Select
            value={condition}
            onValueChange={(v) => setCondition(v as Condition)}
          >
            <SelectTrigger id="condition">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONDITIONS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="language">Language</Label>
        <Select
          value={language}
          onValueChange={(v) => setLanguage(v as Language)}
        >
          <SelectTrigger id="language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((l) => (
              <SelectItem key={l} value={l}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location (optional)</Label>
        <Input
          id="location"
          placeholder="e.g., Binder 1, Page 5"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (optional)</Label>
        <Input
          id="notes"
          placeholder="Any additional notes..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="flex gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          className="flex-1"
          disabled={addToCollection.isPending}
        >
          {addToCollection.isPending ? "Adding..." : "Add to Collection"}
        </Button>
      </div>
    </form>
  );
}
