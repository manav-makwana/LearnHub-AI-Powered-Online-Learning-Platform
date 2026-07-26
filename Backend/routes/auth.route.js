import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import { login, signup, logout, refresh } from "../controllers/auth.controller.js";

router.post("/signup", WrapAsync(signup));

router.post("/login", WrapAsync(login));

router.post("/logout", WrapAsync(logout));

router.post("/refresh", WrapAsync(refresh));

export default router;
