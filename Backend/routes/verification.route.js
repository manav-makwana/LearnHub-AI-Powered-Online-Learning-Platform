import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import {
  send_otp,
  sendCoursePurchaseEmail,
  verify_otp,
  verify_password,
  exist_email,
  change_password,
  sendCoursePurchaseEmailCart,
} from "../controllers/verification.controller.js";
import validateSchema from "../Middleware/validateSchema.js";
import { passwordSchema } from "../../shared/validation/passwordSchema.js";

router.post("/send_otp", WrapAsync(send_otp));

router.post(
  "/sendCoursePurchaseEmail/:userId/:courseId",
  WrapAsync(sendCoursePurchaseEmail),
);

router.post(
  "/sendCoursePurchaseEmailCart/:userId",
  WrapAsync(sendCoursePurchaseEmailCart),
);

router.post("/verify_otp", WrapAsync(verify_otp));

router.post("/verify_password", verifytoken, WrapAsync(verify_password));

router.post("/exist_email", WrapAsync(exist_email));

router.post(
  "/change_password",
  validateSchema(passwordSchema),
  WrapAsync(change_password),
);

export default router;
