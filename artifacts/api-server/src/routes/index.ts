import { Router, type IRouter } from "express";
import healthRouter from "./health";
import carsRouter from "./cars";
import authRouter from "./auth";
import favoritesRouter from "./favorites";
import sellRouter from "./sell";
import testdrivesRouter from "./testdrives";
import financingRouter from "./financing";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";
import inspectionsRouter from "./inspections";
import testimonialsRouter from "./testimonials";

const router: IRouter = Router();

router.use(healthRouter);
router.use(carsRouter);
router.use(authRouter);
router.use(favoritesRouter);
router.use(sellRouter);
router.use(testdrivesRouter);
router.use(financingRouter);
router.use(dashboardRouter);
router.use(adminRouter);
router.use(inspectionsRouter);
router.use(testimonialsRouter);

export default router;
