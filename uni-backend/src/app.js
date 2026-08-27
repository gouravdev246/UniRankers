import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
// Redundant dotenv config removed, now managed in src/config/env.js
import limiter from './middlewares/rateLimit.middleware.js';
// Import Routes
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import profileRoutes from './routes/profile.routes.js';
import postRoutes from './routes/post.routes.js';
import commentRoutes from './routes/comment.routes.js';
import likeRoutes from './routes/like.routes.js';
import rankingRoutes from './routes/ranking.routes.js';
import teamFinderRoutes from './routes/teamFinder.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import mentorshipRoutes from './routes/mentorship.routes.js';
import socialRoutes from './routes/social.routes.js';
import adminRoutes from './routes/admin.routes.js'

import communityRoutes from "./routes/community.routes.js"

import miscellaneousRoutes from "./routes/miscellaneous.routes.js"
import chatRoutes from "./routes/chat.routes.js"

const app = express();


// Middlewares
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use(cookieParser());
app.use(cors({
    origin: '*',
    credentials: true
}));
app.use(limiter)
// Route Middlewares
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/comments', commentRoutes);
app.use('/api/v1/likes', likeRoutes);
app.use('/api/v1/rankings', rankingRoutes);
app.use('/api/v1/team-finder', teamFinderRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/mentorship', mentorshipRoutes);
app.use('/api/v1/social', socialRoutes);
app.use('/api/v1/community', communityRoutes);
app.use('/api/v1/miscellaneous', miscellaneousRoutes);
app.use('/api/v1/chat', chatRoutes);
// app.use('/api/v1/supporter', supporterRoutes);
app.use('/api/v1/admin', adminRoutes);

// Health Check
app.get('/', (req, res) => {
    res.send('Hello Rankers.... Backend is Live! v1.0.3');
});

export default app;