import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import {
  getPurchaseHistory,
  buycourse,
  purchaseStatus,
  cartPurchase
} from "../controllers/purchaseHistory.controller.js";

router.get("/gethistory/:userId", verifytoken, WrapAsync(getPurchaseHistory));

router.post("/purchase/buycourse", verifytoken, WrapAsync(buycourse));

router.post("/purchase/status", verifytoken, WrapAsync(purchaseStatus));

router.post("/purchase/cartPurchase",verifytoken,WrapAsync(cartPurchase))

export default router;
