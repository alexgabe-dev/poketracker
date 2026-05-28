"use client";

import { useState } from "react";
import { useUpdateCollectionEntry } from "@/hooks/use-collection";
import { CONDITIONS, LANGUAGES } from "@/lib/constants";
import type { Condition, Language } from "@/lib/constants";
import type { CollectionWithCard } from "@/hooks/use-collection";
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

interface EditCardFormProps {
  entry: CollectionWithCard;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function EditCardForm({ entry, onSuccess, onCancel }: EditCardFormProps) {
  const [quantity, setQuantity] = useState(entry.quantity);
  const [condition, setCondition] = useState<Condition>(
    entry.condition as Condition
  );
  const [language, setLanguage] = useState<Language>(
    entry.language as Language
  );
  const [location, setLocation] = useState(entry.location || "");
  const [notes, setNotes] = useState(entry.notes || "");

  const updateEntry = useUpdateCollectionEntry();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await updateEntry.mutateAsync({
        id: entry.id,
        data: {
          quantity,
          condition,
          language,
          location: location || undefined,
          notes: notes || undefined,
        },
      });

      toast.success("Card updated successfully!");
      onSuccess?.();
    } catch (error) {
      toast.error("Failed to update card");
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
          disabled={updateEntry.isPending}
        >
          {updateEntry.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
