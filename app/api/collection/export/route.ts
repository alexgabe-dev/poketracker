import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cards, collection } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const entries = await db
      .select({
        entryId: collection.id,
        cardId: collection.cardId,
        quantity: collection.quantity,
        condition: collection.condition,
        language: collection.language,
        location: collection.location,
        notes: collection.notes,
        dateAdded: collection.createdAt,
        cardName: cards.name,
        setName: cards.setName,
        setId: cards.setId,
        number: cards.number,
        rarity: cards.rarity,
        artist: cards.artist,
      })
      .from(collection)
      .innerJoin(cards, eq(collection.cardId, cards.id))
      .orderBy(collection.createdAt);

    // Build CSV
    const headers = [
      "Entry ID",
      "Card ID",
      "Card Name",
      "Set Name",
      "Set ID",
      "Card Number",
      "Rarity",
      "Artist",
      "Quantity",
      "Condition",
      "Language",
      "Location",
      "Notes",
      "Date Added",
    ];

    const rows = entries.map((entry) => [
      entry.entryId,
      entry.cardId,
      entry.cardName,
      entry.setName,
      entry.setId,
      entry.number,
      entry.rarity || "",
      entry.artist || "",
      entry.quantity,
      entry.condition,
      entry.language,
      entry.location || "",
      entry.notes || "",
      entry.dateAdded
        ? new Date(entry.dateAdded).toISOString()
        : "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((cell) => {
            const str = String(cell);
            // Escape quotes and wrap in quotes if contains comma, quote, or newline
            if (
              str.includes(",") ||
              str.includes('"') ||
              str.includes("\n")
            ) {
              return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
          })
          .join(",")
      ),
    ].join("\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="pokemon-collection-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Failed to export collection:", error);
    return NextResponse.json(
      { error: "Failed to export collection" },
      { status: 500 }
    );
  }
}
