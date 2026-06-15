import { Hono } from "hono";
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
import uploadRouter from "./upload";
import paymentsRouter from "./payments";
import vahanRouter from "./vahan";
import kycRouter from "./kyc";

const router = new Hono();

router.route("/", healthRouter);
router.route("/", carsRouter);
router.route("/", authRouter);
router.route("/", favoritesRouter);
router.route("/", sellRouter);
router.route("/", testdrivesRouter);
router.route("/", financingRouter);
router.route("/", dashboardRouter);
router.route("/", adminRouter);
router.route("/", inspectionsRouter);
router.route("/", testimonialsRouter);
router.route("/", uploadRouter);
router.route("/", paymentsRouter);
router.route("/", vahanRouter);
router.route("/", kycRouter);

export default router;
