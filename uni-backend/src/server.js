import { ENV } from './config/env.js';
import app from './app.js';
import connectDB from './config/db.js';
import {initCronJobs} from '../src/jobs/ranking.job.js'
// import dns from 'node:dns';
// dns.setDefaultResultOrder('ipv4first'); // Forces Node to prefer IPv4 over IPv6

connectDB();
initCronJobs();
app.listen(ENV.PORT, () => {
    console.log(`Server Start : http://localhost:${ENV.PORT}`);
});