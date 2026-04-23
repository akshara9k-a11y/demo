import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, searchesTable, schemesTable } from "@workspace/db";
import {
  CreateSearchBody,
  GetSearchParams,
  GetSearchResponse,
  DeleteSearchParams,
  ListSearchesResponse,
} from "@workspace/api-zod";
import {
  findSchemesForProfile,
  type ProfileInput,
} from "../lib/scheme-matcher";

const router: IRouter = Router();

function toProfile(raw: unknown): ProfileInput {
  return raw as ProfileInput;
}

function topCategoryOf(schemes: { category: string }[]): string | undefined {
  const counts = new Map<string, number>();
  for (const s of schemes) {
    counts.set(s.category, (counts.get(s.category) ?? 0) + 1);
  }
  let top: string | undefined;
  let max = 0;
  for (const [cat, n] of counts) {
    if (n > max) {
      max = n;
      top = cat;
    }
  }
  return top;
}

router.get("/searches", async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(searchesTable)
    .orderBy(desc(searchesTable.createdAt))
    .limit(50);

  const summaries = await Promise.all(
    rows.map(async (row) => {
      const schemeRows = await db
        .select({ category: schemesTable.category })
        .from(schemesTable)
        .where(eq(schemesTable.searchId, row.id));
      return {
        id: row.id,
        createdAt: row.createdAt,
        profile: toProfile(row.profile),
        schemeCount: schemeRows.length,
        topCategory: topCategoryOf(schemeRows),
      };
    }),
  );

  res.json(ListSearchesResponse.parse(summaries));
});

router.post("/searches", async (req, res): Promise<void> => {
  const parsed = CreateSearchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const profile = parsed.data.profile as ProfileInput;
  req.log.info({ country: profile.country }, "Running scheme match");

  let result;
  try {
    result = await findSchemesForProfile(profile);
  } catch (err) {
    req.log.error({ err }, "Scheme matcher failed");
    res
      .status(502)
      .json({ error: "We could not reach the matching service. Please try again." });
    return;
  }

  const [search] = await db
    .insert(searchesTable)
    .values({ profile, summary: result.summary })
    .returning();

  let inserted: typeof schemesTable.$inferSelect[] = [];
  if (result.schemes.length > 0) {
    inserted = await db
      .insert(schemesTable)
      .values(
        result.schemes.map((s) => ({
          searchId: search.id,
          name: s.name,
          category: s.category,
          description: s.description,
          eligibility: s.eligibility,
          benefits: s.benefits,
          howToApply: s.howToApply,
          officialUrl: s.officialUrl,
          matchScore: s.matchScore,
          matchReason: s.matchReason,
        })),
      )
      .returning();
  }

  res.status(201).json(
    GetSearchResponse.parse({
      id: search.id,
      createdAt: search.createdAt,
      profile: search.profile,
      summary: search.summary,
      schemes: inserted
        .sort((a, b) => b.matchScore - a.matchScore)
        .map((s) => ({
          id: s.id,
          name: s.name,
          category: s.category,
          description: s.description,
          eligibility: s.eligibility,
          benefits: s.benefits,
          howToApply: s.howToApply,
          officialUrl: s.officialUrl ?? undefined,
          matchScore: s.matchScore,
          matchReason: s.matchReason,
        })),
    }),
  );
});

router.get("/searches/:id", async (req, res): Promise<void> => {
  const params = GetSearchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [search] = await db
    .select()
    .from(searchesTable)
    .where(eq(searchesTable.id, params.data.id));

  if (!search) {
    res.status(404).json({ error: "Search not found" });
    return;
  }

  const schemes = await db
    .select()
    .from(schemesTable)
    .where(eq(schemesTable.searchId, search.id));

  res.json(
    GetSearchResponse.parse({
      id: search.id,
      createdAt: search.createdAt,
      profile: search.profile,
      summary: search.summary,
      schemes: schemes
        .sort((a, b) => b.matchScore - a.matchScore)
        .map((s) => ({
          id: s.id,
          name: s.name,
          category: s.category,
          description: s.description,
          eligibility: s.eligibility,
          benefits: s.benefits,
          howToApply: s.howToApply,
          officialUrl: s.officialUrl ?? undefined,
          matchScore: s.matchScore,
          matchReason: s.matchReason,
        })),
    }),
  );
});

router.delete("/searches/:id", async (req, res): Promise<void> => {
  const params = DeleteSearchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(searchesTable)
    .where(eq(searchesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Search not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
