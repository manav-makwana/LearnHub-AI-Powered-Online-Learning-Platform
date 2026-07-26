import Course from "../Models/course.js";
import data from "./Data.js";
import mongoose from "mongoose";

const Mongo_URL = "mongodb://127.0.0.1:27017/Video_Host";
async function main() {
  await mongoose.connect(Mongo_URL);
}

main()
  .then((res) => {
    console.log("DB connection success ");
  })
  .catch((err) => {
    console.log(err);
  });

const initDB = async () => {
  await Course.deleteMany({});
  await Course.insertMany(data);
};

initDB();
