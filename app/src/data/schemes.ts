export interface Scheme {
  id: string;
  name: string;
  keywords: string[];
  apply_url: string;
  description: string;
  followups: { q: string; options: string[]; key: string }[];
  evaluate: (answers: Record<string, string>) => {
    verdict: "eligible" | "maybe" | "not_eligible";
    message: string;
  };
}

export const SCHEMES: Scheme[] = [
  {
    id: "pm-kisan",
    name: "PM-Kisan Samman Nidhi",
    keywords: ["pm-kisan", "pm kisan", "किसान सम्मान", "samman nidhi", "6000"],
    apply_url: "https://pmkisan.gov.in/RegistrationForm.aspx",
    description: "₹6,000 per year direct to landholding farmer families.",
    followups: [
      {
        q: "How much agricultural land do you own?",
        options: ["<2 hectares", "2–5 hectares", ">5 hectares"],
        key: "land",
      },
      {
        q: "Do you pay income tax?",
        options: ["Yes", "No"],
        key: "tax",
      },
      {
        q: "Are you a government employee / pensioner above ₹10,000?",
        options: ["Yes", "No"],
        key: "govjob",
      },
    ],
    evaluate: (a) => {
      if (a.tax === "Yes" || a.govjob === "Yes") {
        return {
          verdict: "not_eligible",
          message:
            "PM-Kisan excludes income tax payers and pensioners above ₹10,000/month. You may instead be eligible for PMFBY or KCC.",
        };
      }
      return {
        verdict: "eligible",
        message:
          "You appear eligible for PM-Kisan — ₹6,000/year in three instalments. Apply with Aadhaar + land records on the official portal.",
      };
    },
  },
  {
    id: "pmfby",
    name: "Pradhan Mantri Fasal Bima Yojana",
    keywords: ["fasal bima", "pmfby", "crop insurance", "फसल बीमा"],
    apply_url: "https://pmfby.gov.in/farmer/apply",
    description: "Crop insurance at 1.5–2% premium for kharif/rabi.",
    followups: [
      {
        q: "Do you grow a notified crop in a notified area?",
        options: ["Yes", "Not sure", "No"],
        key: "notified",
      },
      {
        q: "Do you have a bank/Aadhaar linked account?",
        options: ["Yes", "No"],
        key: "bank",
      },
    ],
    evaluate: (a) => {
      if (a.notified === "No") {
        return {
          verdict: "not_eligible",
          message:
            "PMFBY covers only notified crops in notified areas. Check with your block agriculture officer.",
        };
      }
      if (a.bank === "No") {
        return {
          verdict: "maybe",
          message: "Open a bank account linked to Aadhaar first — it is mandatory for PMFBY payouts.",
        };
      }
      return {
        verdict: "eligible",
        message:
          "You can enroll for PMFBY this season — premium is 2% kharif / 1.5% rabi of the sum insured.",
      };
    },
  },
  {
    id: "kcc",
    name: "Kisan Credit Card (KCC)",
    keywords: ["kcc", "kisan credit", "credit card", "loan", "ऋण"],
    apply_url: "https://pmkisan.gov.in/Documents/Kcc.pdf",
    description: "Short-term credit up to ₹3L at 4% effective (with prompt repayment).",
    followups: [
      {
        q: "Are you between 18 and 75 years old?",
        options: ["Yes", "No"],
        key: "age",
      },
      {
        q: "Do you own, lease, or sharecrop farmland?",
        options: ["Own", "Lease/Share-crop", "Neither"],
        key: "land",
      },
    ],
    evaluate: (a) => {
      if (a.age === "No" || a.land === "Neither") {
        return {
          verdict: "not_eligible",
          message:
            "KCC requires an 18–75 year farmer with land ownership, lease, or sharecropping rights.",
        };
      }
      return {
        verdict: "eligible",
        message:
          "You qualify for KCC. Visit any PSB/RRB/Co-op bank with Aadhaar, land record and photo. Up to ₹1.6L is collateral-free.",
      };
    },
  },
  {
    id: "pmksy-drip",
    name: "PMKSY — Per Drop More Crop (Drip/Sprinkler)",
    keywords: ["drip", "sprinkler", "irrigation", "ड्रिप", "सिंचाई"],
    apply_url: "https://pmksy.gov.in",
    description: "55% subsidy (small/marginal) on drip & sprinkler systems.",
    followups: [
      {
        q: "Are you a small or marginal farmer (≤2 ha)?",
        options: ["Yes", "No"],
        key: "marginal",
      },
    ],
    evaluate: (a) => ({
      verdict: "eligible",
      message:
        a.marginal === "Yes"
          ? "You get 55% subsidy on drip/sprinkler. Apply via your state agriculture portal."
          : "You get 45% subsidy on drip/sprinkler. Apply via your state agriculture portal.",
    }),
  },
];

export function detectScheme(query: string): Scheme | null {
  const q = query.toLowerCase();
  for (const s of SCHEMES) {
    for (const kw of s.keywords) if (q.includes(kw.toLowerCase())) return s;
  }
  return null;
}
