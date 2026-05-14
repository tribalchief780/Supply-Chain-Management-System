import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import productsRouter from "./products";
import ordersRouter from "./orders";
import inventoryRouter from "./inventory";
import feedbackRouter from "./feedback";
import dashboardRouter from "./dashboard";
import forecastingRouter from "./forecasting";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(inventoryRouter);
router.use(feedbackRouter);
router.use(dashboardRouter);
router.use(forecastingRouter);

export default router;
