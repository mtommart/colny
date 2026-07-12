import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import flatsRouter from "./flats";
import residentsRouter from "./residents";
import visitorsRouter from "./visitors";
import complaintsRouter from "./complaints";
import billsRouter from "./bills";
import noticesRouter from "./notices";
import amenitiesRouter from "./amenities";
import bookingsRouter from "./bookings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(flatsRouter);
router.use(residentsRouter);
router.use(visitorsRouter);
router.use(complaintsRouter);
router.use(billsRouter);
router.use(noticesRouter);
router.use(amenitiesRouter);
router.use(bookingsRouter);

export default router;
