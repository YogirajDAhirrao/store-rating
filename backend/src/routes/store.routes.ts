import { Router } from "express";
import { StoreController } from "../controllers/store.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validate, ratingRules } from "../middleware/validate.middleware";

const router = Router();

router.use(authenticate, authorize("user"));

router.get("/", StoreController.getStores);
router.post("/:id/rate", validate(ratingRules), StoreController.submitRating);

export default router;
