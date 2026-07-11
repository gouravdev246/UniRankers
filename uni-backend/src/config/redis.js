import Redis from "ioredis";
import { ENV } from "./env.js";

const redis = new Redis(ENV.REDIS_URL, {
    maxRetriesPerRequest: 3,
});

redis.on("connect", () => {
    console.log("🚀 Connected to Redis successfully.");
});

redis.on("error", (error) => {
    console.error("❌ Redis connection error:", error);
});

export default redis;
