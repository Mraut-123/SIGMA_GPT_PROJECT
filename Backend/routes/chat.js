import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";
// import { streamOpenAIResponse } from "../utils/openai.js";

import authMiddleware from "../middleware/authMiddleware.js";
//import Notification from "../models/Notification.js";

const router = express.Router();


// ==============================
// GET ALL THREADS
// ==============================
router.get("/", authMiddleware, async (req, res) => {
    try {
        const threads = await Thread.find({ userId: req.user.userId })
            .sort({ updatedAt: -1 });

        res.json(threads);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch threads" });
    }
});


// ==============================
// GET SINGLE THREAD
// ==============================
router.get("/:threadId", authMiddleware, async (req, res) => {
    try {
        const thread = await Thread.findOne({
            threadId: req.params.threadId,
            userId: req.user.userId
        });

        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }

        res.json(thread);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch thread" });
    }
});
// router.get("/notifications", authMiddleware, async(req, res) => {

//     const notifications = await Notification.find({
//         userId: req.user.id
//     }).sort({ createdAt: -1 });

//     res.json(notifications);
// });

// router.put("/notification/read/:id", authMiddleware, async(req, res) => {

//     await Notification.findByIdAndUpdate(req.params.id, {
//         isRead: true
//     });

//     res.json({ message: "Marked as read" });
// });
// ==============================
// DELETE THREAD
// ==============================
router.delete("/:threadId", authMiddleware, async (req, res) => {
    try {
        const deletedThread = await Thread.findOneAndDelete({
            threadId: req.params.threadId,
            userId: req.user.userId
        });

        if (!deletedThread) {
            return res.status(404).json({ error: "Thread not found" });
        }

        res.json({ message: "Thread deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: "Delete failed" });
    }
});


// ==============================
// CHAT (CREATE / UPDATE THREAD)
// ==============================
router.post("/chat", authMiddleware, async (req, res) => {
    const { threadId, message } = req.body;

    if (!message)
        return res.status(400).json({ error: "Message required" });

    try {
        let thread = await Thread.findOne({
            threadId,
            userId: req.user.userId
        });

        // Create new thread if not exists
        if (!thread) {
            thread = new Thread({
                threadId,
                userId: req.user.userId,
                title: message.substring(0, 30),
                messages: []
            });
            await thread.save();

        }

        // Add user message
        thread.messages.push({
            role: "user",
            content: message
        });

        // Get AI reply
        const assistantReply = await getOpenAIAPIResponse(message);
        //const assistantReply = await streamOpenAIResponse(message);

        thread.messages.push({
            role: "assistant",
            content: assistantReply
        });

        thread.updatedAt = new Date();
        await thread.save();

        res.json({
            reply: assistantReply,
            threadId: thread.threadId
        });

    } catch (err) {
        res.status(500).json({ error: "Something went wrong" });
    }
});

export default router;