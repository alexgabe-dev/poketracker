import { NextRequest, NextResponse } from "next/server";
import { searchCards } from "@/lib/pokemon-tcg";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = parseInt(searchParams.get("pageSize") || "20", 10);

  try {
    const results = await searchCards(query, page, pageSize);
    return NextResponse.json(results);
  } catch (error) {
    console.error("Pokemon TCG API search error:", error);
    return NextResponse.json(
      { error: "Failed to search cards" },
      { status: 500 }
    );
  }
}
