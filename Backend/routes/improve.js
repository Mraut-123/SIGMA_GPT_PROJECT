import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, async(req, res) => {

    // 🔥 Dummy logic (later AI करू शकतो)
    const data = [
        { skill: "DSA", level: "Weak" },
        { skill: "Communication", level: "Average" },
        { skill: "Projects", level: "Strong" }
    ];

    res.json(data);
});

export default router;