const API_BASE = "https://api.pokemontcg.io/v2";

// In-memory cache with 5-minute TTL
const cache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }
  if (cached) {
    cache.delete(key);
  }
  return null;
}

function setCache(key: string, data: unknown) {
  cache.set(key, { data, timestamp: Date.now() });
}

export interface PokemonCard {
  id: string;
  name: string;
  supertype: string;
  subtypes?: string[];
  hp?: string;
  types?: string[];
  evolvesFrom?: string;
  abilities?: Array<{
    name: string;
    text: string;
    type: string;
  }>;
  attacks?: Array<{
    name: string;
    cost: string[];
    convertedEnergyCost: number;
    damage: string;
    text: string;
  }>;
  weaknesses?: Array<{
    type: string;
    value: string;
  }>;
  resistances?: Array<{
    type: string;
    value: string;
  }>;
  retreatCost?: string[];
  set: {
    id: string;
    name: string;
    series: string;
    printedTotal: number;
    total: number;
    releaseDate: string;
    images: {
      symbol: string;
      logo: string;
    };
  };
  number: string;
  artist?: string;
  rarity?: string;
  nationalPokedexNumbers?: number[];
  legalities?: {
    unlimited?: string;
    standard?: string;
    expanded?: string;
  };
  images: {
    small: string;
    large: string;
  };
  tcgplayer?: {
    url: string;
    updatedAt: string;
    prices?: Record<
      string,
      {
        low?: number;
        mid?: number;
        high?: number;
        market?: number;
        directLow?: number;
      }
    >;
  };
}

export interface SearchResponse {
  data: PokemonCard[];
  page: number;
  pageSize: number;
  count: number;
  totalCount: number;
}

export async function searchCards(
  query: string,
  page: number = 1,
  pageSize: number = 20
): Promise<SearchResponse> {
  const cacheKey = `search:${query}:${page}:${pageSize}`;
  const cached = getCached<SearchResponse>(cacheKey);
  if (cached) {
    return cached;
  }

  // Build the query - Pokemon TCG API uses Lucene query syntax
  const searchQuery = query.trim()
    ? `name:*${encodeURIComponent(query)}*`
    : "";

  const url = new URL(`${API_BASE}/cards`);
  if (searchQuery) {
    url.searchParams.set("q", searchQuery);
  }
  url.searchParams.set("page", page.toString());
  url.searchParams.set("pageSize", pageSize.toString());
  url.searchParams.set("orderBy", "-set.releaseDate");

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 300 }, // Cache for 5 minutes
  });

  if (!response.ok) {
    throw new Error(`Pokemon TCG API error: ${response.status}`);
  }

  const data = (await response.json()) as SearchResponse;
  setCache(cacheKey, data);
  return data;
}

export async function getCard(id: string): Promise<PokemonCard | null> {
  const cacheKey = `card:${id}`;
  const cached = getCached<PokemonCard>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch(`${API_BASE}/cards/${id}`, {
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error(`Pokemon TCG API error: ${response.status}`);
  }

  const { data } = await response.json();
  setCache(cacheKey, data);
  return data;
}

export interface PokemonSet {
  id: string;
  name: string;
  series: string;
  printedTotal: number;
  total: number;
  releaseDate: string;
  images: {
    symbol: string;
    logo: string;
  };
}

export async function getSets(): Promise<PokemonSet[]> {
  const cacheKey = "sets";
  const cached = getCached<PokemonSet[]>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch(`${API_BASE}/sets?orderBy=-releaseDate`, {
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 86400 }, // Cache for 24 hours
  });

  if (!response.ok) {
    throw new Error(`Pokemon TCG API error: ${response.status}`);
  }

  const { data } = await response.json();
  setCache(cacheKey, data);
  return data;
}

// Convert API card to database format
export function cardToDbFormat(card: PokemonCard) {
  return {
    id: card.id,
    name: card.name,
    supertype: card.supertype,
    subtypes: card.subtypes ? JSON.stringify(card.subtypes) : null,
    hp: card.hp || null,
    types: card.types ? JSON.stringify(card.types) : null,
    setId: card.set.id,
    setName: card.set.name,
    setSeries: card.set.series,
    number: card.number,
    artist: card.artist || null,
    rarity: card.rarity || null,
    imageSmall: card.images.small,
    imageLarge: card.images.large,
    tcgplayerUrl: card.tcgplayer?.url || null,
  };
}
