import { Router } from "express";
import { StoreOwnerController } from "../controllers/store-owner.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate, authorize("store_owner"));

router.get("/dashboard", StoreOwnerController.getDashboard);

export default router;
