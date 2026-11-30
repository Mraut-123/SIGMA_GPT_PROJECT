import express from "express";
import Notification from "../models/Notification.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// 🔔 GET notifications
router.get("/notifications", authMiddleware, async(req, res) => {
    try {
        const notifications = await Notification.find({
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.json(notifications);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ✅ MARK AS READ
router.put("/notification/read/:id", authMiddleware, async(req, res) => {
    try {
        await Notification.findByIdAndUpdate(req.params.id, {
            isRead: true
        });

        res.json({ message: "Marked as read" });
    } catch (err) {
        res.status(500).json({ message: "Error" });
    }
});

export default router;