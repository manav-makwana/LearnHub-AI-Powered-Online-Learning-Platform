import { createClient } from "redis";
import IORedis from "ioredis";

// Used for OTP, normal Redis operations
const client = createClient({
  url: "redis://127.0.0.1:6379",
});

client.on("error", (err) => {
  console.error("Redis client error:", err);
});

await client.connect();

console.log("Redis client connected");

export default client;

// Used by BullMQ
export const redis = new IORedis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
});

redis.on("connect", () => {
  console.log("BullMQ Redis connected");
});

redis.on("error", (err) => {
  console.error("BullMQ Redis error:", err);
});
