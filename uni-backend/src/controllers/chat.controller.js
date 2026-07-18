import { StreamChat } from 'stream-chat';
import { ENV } from '../config/env.js';
import User from '../models/User.js';

export const getStreamToken = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: 'User not authenticated' });
        }

        const apiKey = ENV.STREAM_API_KEY;
        const apiSecret = ENV.STREAM_API_SECRET;

        if (!apiKey || !apiSecret) {
            return res.status(500).json({ 
                success: false, 
                message: 'Stream credentials are not configured on the server.' 
            });
        }

        // Initialize server-side Stream Chat client
        const chatClient = StreamChat.getInstance(apiKey, apiSecret);

        const userId = user._id.toString();
        const userName = user.name || 'Anonymous User';
        // Only sync the image if it is a valid web URL, not a base64 data URI (prevents HTTP 413 Payload Too Large)
        const userImage = (user.profileimage && !user.profileimage.startsWith('data:')) ? user.profileimage : '';
        const role = user.role === 'admin' ? 'admin' : 'user';

        // Sync user to Stream Chat
        await chatClient.upsertUsers([{
            id: userId,
            name: userName,
            image: userImage,
            role: role
        }]);

        // Generate client user token
        const token = chatClient.createToken(userId);

        return res.status(200).json({
            success: true,
            token,
            apiKey
        });
    } catch (error) {
        console.error('Error generating Stream token:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to generate chat token',
            error: error.message
        });
    }
};

// Ensures a target user exists in Stream Chat before creating a DM channel.
// This is needed because users are only registered in Stream when they fetch their own token.
// If user A tries to DM user B who has never opened the chat page, user B won't exist in Stream.
export const ensureStreamUser = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId) {
            return res.status(400).json({ success: false, message: 'userId is required' });
        }

        // Look up the user in the database
        const dbUser = await User.findById(userId).select('name profileimage role');
        if (!dbUser) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const apiKey = ENV.STREAM_API_KEY;
        const apiSecret = ENV.STREAM_API_SECRET;

        if (!apiKey || !apiSecret) {
            return res.status(500).json({ 
                success: false, 
                message: 'Stream credentials are not configured on the server.' 
            });
        }

        const chatClient = StreamChat.getInstance(apiKey, apiSecret);

        const targetId = dbUser._id.toString();
        const targetName = dbUser.name || 'Anonymous User';
        const targetImage = (dbUser.profileimage && !dbUser.profileimage.startsWith('data:')) ? dbUser.profileimage : '';
        const targetRole = dbUser.role === 'admin' ? 'admin' : 'user';

        // Upsert the target user into Stream Chat
        await chatClient.upsertUsers([{
            id: targetId,
            name: targetName,
            image: targetImage,
            role: targetRole
        }]);

        return res.status(200).json({ success: true, message: 'User synced to Stream' });
    } catch (error) {
        console.error('Error ensuring Stream user:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to sync user to Stream',
            error: error.message
        });
    }
};
