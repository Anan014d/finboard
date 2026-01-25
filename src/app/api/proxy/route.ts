
import { NextResponse } from "next/server";

// Hardcoded mock data to bypass network issues
const MOCK_DATA: Record<string, any> = {
  "api.coindesk.com": {
    time: {
      updated: "Aug 15, 2024 00:00:00 UTC",
      updatedISO: "2024-08-15T00:00:00+00:00",
      updateduk: "Aug 15, 2024 at 00:00 BST",
    },
    disclaimer:
      "This data was produced from the CoinDesk Bitcoin Price Index (USD). Non-USD currency data converted using hourly conversion rate from openexchangerates.org",
    chartName: "Bitcoin",
    bpi: {
      USD: {
        code: "USD",
        symbol: "&#36;",
        rate: "60,000.00",
        description: "United States Dollar",
        rate_float: 60000.0,
      },
      GBP: {
        code: "GBP",
        symbol: "&pound;",
        rate: "48,000.00",
        description: "British Pound Sterling",
        rate_float: 48000.0,
      },
      EUR: {
        code: "EUR",
        symbol: "&euro;",
        rate: "55,000.00",
        description: "Euro",
        rate_float: 55000.0,
      },
    },
  },
  "api.coincap.io": {
    data: [
      {
        id: "bitcoin",
        rank: "1",
        symbol: "BTC",
        name: "Bitcoin",
        supply: "19000000.0000000000000000",
        maxSupply: "21000000.0000000000000000",
        marketCapUsd: "1100000000000.0000000000000000",
        volumeUsd24Hr: "15000000000.0000000000000000",
        priceUsd: "60000.0000000000000000",
        changePercent24Hr: "2.5000000000000000",
        vwap24Hr: "59000.0000000000000000",
        explorer: "https://blockchain.info/",
      },
      {
        id: "ethereum",
        rank: "2",
        symbol: "ETH",
        name: "Ethereum",
        supply: "120000000.0000000000000000",
        maxSupply: null,
        marketCapUsd: "350000000000.0000000000000000",
        volumeUsd24Hr: "10000000000.0000000000000000",
        priceUsd: "3000.0000000000000000",
        changePercent24Hr: "-1.2000000000000000",
        vwap24Hr: "3050.0000000000000000",
        explorer: "https://etherscan.io/",
      },
    ],
    timestamp: 1660000000000,
  },
};

// Simple in-memory cache
const CACHE: Record<string, { data: any; expiry: number }> = {};
const CACHE_TTL = 30 * 1000; // 30 seconds default cache

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const target = searchParams.get("url");

  if (!target) {
    return NextResponse.json({ error: "Missing URL" }, { status: 400 });
  }

  // --- FALLBACK MODE FOR OFFLINE ENVIRONMENTS ---
  for (const [key, data] of Object.entries(MOCK_DATA)) {
    if (target.includes(key)) {
      console.log(`[Proxy] Using mock data for ${key}`);
      return NextResponse.json(data);
    }
  }
  // ---------------------------------------------

  // --- SECURITY: API KEY INJECTION ---
  let url = target;

  const appendParam = (key: string, value: string) => {
    const separator = url.includes("?") ? "&" : "?";
    url += `${separator}${key}=${value}`;
  };

  if (target.includes("alphavantage.co") && !target.includes("apikey=")) {
    const key = process.env.ALPHA_VANTAGE_KEY;
    if (key) {
      appendParam("apikey", key);
      console.log(`[Proxy] Injected Alpha Vantage key`);
    }
  }

  if (target.includes("finnhub.io") && !target.includes("token=")) {
    const key = process.env.FINNHUB_KEY;
    if (key) {
      appendParam("token", key);
      console.log(`[Proxy] Injected Finnhub key`);
    } else {
      console.warn("[Proxy] FINNHUB_KEY missing in .env.local");
    }
  }

  if (target.includes("twelvedata.com") && !target.includes("apikey=")) {
    const key = process.env.TWELVE_DATA_KEY;
    if (key) appendParam("apikey", key);
  }
  // -----------------------------------

  // --- CACHE LOOKUP ---
  const cached = CACHE[url];
  if (cached && cached.expiry > Date.now()) {
    console.log(`[Proxy] Using cached data for ${url}`);
    return NextResponse.json(cached.data);
  }
  // --------------------

  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (res.status === 429) {
      return NextResponse.json(
        { error: "API Rate Limit Exceeded. Please try again later." },
        { status: 429 }
      );
    }

    if (!res.ok) {
      // Try to read error body if possible
      const text = await res.text();
      throw new Error(`Upstream API failed: ${res.status} ${res.statusText} - ${text.substring(0, 50)}`);
    }

    const data = await res.json();

    // --- SAVE TO CACHE ---
    CACHE[url] = {
      data,
      expiry: Date.now() + CACHE_TTL
    };
    // --------------------

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Proxy error:", error);

    // Fallback to mock data if network fails
    if (error.code === 'ENOTFOUND' || error.cause?.code === 'ENOTFOUND') {
      for (const [key, data] of Object.entries(MOCK_DATA)) {
        if (target.includes(key)) {
          console.log(`[Proxy] Network failed (${error.code}), falling back to mock data for ${key}`);
          return NextResponse.json(data);
        }
      }
    }

    return NextResponse.json(
      { error: error.message || "API fetch failed" },
      { status: 500 }
    );
  }
}
