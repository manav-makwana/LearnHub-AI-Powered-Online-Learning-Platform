import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";

import {
  addreview,
  deletereview,
  toggleDislike,
  toggleLike,
} from "../controllers/review.controller.js";

router.post("/addreview/:id", verifytoken, WrapAsync(addreview));

router.delete(
  "/deletereview/:reviewid/:id",
  verifytoken,
  WrapAsync(deletereview),
);

router.post("/toggle-like/:id", verifytoken, WrapAsync(toggleLike));

router.post("/toggle-dislike/:id", verifytoken, WrapAsync(toggleDislike));

export default router;
