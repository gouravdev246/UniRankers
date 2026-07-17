import { StreamChat } from 'stream-chat';
import { ENV } from '../config/env.js';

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
