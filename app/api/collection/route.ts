import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cards, collection } from "@/lib/db/schema";
import { eq, sql, and, gt } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const setId = searchParams.get("setId");
  const rarity = searchParams.get("rarity");
  const condition = searchParams.get("condition");
  const duplicatesOnly = searchParams.get("duplicatesOnly") === "true";

  try {
    // Build conditions array
    const conditions = [];
    if (setId) {
      conditions.push(eq(cards.setId, setId));
    }
    if (rarity) {
      conditions.push(eq(cards.rarity, rarity));
    }
    if (condition) {
      conditions.push(eq(collection.condition, condition));
    }
    if (duplicatesOnly) {
      conditions.push(gt(collection.quantity, 1));
    }

    // Fetch collection entries with card data
    const entries = await db
      .select({
        id: collection.id,
        cardId: collection.cardId,
        quantity: collection.quantity,
        condition: collection.condition,
        language: collection.language,
        location: collection.location,
        notes: collection.notes,
        createdAt: collection.createdAt,
        updatedAt: collection.updatedAt,
        card: {
          id: cards.id,
          name: cards.name,
          supertype: cards.supertype,
          subtypes: cards.subtypes,
          hp: cards.hp,
          types: cards.types,
          setId: cards.setId,
          setName: cards.setName,
          setSeries: cards.setSeries,
          number: cards.number,
          artist: cards.artist,
          rarity: cards.rarity,
          imageSmall: cards.imageSmall,
          imageLarge: cards.imageLarge,
          tcgplayerUrl: cards.tcgplayerUrl,
          createdAt: cards.createdAt,
        },
      })
      .from(collection)
      .innerJoin(cards, eq(collection.cardId, cards.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(sql`${collection.createdAt} DESC`);

    // Calculate stats
    const allEntries = await db
      .select({
        quantity: collection.quantity,
        condition: collection.condition,
        setId: cards.setId,
        setName: cards.setName,
        rarity: cards.rarity,
      })
      .from(collection)
      .innerJoin(cards, eq(collection.cardId, cards.id));

    const stats = {
      totalCards: allEntries.reduce((sum, e) => sum + (e.quantity || 0), 0),
      uniqueCards: allEntries.length,
      byCondition: {} as Record<string, number>,
      bySet: {} as Record<string, number>,
      byRarity: {} as Record<string, number>,
    };

    for (const entry of allEntries) {
      // By condition
      const cond = entry.condition || "Unknown";
      stats.byCondition[cond] = (stats.byCondition[cond] || 0) + 1;

      // By set
      const setName = entry.setName || "Unknown";
      stats.bySet[setName] = (stats.bySet[setName] || 0) + 1;

      // By rarity
      const rar = entry.rarity || "Unknown";
      stats.byRarity[rar] = (stats.byRarity[rar] || 0) + 1;
    }

    return NextResponse.json({ entries, stats });
  } catch (error) {
    console.error("Failed to fetch collection:", error);
    return NextResponse.json(
      { error: "Failed to fetch collection" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      cardId,
      cardData,
      quantity = 1,
      condition = "Near Mint",
      language = "English",
      location,
      notes,
    } = body;

    if (!cardId || !cardData) {
      return NextResponse.json(
        { error: "cardId and cardData are required" },
        { status: 400 }
      );
    }

    // Check if card exists in database, if not insert it
    const existingCards = await db
      .select()
      .from(cards)
      .where(eq(cards.id, cardId));
    const existingCard = existingCards[0];

    if (!existingCard) {
      await db.insert(cards).values({
        id: cardData.id,
        name: cardData.name,
        supertype: cardData.supertype || null,
        subtypes: cardData.subtypes
          ? JSON.stringify(cardData.subtypes)
          : null,
        hp: cardData.hp || null,
        types: cardData.types ? JSON.stringify(cardData.types) : null,
        setId: cardData.setId,
        setName: cardData.setName,
        setSeries: cardData.setSeries || null,
        number: cardData.number,
        artist: cardData.artist || null,
        rarity: cardData.rarity || null,
        imageSmall: cardData.imageSmall,
        imageLarge: cardData.imageLarge,
        tcgplayerUrl: cardData.tcgplayerUrl || null,
      });
    }

    // Insert collection entry
    const result = await db
      .insert(collection)
      .values({
        cardId,
        quantity,
        condition,
        language,
        location: location || null,
        notes: notes || null,
      })
      .returning();

    return NextResponse.json({ success: true, entry: result[0] });
  } catch (error) {
    console.error("Failed to add to collection:", error);
    return NextResponse.json(
      { error: "Failed to add card to collection" },
      { status: 500 }
    );
  }
}
