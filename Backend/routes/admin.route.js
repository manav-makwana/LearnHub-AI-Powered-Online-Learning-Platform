import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import {
  alluser,
  deleteuser,
  edituser,
} from "../controllers/admin.controller.js";
import { restrictTo } from "../Middleware/restrictTo.js";

router.get("/alluser", verifytoken, restrictTo("Admin"), WrapAsync(alluser));

router.delete(
  "/deleteuser/:id",
  verifytoken,
  restrictTo("Admin"),
  WrapAsync(deleteuser),
);

router.put(
  "/edituser/:id",
  verifytoken,
  restrictTo("Admin"),
  WrapAsync(edituser),
);

export default router;
