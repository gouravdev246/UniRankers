import { ENV } from './config/env.js';
import app from './app.js';
import connectDB from './config/db.js';
import {initCronJobs} from '../src/jobs/ranking.job.js'

connectDB();
initCronJobs();
app.listen(ENV.PORT, () => {
    console.log(`Server Start : http://localhost:${ENV.PORT}`);
});