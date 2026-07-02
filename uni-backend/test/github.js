import { getTotalCommitContributions } from "../src/services/github.service.js";

getTotalCommitContributions("Ananya-mandal56").then((stats) => {
    console.log(stats);
}).catch((error) => {
    console.error(error);
});