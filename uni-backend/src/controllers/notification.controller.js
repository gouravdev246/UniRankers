import Notification from "../models/Notification.js";

/**
 * Get all notifications for the authenticated user
 */
export const getNotifications = async (req, res) => {
    try {
        const userId = req.user?._id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        const notifications = await Notification.find({ recipient: userId })
            .populate('sender', 'name profileimage')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Notification.countDocuments({ recipient: userId });

        return res.status(200).json({
            success: true,
            notifications,
            total,
            currentPage: page,
            totalPages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error("Get Notifications Error:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Mark a specific notification or all notifications as read
 */
export const markAsRead = async (req, res) => {
    try {
        const { notificationId } = req.body;
        const userId = req.user?._id;

        if (notificationId) {
            // Mark individual
            await Notification.findOneAndUpdate(
                { _id: notificationId, recipient: userId },
                { read: true }
            );
        } else {
            // Mark all as read
            await Notification.updateMany(
                { recipient: userId, read: false },
                { read: true }
            );
        }

        return res.status(200).json({
            success: true,
            message: "Notification(s) marked as read"
        });
    } catch (error) {
        console.error("Mark As Read Error:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Get count of unread notifications for the "Red Dot" badge
 */
export const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user?._id;
        const count = await Notification.countDocuments({ recipient: userId, read: false });

        return res.status(200).json({
            success: true,
            unreadCount: count
        });
    } catch (error) {
        console.error("Unread Count Error:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};
