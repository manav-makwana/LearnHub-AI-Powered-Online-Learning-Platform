import express from "express";
const router = express.Router();
import wrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import { getPurchaseHistory } from "../controllers/history.controller.js";

router.get("/:userId", verifytoken, wrapAsync(getPurchaseHistory));

export default router;
