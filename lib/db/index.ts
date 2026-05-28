import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";

// Create libsql client - uses local file for development
const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });

// Initialize database tables
async function initializeDatabase() {
  try {
    // Create cards table
    await client.execute(`
      CREATE TABLE IF NOT EXISTS cards (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        supertype TEXT,
        subtypes TEXT,
        hp TEXT,
        types TEXT,
        set_id TEXT NOT NULL,
        set_name TEXT NOT NULL,
        set_series TEXT,
        number TEXT,
        artist TEXT,
        rarity TEXT,
        image_small TEXT,
        image_large TEXT,
        tcgplayer_url TEXT,
        created_at INTEGER DEFAULT (unixepoch())
      )
    `);

    // Create collection table
    await client.execute(`
      CREATE TABLE IF NOT EXISTS collection (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        card_id TEXT NOT NULL,
        quantity INTEGER DEFAULT 1 NOT NULL,
        condition TEXT DEFAULT 'Near Mint' NOT NULL,
        language TEXT DEFAULT 'English' NOT NULL,
        location TEXT,
        notes TEXT,
        created_at INTEGER DEFAULT (unixepoch()),
        updated_at INTEGER DEFAULT (unixepoch()),
        FOREIGN KEY (card_id) REFERENCES cards(id)
      )
    `);

    // Create indexes
    await client.execute(
      `CREATE INDEX IF NOT EXISTS cards_name_idx ON cards(name)`
    );
    await client.execute(
      `CREATE INDEX IF NOT EXISTS cards_set_id_idx ON cards(set_id)`
    );
    await client.execute(
      `CREATE INDEX IF NOT EXISTS cards_rarity_idx ON cards(rarity)`
    );
    await client.execute(
      `CREATE INDEX IF NOT EXISTS collection_card_id_idx ON collection(card_id)`
    );
    await client.execute(
      `CREATE INDEX IF NOT EXISTS collection_condition_idx ON collection(condition)`
    );
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
}

// Initialize on import
initializeDatabase();

export { schema };
