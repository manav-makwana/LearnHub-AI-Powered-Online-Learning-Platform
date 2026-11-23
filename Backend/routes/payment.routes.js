import express from "express";

import {
  createOrder,
  verifyPayment,
  coursePurchaseStatus,
  purchaseHistory
} from "../controllers/payment.controller.js";

import verifytoken from "../Middleware/verifyAccessToken.js";

const router = express.Router();

router.post("/create-order", verifytoken, createOrder);

router.post("/verify-payment", verifytoken, verifyPayment);

router.post("/course-purchase-status", verifytoken, coursePurchaseStatus);

router.get("/purchase-history", verifytoken, purchaseHistory);

export default router;
