import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import {
  login,
  signup,
  logout,
  refresh,
  isAuthenticated,
} from "../controllers/auth.controller.js";
import validateSchema from "../Middleware/validateSchema.js";
import { loginSchema } from "../../shared/validation/loginSchema.js";
import { signupSchema } from "../../shared/validation/signupSchema.js";

router.post("/signup", validateSchema(signupSchema), WrapAsync(signup));

router.post("/login", validateSchema(loginSchema), WrapAsync(login));

router.post("/logout", WrapAsync(logout));

router.get("/isAuthenticated", WrapAsync(isAuthenticated));

router.post("/refresh", WrapAsync(refresh));

export default router;
