import { Router, type IRouter } from "express";
import healthRouter from "./health";
import searchesRouter from "./searches";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(searchesRouter);
router.use(statsRouter);

export default router;
