import { getLeetCodeStats } from "../src/services/leetcode.service.js";

getLeetCodeStats("purplecrayon").then((stats) => {
    console.log(stats);
}).catch((error) => {
    console.error(error);
});