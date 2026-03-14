import { NextResponse } from "next/server";

const ELEXON_BASE = "https://data.elexon.co.uk/bmrs/api/v1";

// In-memory cache
let cachedActuals = null;

async function fetchAllActuals() {
  if (cachedActuals) return cachedActuals;

  // Fetch all of January 2024 in chunks (the stream endpoint handles large ranges)
  const from = "2024-01-01T00:00:00Z";
  const to = "2024-02-01T00:00:00Z";

  const url = `${ELEXON_BASE}/datasets/FUELHH/stream?publishDateTimeFrom=${from}&publishDateTimeTo=${to}`;

  const resp = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!resp.ok) {
    throw new Error(`Elexon API error: ${resp.status}`);
  }

  const data = await resp.json();

  // Filter for WIND fuel type only and extract relevant fields
  const windData = data
    .filter((d) => d.fuelType === "WIND")
    .map((d) => ({
      startTime: d.startTime,
      generation: d.generation,
    }))
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  cachedActuals = windData;
  return windData;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const allData = await fetchAllActuals();

    // Filter by date range if provided
    let filtered = allData;
    if (from && to) {
      const fromDate = new Date(from);
      const toDate = new Date(to);
      filtered = allData.filter((d) => {
        const t = new Date(d.startTime);
        return t >= fromDate && t <= toDate;
      });
    }

    return NextResponse.json(filtered);
  } catch (error) {
    console.error("Error fetching actuals:", error);
    return NextResponse.json(
      { error: "Failed to fetch actual generation data" },
      { status: 500 }
    );
  }
}
