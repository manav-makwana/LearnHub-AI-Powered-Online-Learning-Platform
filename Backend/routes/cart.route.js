import express from "express";
const router = express.Router();
import verifytoken from "../Middleware/verifyAccessToken.js";
import WrapAsync from "../util/WrapAsync.js";
import {
  addToCart,
  removeFromCart,
  getCartStatus,
  getCart,
  removeCart,
} from "../controllers/cart.controller.js";

router.post("/add/:courseId", verifytoken, WrapAsync(addToCart));

router.delete("/remove/:courseId", verifytoken, WrapAsync(removeFromCart));

router.get("/status/:courseId", verifytoken, WrapAsync(getCartStatus));

router.get("/", verifytoken, WrapAsync(getCart));

router.delete("/removecart/:userid", removeCart);

export default router;
