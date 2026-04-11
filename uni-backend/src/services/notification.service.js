import Notification from '../models/Notification.js';

/**
 * Centrally managed notification creation.
 * We use this to ensure consistent notification formats across the platform.
 */
export const createNotification = async ({
    recipient,
    sender,
    type,
    relatedId = null,
    message
}) => {
    try {
        // Basic validation
        if (!recipient || !sender || !type || !message) {
            console.error("Missing required fields for notification");
            return null;
        }

        // Don't notify yourself (e.g., if you like your own post)
        if (recipient.toString() === sender.toString()) {
            return null;
        }

        const notification = await Notification.create({
            recipient,
            sender,
            type,
            relatedId,
            message
        });

        return notification;
    } catch (error) {
        console.error("Critical Error in Notification Service:", error);
        return null;
    }
};