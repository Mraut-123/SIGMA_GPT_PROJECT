import express from "express";
import User from "../models/User.js";
import Thread from "../models/Thread.js";
import { adminOnly } from "../middleware/authAdmin.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { logAction } from "../utils/logAction.js"; // ✅ FIX PATH
import Notification from "../models/Notification.js";
//import User from "../models/User.js";

const router = express.Router();


// ✅ GET USERS
router.get("/users", authMiddleware, adminOnly, async(req, res) => {
    const users = await User.find();
    res.json(users);
});


// ✅ DELETE USER + LOG
router.delete("/user/:id", authMiddleware, adminOnly, async(req, res) => {
    const user = await User.findByIdAndDelete(req.params.id);

    await logAction("Deleted User", user && user.email); // ✅ LOG

    res.json({ message: "User deleted" });
});


// ✅ GET THREADS
router.get("/threads", authMiddleware, adminOnly, async(req, res) => {
    const threads = await Thread.find();
    res.json(threads);
});


// ✅ DELETE THREAD + LOG
router.delete("/thread/:id", authMiddleware, adminOnly, async(req, res) => {
    const thread = await Thread.findByIdAndDelete(req.params.id);

    await logAction("Deleted Thread", thread && thread._id); // ✅ LOG

    res.json({ message: "Thread deleted" });
});


// ✅ STATS
router.get("/stats", authMiddleware, adminOnly, async(req, res) => {

    const totalUsers = await User.countDocuments();
    const totalThreads = await Thread.countDocuments();

    res.json({
        totalUsers,
        totalThreads
    });

});


// ✅ BLOCK USER + LOG
router.put("/user/block/:id", authMiddleware, adminOnly, async(req, res) => {
    try {

        const user = await User.findByIdAndUpdate(
            req.params.id, { isBlocked: true }, { new: true }
        );

        await logAction("Blocked User", user && user.email); // ✅ LOG

        res.json({ message: "User blocked", user });

    } catch (err) {
        res.status(500).json({ error: "Block failed" });
    }
});


// ✅ UNBLOCK USER + LOG
router.put("/user/unblock/:id", authMiddleware, adminOnly, async(req, res) => {
    try {

        const user = await User.findByIdAndUpdate(
            req.params.id, { isBlocked: false }, { new: true }
        );

        await logAction("Unblocked User", user && user.email); // ✅ LOG

        res.json({ message: "User unblocked", user });

    } catch (err) {
        res.status(500).json({ error: "Unblock failed" });
    }
});


// ✅ ANALYTICS
router.get("/analytics", authMiddleware, adminOnly, async(req, res) => {
    try {

        const users = await User.find();
        const threads = await Thread.find();

        const userMap = {};
        users.forEach(u => {
            const date = new Date(u.createdAt).toLocaleDateString();
            userMap[date] = (userMap[date] || 0) + 1;
        });

        const threadMap = {};
        threads.forEach(t => {
            const date = new Date(t.createdAt).toLocaleDateString();
            threadMap[date] = (threadMap[date] || 0) + 1;
        });

        const data = Object.keys(userMap).map(date => ({
            date,
            users: userMap[date] || 0,
            threads: threadMap[date] || 0
        }));

        res.json(data);

    } catch (err) {
        res.status(500).json({ error: "Analytics failed" });
    }
});


// ✅ GET LOGS API (NEW)
router.get("/logs", authMiddleware, adminOnly, async(req, res) => {
    try {
        const logs = await (await
                import ("../models/Log.js")).default
            .find()
            .sort({ time: -1 });

        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: "Logs fetch failed" });
    }
});

router.post("/notify", authMiddleware, adminOnly, async(req, res) => {
    try {

        const { userId, message } = req.body;

        await Notification.create({
            userId,
            message
        });

        res.json({ message: "Notification sent" });

    } catch (err) {
        res.status(500).json({ error: "Failed to send notification" });
    }
});
router.post("/notify-all", async(req, res) => {
    try {
        const { message } = req.body;

        const users = await User.find();

        const notifications = users.map(user => ({
            userId: user._id,
            message
        }));

        await Notification.insertMany(notifications);

        res.json({ message: "Notification sent to all users" });

    } catch (err) {
        res.status(500).json({ message: "Error" });
    }
});

export default router;





// import express from "express";
// import User from "../models/User.js";
// import Thread from "../models/Thread.js";
// import { adminOnly } from "../middleware/authAdmin.js";
// import authMiddleware from "../middleware/authMiddleware.js";
// //import { logAction } from "./utils/logAction.js";

// const router = express.Router();

// router.get("/users", authMiddleware, adminOnly, async(req, res) => {
//     const users = await User.find();
//     res.json(users);
// });

// router.delete("/user/:id", authMiddleware, adminOnly, async(req, res) => {
//     await User.findByIdAndDelete(req.params.id);
//     res.json({ message: "User deleted" });
// });

// router.get("/threads", authMiddleware, adminOnly, async(req, res) => {
//     const threads = await Thread.find();
//     res.json(threads);
// });

// router.delete("/thread/:id", authMiddleware, adminOnly, async(req, res) => {
//     await Thread.findByIdAndDelete(req.params.id);
//     res.json({ message: "Thread deleted" });
// });
// router.get("/stats", authMiddleware, adminOnly, async(req, res) => {

//     const totalUsers = await User.countDocuments();
//     const totalThreads = await Thread.countDocuments();

//     res.json({
//         totalUsers,
//         totalThreads
//     });

// });

// // BLOCK USER
// router.put("/user/block/:id", authMiddleware, adminOnly, async(req, res) => {
//     try {

//         const user = await User.findByIdAndUpdate(
//             req.params.id, { isBlocked: true }, { new: true }
//         );

//         res.json({ message: "User blocked", user });

//     } catch (err) {
//         res.status(500).json({ error: "Block failed" });
//     }
// });

// // UNBLOCK USER
// router.put("/user/unblock/:id", authMiddleware, adminOnly, async(req, res) => {
//     try {

//         const user = await User.findByIdAndUpdate(
//             req.params.id, { isBlocked: false }, { new: true }
//         );

//         res.json({ message: "User unblocked", user });

//     } catch (err) {
//         res.status(500).json({ error: "Unblock failed" });
//     }
// });
// router.get("/analytics", authMiddleware, adminOnly, async(req, res) => {
//     try {

//         const users = await User.find();
//         const threads = await Thread.find();

//         // 👉 group by date
//         const userMap = {};
//         users.forEach(u => {
//             const date = new Date(u.createdAt).toLocaleDateString();
//             userMap[date] = (userMap[date] || 0) + 1;
//         });

//         const threadMap = {};
//         threads.forEach(t => {
//             const date = new Date(t.createdAt).toLocaleDateString();
//             threadMap[date] = (threadMap[date] || 0) + 1;
//         });

//         const data = Object.keys(userMap).map(date => ({
//             date,
//             users: userMap[date] || 0,
//             threads: threadMap[date] || 0
//         }));

//         res.json(data);

//     } catch (err) {
//         res.status(500).json({ error: "Analytics failed" });
//     }
// });
// export default router;