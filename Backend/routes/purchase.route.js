import express from "express";
const router = express.Router();
import wrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import { buycourse} from "../controllers/purchase.controller.js";

router.post("/buycourse", verifytoken, wrapAsync(buycourse));

export default router;
