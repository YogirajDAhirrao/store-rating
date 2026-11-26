import { Router } from "express";
import { AdminController } from "../controllers/admin.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";
import {
  validate,
  createUserRules,
  createStoreRules,
} from "../middleware/validate.middleware";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/dashboard", AdminController.getDashboard);
router.post("/users", validate(createUserRules), AdminController.createUser);
router.get("/users", AdminController.getUsers);
router.get("/users/:id", AdminController.getUserById);
router.post("/stores", validate(createStoreRules), AdminController.createStore);
router.get("/stores", AdminController.getStores);

export default router;
