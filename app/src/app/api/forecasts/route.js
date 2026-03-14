import { NextResponse } from "next/server";

const ELEXON_BASE = "https://data.elexon.co.uk/bmrs/api/v1";

// In-memory cache
let cachedForecasts = null;

async function fetchAllForecasts() {
    if (cachedForecasts) return cachedForecasts;

    // Fetch all of January 2024 forecasts
    // WINDFOR publishes forecasts multiple times per day, each covering up to 48h ahead
    // We need to fetch by publishDateTimeFrom/To to get all forecasts published in January
    const from = "2024-01-01T00:00:00Z";
    const to = "2024-02-01T00:00:00Z";

    const url = `${ELEXON_BASE}/datasets/WINDFOR/stream?publishDateTimeFrom=${from}&publishDateTimeTo=${to}`;

    const resp = await fetch(url, {
        headers: { Accept: "application/json" },
    });

    if (!resp.ok) {
        throw new Error(`Elexon API error: ${resp.status}`);
    }

    const data = await resp.json();

    // Extract relevant fields and filter for 0-48h horizon
    const forecasts = data
        .filter((d) => {
            const publish = new Date(d.publishTime);
            const target = new Date(d.startTime);
            const horizonHours = (target - publish) / (1000 * 60 * 60);
            return horizonHours >= 0 && horizonHours <= 48;
        })
        .map((d) => ({
            startTime: d.startTime,
            publishTime: d.publishTime,
            generation: d.generation,
        }))
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

    cachedForecasts = forecasts;
    return forecasts;
}

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const from = searchParams.get("from");
        const to = searchParams.get("to");

        const allData = await fetchAllForecasts();

        // Filter by target time range if provided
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
        console.error("Error fetching forecasts:", error);
        return NextResponse.json(
            { error: "Failed to fetch forecast data" },
            { status: 500 }
        );
    }
}
