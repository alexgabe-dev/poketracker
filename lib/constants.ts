export const CONDITIONS = [
  "Near Mint",
  "Lightly Played",
  "Moderately Played",
  "Heavily Played",
  "Damaged",
] as const;

export const LANGUAGES = [
  "English",
  "Japanese",
  "German",
  "French",
  "Italian",
  "Spanish",
  "Portuguese",
  "Korean",
  "Chinese (Traditional)",
  "Chinese (Simplified)",
] as const;

export const SUPERTYPES = ["Pokémon", "Trainer", "Energy"] as const;

export const RARITIES = [
  "Common",
  "Uncommon",
  "Rare",
  "Rare Holo",
  "Rare Holo EX",
  "Rare Holo GX",
  "Rare Holo V",
  "Rare Holo VMAX",
  "Rare Ultra",
  "Rare Secret",
  "Rare Rainbow",
  "Promo",
  "Amazing Rare",
  "Shiny Rare",
  "Hyper Rare",
  "Illustration Rare",
  "Special Art Rare",
] as const;

export type Condition = (typeof CONDITIONS)[number];
export type Language = (typeof LANGUAGES)[number];
export type Supertype = (typeof SUPERTYPES)[number];
export type Rarity = (typeof RARITIES)[number];
