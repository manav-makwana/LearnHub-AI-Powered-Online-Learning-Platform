import { Worker } from "bullmq";
import {redis} from "../config/redis.js";
import { sendWelcomeEmail } from "../services/email.service.js";



const worker = new Worker(
  "email",
  async (job) => {
    console.log("Processing job:", job.name);

    if (job.name === "welcome-email") {
      await sendWelcomeEmail(job.data);
    }
  },
  {
    connection: redis,
    concurrency: 5,
  },
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.log(`Job ${job?.id} failed`);
  console.error(err);
});
