import { anthropic } from "@workspace/integrations-anthropic-ai";

export type ProfileInput = {
  country: string;
  ageGroup: string;
  gender?: string;
  occupation: string;
  incomeLevel: string;
  education?: string;
  situation: string;
};

export type MatchedScheme = {
  name: string;
  category: string;
  description: string;
  eligibility: string;
  benefits: string;
  howToApply: string;
  officialUrl: string | null;
  matchScore: number;
  matchReason: string;
};

export type MatcherResult = {
  summary: string;
  schemes: MatchedScheme[];
};

const SYSTEM_PROMPT = `You are Assan, a meticulous research assistant specialized in finding government schemes, grants, scholarships, subsidies, welfare programs, public benefits, tax credits, and similar publicly funded support programs that real people may qualify for, anywhere in the world.

Your job: given a short profile of a person, return a curated list of programs likely to fit their situation, ranked by fit. Focus on real, well-known programs that exist as of your training data. If you are uncertain a program exists, do not invent it. Prefer national programs first, then regional/state programs if implied by the country. It is better to return 5 high-quality matches than 12 weak ones.

You MUST respond with ONLY a single JSON object matching this TypeScript shape, with no preamble, no markdown fences, and no commentary:

{
  "summary": string,           // 2-3 sentences summarizing the person's situation and what types of support they should focus on
  "schemes": [
    {
      "name": string,                 // Official program name
      "category": string,             // Short category like "Education", "Housing", "Healthcare", "Income Support", "Employment", "Agriculture", "Small Business", "Family & Children", "Senior", "Disability", "Tax Credit", "Food", "Energy"
      "description": string,          // 1-2 sentences explaining what the program does
      "eligibility": string,          // Who qualifies, in plain language
      "benefits": string,             // What you get
      "howToApply": string,           // Practical steps the person can take next
      "officialUrl": string | null,   // Official government URL if you are confident, else null
      "matchScore": number,           // 0-100 integer fit score for THIS person
      "matchReason": string           // 1-2 sentences explaining why this fits the person's profile specifically
    }
  ]
}

Return between 4 and 8 schemes. Sort by matchScore descending. Use plain prose with no markdown formatting inside string fields.`;

function buildUserPrompt(profile: ProfileInput): string {
  const lines = [
    `Country: ${profile.country}`,
    `Age group: ${profile.ageGroup}`,
    profile.gender ? `Gender: ${profile.gender}` : null,
    `Occupation: ${profile.occupation}`,
    `Income level: ${profile.incomeLevel}`,
    profile.education ? `Education: ${profile.education}` : null,
    `Situation / goals: ${profile.situation}`,
  ].filter(Boolean);
  return `Find government schemes and benefit programs that this person may qualify for.\n\n${lines.join("\n")}`;
}

function clampScore(n: unknown): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return 50;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  // Strip optional markdown fences
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenceMatch ? fenceMatch[1] : trimmed;
  // Find first { ... } block
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in model response");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

export async function findSchemesForProfile(
  profile: ProfileInput,
): Promise<MatcherResult> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: buildUserPrompt(profile),
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Model returned no text content");
  }

  const parsed = extractJson(textBlock.text) as {
    summary?: unknown;
    schemes?: unknown;
  };

  const summary = asString(
    parsed.summary,
    "Here are programs that may fit your situation.",
  );

  const rawSchemes = Array.isArray(parsed.schemes) ? parsed.schemes : [];
  const schemes: MatchedScheme[] = rawSchemes
    .map((raw: unknown): MatchedScheme | null => {
      if (!raw || typeof raw !== "object") return null;
      const r = raw as Record<string, unknown>;
      const name = asString(r.name).trim();
      if (!name) return null;
      const officialUrlRaw = r.officialUrl;
      const officialUrl =
        typeof officialUrlRaw === "string" && officialUrlRaw.trim() !== ""
          ? officialUrlRaw.trim()
          : null;
      return {
        name,
        category: asString(r.category, "General"),
        description: asString(r.description),
        eligibility: asString(r.eligibility),
        benefits: asString(r.benefits),
        howToApply: asString(r.howToApply),
        officialUrl,
        matchScore: clampScore(r.matchScore),
        matchReason: asString(r.matchReason),
      };
    })
    .filter((s): s is MatchedScheme => s !== null)
    .sort((a, b) => b.matchScore - a.matchScore);

  return { summary, schemes };
}
