import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const cards = sqliteTable(
  "cards",
  {
    id: text("id").primaryKey(), // Pokemon TCG API card ID (e.g., "xy1-1")
    name: text("name").notNull(),
    supertype: text("supertype"), // Pokemon, Trainer, Energy
    subtypes: text("subtypes"), // JSON array
    hp: text("hp"),
    types: text("types"), // JSON array
    setId: text("set_id").notNull(),
    setName: text("set_name").notNull(),
    setSeries: text("set_series"),
    number: text("number"),
    artist: text("artist"),
    rarity: text("rarity"),
    imageSmall: text("image_small"),
    imageLarge: text("image_large"),
    tcgplayerUrl: text("tcgplayer_url"),
    createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
      () => new Date()
    ),
  },
  (table) => [
    index("cards_name_idx").on(table.name),
    index("cards_set_id_idx").on(table.setId),
    index("cards_rarity_idx").on(table.rarity),
  ]
);

export const collection = sqliteTable(
  "collection",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    cardId: text("card_id")
      .notNull()
      .references(() => cards.id),
    quantity: integer("quantity").default(1).notNull(),
    condition: text("condition").default("Near Mint").notNull(),
    language: text("language").default("English").notNull(),
    location: text("location"),
    notes: text("notes"),
    createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
      () => new Date()
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(
      () => new Date()
    ),
  },
  (table) => [
    index("collection_card_id_idx").on(table.cardId),
    index("collection_condition_idx").on(table.condition),
  ]
);

export type Card = typeof cards.$inferSelect;
export type NewCard = typeof cards.$inferInsert;
export type CollectionEntry = typeof collection.$inferSelect;
export type NewCollectionEntry = typeof collection.$inferInsert;
