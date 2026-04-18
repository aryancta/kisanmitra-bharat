import type { MandiCardData } from "@/lib/types";

export interface MandiRow {
  commodity: string;
  district: string;
  mandi: string;
  state: string;
  price: number;
  unit: string;
  trend_30d: number[];
  change_pct: number;
  aliases: string[];
}

function synthTrend(base: number, vol = 0.03, n = 30): number[] {
  const arr: number[] = [];
  let cur = base;
  for (let i = 0; i < n; i++) {
    const drift = (Math.sin(i / 3) + Math.cos(i / 5)) * vol * 0.3;
    const noise = (Math.random() - 0.5) * vol;
    cur = Math.max(base * 0.8, Math.min(base * 1.2, cur * (1 + drift + noise)));
    arr.push(Math.round(cur));
  }
  arr[arr.length - 1] = base;
  return arr;
}

export const MANDI_DATA: MandiRow[] = [
  {
    commodity: "Soybean",
    district: "Indore",
    mandi: "Indore Chhawni",
    state: "Madhya Pradesh",
    price: 4820,
    unit: "₹/quintal",
    change_pct: 2.1,
    trend_30d: synthTrend(4820),
    aliases: ["soya", "soyabean", "सोयाबीन"],
  },
  {
    commodity: "Soybean",
    district: "Latur",
    mandi: "Latur APMC",
    state: "Maharashtra",
    price: 4710,
    unit: "₹/quintal",
    change_pct: 0.8,
    trend_30d: synthTrend(4710),
    aliases: ["soya", "सोयाबीन"],
  },
  {
    commodity: "Wheat",
    district: "Khanna",
    mandi: "Khanna Mandi",
    state: "Punjab",
    price: 2345,
    unit: "₹/quintal",
    change_pct: 0.5,
    trend_30d: synthTrend(2345, 0.015),
    aliases: ["गेहूं", "gehu"],
  },
  {
    commodity: "Wheat",
    district: "Karnal",
    mandi: "Karnal Mandi",
    state: "Haryana",
    price: 2320,
    unit: "₹/quintal",
    change_pct: 0.2,
    trend_30d: synthTrend(2320, 0.015),
    aliases: ["गेहूं"],
  },
  {
    commodity: "Onion",
    district: "Nashik",
    mandi: "Lasalgaon",
    state: "Maharashtra",
    price: 2450,
    unit: "₹/quintal",
    change_pct: 6.0,
    trend_30d: synthTrend(2450, 0.05),
    aliases: ["pyaaz", "प्याज", "कांदा", "kanda"],
  },
  {
    commodity: "Cotton",
    district: "Adilabad",
    mandi: "Adilabad Market",
    state: "Telangana",
    price: 7120,
    unit: "₹/quintal",
    change_pct: -1.2,
    trend_30d: synthTrend(7120, 0.025),
    aliases: ["kapas", "कपास", "பருத்தி"],
  },
  {
    commodity: "Tomato",
    district: "Kolar",
    mandi: "Kolar APMC",
    state: "Karnataka",
    price: 1650,
    unit: "₹/quintal",
    change_pct: -4.5,
    trend_30d: synthTrend(1650, 0.08),
    aliases: ["टमाटर", "tamatar"],
  },
  {
    commodity: "Paddy",
    district: "Karnal",
    mandi: "Karnal Grain Market",
    state: "Haryana",
    price: 2285,
    unit: "₹/quintal",
    change_pct: 0.3,
    trend_30d: synthTrend(2285, 0.012),
    aliases: ["rice", "चावल", "धान"],
  },
  {
    commodity: "Sugarcane",
    district: "Muzaffarnagar",
    mandi: "Muzaffarnagar",
    state: "Uttar Pradesh",
    price: 355,
    unit: "₹/quintal",
    change_pct: 0.0,
    trend_30d: synthTrend(355, 0.005),
    aliases: ["गन्ना", "ganna"],
  },
  {
    commodity: "Chilli",
    district: "Guntur",
    mandi: "Guntur Mirchi Yard",
    state: "Andhra Pradesh",
    price: 18500,
    unit: "₹/quintal",
    change_pct: 3.2,
    trend_30d: synthTrend(18500, 0.04),
    aliases: ["mirchi", "मिर्च", "மிளகாய்"],
  },
  {
    commodity: "Tur",
    district: "Akola",
    mandi: "Akola APMC",
    state: "Maharashtra",
    price: 9650,
    unit: "₹/quintal",
    change_pct: 1.5,
    trend_30d: synthTrend(9650, 0.03),
    aliases: ["arhar", "अरहर", "तूर"],
  },
  {
    commodity: "Maize",
    district: "Davangere",
    mandi: "Davangere APMC",
    state: "Karnataka",
    price: 2180,
    unit: "₹/quintal",
    change_pct: -0.8,
    trend_30d: synthTrend(2180, 0.02),
    aliases: ["मक्का", "makka", "corn"],
  },
];

export function findMandi(query: string): MandiRow | null {
  const q = query.toLowerCase();
  let best: MandiRow | null = null;
  let bestScore = 0;
  for (const row of MANDI_DATA) {
    let score = 0;
    if (q.includes(row.commodity.toLowerCase())) score += 3;
    for (const a of row.aliases) if (q.includes(a.toLowerCase())) score += 3;
    if (q.includes(row.district.toLowerCase())) score += 2;
    if (q.includes(row.state.toLowerCase())) score += 1;
    if (q.includes(row.mandi.toLowerCase())) score += 2;
    if (score > bestScore) {
      bestScore = score;
      best = row;
    }
  }
  return bestScore >= 2 ? best : null;
}

export function toMandiCard(row: MandiRow): MandiCardData {
  return {
    commodity: row.commodity,
    district: row.district,
    mandi: row.mandi,
    state: row.state,
    price: row.price,
    unit: row.unit,
    trend_7d: row.trend_30d.slice(-7),
    change_pct: row.change_pct,
  };
}
