import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";
import {
  validate,
  signupRules,
  loginRules,
  passwordUpdateRules,
} from "../middleware/validate.middleware";

const router = Router();

router.post("/signup", validate(signupRules), AuthController.signup);
router.post("/login", validate(loginRules), AuthController.login);
router.put(
  "/password",
  authenticate,
  validate(passwordUpdateRules),
  AuthController.updatePassword
);

export default router;
