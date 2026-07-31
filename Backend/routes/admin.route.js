import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import { alluser, deleteuser, edituser } from "../controllers/admin.controller.js";
import { upload } from "../config/cloudconfig.js";

router.get("/alluser", verifytoken, WrapAsync(alluser));

router.delete("/deleteuser/:id", verifytoken, WrapAsync(deleteuser));

router.put(
  "/edituser/:id",
  verifytoken,
  upload.single("profileImage"),
  WrapAsync(edituser),
);


export default router;
