import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, searchesTable, schemesTable } from "@workspace/db";
import {
  GetStatsResponse,
  GetPopularCategoriesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", async (_req, res): Promise<void> => {
  const [searchAgg] = await db
    .select({
      totalSearches: sql<number>`count(*)::int`,
      countriesCovered: sql<number>`count(distinct (${searchesTable.profile} ->> 'country'))::int`,
    })
    .from(searchesTable);

  const [schemeAgg] = await db
    .select({
      totalSchemesSurfaced: sql<number>`count(*)::int`,
      averageMatchScore: sql<number>`coalesce(round(avg(${schemesTable.matchScore})), 0)::int`,
    })
    .from(schemesTable);

  res.json(
    GetStatsResponse.parse({
      totalSearches: searchAgg?.totalSearches ?? 0,
      totalSchemesSurfaced: schemeAgg?.totalSchemesSurfaced ?? 0,
      averageMatchScore: schemeAgg?.averageMatchScore ?? 0,
      countriesCovered: searchAgg?.countriesCovered ?? 0,
    }),
  );
});

router.get("/popular-categories", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      category: schemesTable.category,
      count: sql<number>`count(*)::int`,
    })
    .from(schemesTable)
    .groupBy(schemesTable.category)
    .orderBy(sql`count(*) desc`)
    .limit(8);

  res.json(GetPopularCategoriesResponse.parse(rows));
});

export default router;
