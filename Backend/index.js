import express from "express";
const app = express();
import cors from "cors";
import mongoose from "mongoose";
import errorhandler from "./Middleware/errorhandler.js";
import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import http from "http";
import connectIo from "./socket/socket.js";
import owner from "./util/test.js";
// routes
import coursesrouter from "./routes/courses.route.js";
import instructorrouter from "./routes/instructor.route.js";
import authrouter from "./routes/auth.route.js";
import reviewrouter from "./routes/review.route.js";
import verificationrouter from "./routes/verification.route.js";
import profilerouter from "./routes/profile.route.js";
import purchaserouter from "./routes/purchase.route.js";
import uploadrouter from "./routes/upload.route.js";
import adminrouter from "./routes/admin.route.js";
import courseprogressrouter from "./routes/courseprogress.route.js";
import historyrouter from "./routes/history.route.js";
import s3router from "./routes/s3.route.js";
import cartrouter from "./routes/cart.route.js";

app.use(cookieParser());
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ extended: true, limit: "500mb" }));

const server = http.createServer(app);
const Port = 8080;

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
  },
});

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

main()
  .then(() => {
    console.log("connection successful with DB");
  })
  .catch((error) => {
    console.log(error);
  });

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/Video_Host");
}

connectIo(io);

app.get("/", (req, res) => {
  res.send("working home");
});

// all common routes
app.use("/api/course", coursesrouter);

// all review routes
app.use("/api/review", reviewrouter);

// all instructor route
app.use("/api/instructor", instructorrouter);

// user route
app.use("/api/auth", authrouter);

// verification route
app.use("/api/verification", verificationrouter);

// user info routes
app.use("/api/userinfo", profilerouter);

// user purchase route
app.use("/api/purchase", purchaserouter);

// all upload
app.use("/api/upload", uploadrouter);

// all admin route
app.use("/api/admin", adminrouter);

// course progress routes
app.use("/api/progress", courseprogressrouter);

// history route
app.use("/api/history", historyrouter);

// s3 route
app.use("/api/s3", s3router);

// cart route
app.use("/api/cart", cartrouter);


server.listen(Port, () => {
  console.log(`server is listening on port ${Port}`);
  owner();
});

app.use(errorhandler);
