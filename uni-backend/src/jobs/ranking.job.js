import cron from 'node-cron';
import { recalculateUserRanking } from '../services/ranking.service.js';

export  const initCronJobs = () => {
    // Runs at 00:00 (Midnight) every day
    cron.schedule('0 0 * * *', async () => {
        console.log('⏰ Running Midnight Ranking Update...');
        try {
            await recalculateUserRanking();
            console.log('✅ Rankings updated successfully.');
        } catch (error) {
            console.error('❌ Cron Job Failed:', error);
        }
    });
    
    console.log("📝 Cron Jobs Registered");
};