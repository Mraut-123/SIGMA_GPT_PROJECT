import express from "express";
import Thread from "../models/Thread.js";
import { v4 as uuidv4 } from "uuid";

//import getOpenAIAPIResponse from "../utils/openai.js";
import { streamOpenAIResponse } from "../utils/openai.js";
import authMiddleware from "../middleware/authMiddleware.js";
import crypto from "crypto";

const router = express.Router();


// =======================================
// GET ALL THREADS
// =======================================
router.get("/", authMiddleware, async(req, res) => {
    try {
        const threads = await Thread.find({ userId: req.user.userId })
            .sort({ updatedAt: -1 });

        res.json(threads);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch threads" });
    }
});


// =======================================
// GET SINGLE THREAD
// =======================================


router.get("/:threadId", authMiddleware, async(req, res) => {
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


// =======================================
// DELETE THREAD
// =======================================
router.delete("/:threadId", authMiddleware, async(req, res) => {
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


//import crypto from "crypto";

// Make thread public
router.put("/share/:threadId", authMiddleware, async(req, res) => {
    try {
        const shareId = crypto.randomBytes(8).toString("hex");

        const thread = await Thread.findOneAndUpdate({ threadId: req.params.threadId, userId: req.user.userId }, { shareId, isPublic: true }, { new: true });

        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }

        res.json({
            shareLink: `http://localhost:5173/share/${shareId}`
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Server error" });
    }
});


router.post("/chat", authMiddleware, async(req, res) => {
    let { threadId, message } = req.body;

    if (!message) {
        return res.status(400).json({ error: "Message required" });
    }

    try {
        let thread;

        // ✅ If no threadId, create new one
        if (!threadId) {
            threadId = uuidv4();
        }

        thread = await Thread.findOne({
            threadId,
            userId: req.user.userId
        });

        // ✅ If thread doesn't exist, create it
        if (!thread) {
            thread = new Thread({
                threadId,
                userId: req.user.userId,
                title: message.substring(0, 30),
                messages: []
            });
        }

        // Add user message
        // thread.messages.push({
        //     role: "user",
        //     content: message
        // });
        const userMessage = {
            role: "user",
            content: message
        };

        thread.messages.push(userMessage);

        // 🔥 EMIT USER MESSAGE
        global.io.emit("newMessage", {
            threadId,
            message: userMessage
        });
        // 🔥 EMIT typing event
        global.io.emit("typing", { threadId });

        const assistantReply = await streamOpenAIResponse({
            userMessage: message,
            onToken: (token) => {
                // streaming logic
            }
        });
        //await getOpenAIAPIResponse(message);

        // Create assistant message object
        const assistantMessage = {
            role: "assistant",
            content: assistantReply
        };

        // Save to DB
        thread.messages.push(assistantMessage);

        // 🔥 EMIT assistant message
        global.io.emit("newMessage", {
            threadId,
            message: assistantMessage
        });

        thread.updatedAt = new Date();
        await thread.save();

        res.json({
            reply: assistantReply,
            threadId
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Something went wrong" });
    }
});


router.get("/public/:shareId", async(req, res) => {
    try {
        const thread = await Thread.findOne({
            shareId: req.params.shareId,
            isPublic: true
        });

        if (!thread) {
            return res.status(404).json({ error: "Not found" });
        }

        res.json(thread.messages);

    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

export default router;