import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import {
  getprofile,
  updateprofile,
  removeimage,
  addtowishlist,
  removefromwishlist,
} from "../controllers/profile.controller.js";
import validateSchema from "../Middleware/validateSchema.js";
import { profileSchema } from "../../shared/validation/profileSchema.js";

router.get("/profile/:id", verifytoken, WrapAsync(getprofile));

router.put(
  "/profile/update/:id",
  verifytoken,

  validateSchema(profileSchema),
  WrapAsync(updateprofile),
);

router.post("/deleteprofileimg", verifytoken, WrapAsync(removeimage));

router.post(
  "/addtowishlist/:id/:userid",
  verifytoken,
  WrapAsync(addtowishlist),
);

router.post(
  "/removefromwishlist/:id/:userid",
  verifytoken,
  WrapAsync(removefromwishlist),
);

export default router;
