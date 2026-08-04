import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import {
  addtowishlist,
  getWishlist,
  getWishlistStatus,
  removefromwishlist,
} from "../controllers/wishlist.controller.js";

router.post("/add/:id/:userId", verifytoken, WrapAsync(addtowishlist));

router.delete("/remove/:id/:userId", verifytoken, WrapAsync(removefromwishlist));

router.get("/status/:courseId", verifytoken, WrapAsync(getWishlistStatus));

router.get("/", verifytoken, WrapAsync(getWishlist));

export default router;
