import express from "express";
import Placement from "../models/Placement.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();


// ➕ ADD PLACEMENT
router.post("/", authMiddleware, async(req, res) => {
    try {
        const { company } = req.body;

        const placement = await Placement.create({
            userId: req.user.userId,
            company,
            status: "Applied",
            date: new Date().toLocaleDateString()
        });

        // 🔥 REAL-TIME
        global.io.emit("newPlacement", placement);

        res.json(placement);

    } catch (err) {
        res.status(500).json({ message: "Error adding placement" });
    }
});


// 📥 GET ALL
router.get("/", authMiddleware, async(req, res) => {
    try {
        const data = await Placement.find({
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.json(data);

    } catch (err) {
        res.status(500).json({ message: "Error fetching" });
    }
});


// ✏ UPDATE STATUS
router.put("/:id", authMiddleware, async(req, res) => {
    try {
        const { status } = req.body;

        const updated = await Placement.findByIdAndUpdate(
            req.params.id, { status }, { new: true }
        );

        // 🔥 REAL-TIME UPDATE
        global.io.emit("updatePlacement", updated);

        res.json(updated);

    } catch (err) {
        res.status(500).json({ message: "Update failed" });
    }
});


// ❌ DELETE
router.delete("/:id", authMiddleware, async(req, res) => {
    try {
        await Placement.findByIdAndDelete(req.params.id);

        // 🔥 REAL-TIME DELETE
        global.io.emit("deletePlacement", req.params.id);

        res.json({ message: "Deleted" });

    } catch (err) {
        res.status(500).json({ message: "Delete failed" });
    }
});

export default router;



// import express from "express";
// import Placement from "../models/Placement.js";
// import authMiddleware from "../middleware/authMiddleware.js";

// const router = express.Router();



// const updated = await Placement.findByIdAndUpdate(
//     req.params.id, { status }, { new: true }
// );

// // // 🔥 REAL-TIME UPDATE
// // global.io.emit("updatePlacement", updated);

// // res.json(updated);

// // await Placement.findByIdAndDelete(req.params.id);

// // // 🔥 REAL-TIME DELETE
// // global.io.emit("deletePlacement", req.params.id);

// // res.json({ message: "Deleted" });

// // ➕ ADD PLACEMENT
// router.post("/", authMiddleware, async(req, res) => {
//     try {
//         const { company } = req.body;

//         const placement = await Placement.create({
//             userId: req.user.userId,
//             company,
//             status: "Applied",
//             date: new Date().toLocaleDateString()
//         });

//         global.io.emit("newPlacement", placement);


//         res.json(placement);
//     } catch (err) {
//         res.status(500).json({ message: "Error adding placement" });
//     }
// });


// // 📥 GET ALL
// router.get("/", authMiddleware, async(req, res) => {
//     try {
//         const data = await Placement.find({
//             userId: req.user.userId
//         }).sort({ createdAt: -1 });

//         res.json(data);
//     } catch (err) {
//         res.status(500).json({ message: "Error fetching" });
//     }
// });


// // ✏ UPDATE STATUS
// router.put("/:id", authMiddleware, async(req, res) => {
//     try {
//         const { status } = req.body;

//         const updated = await Placement.findByIdAndUpdate(
//             req.params.id, { status }, { new: true }
//         );

//         res.json(updated);
//     } catch (err) {
//         res.status(500).json({ message: "Update failed" });
//     }
// });


// // ❌ DELETE
// router.delete("/:id", authMiddleware, async(req, res) => {
//     try {
//         await Placement.findByIdAndDelete(req.params.id);
//         res.json({ message: "Deleted" });
//     } catch (err) {
//         res.status(500).json({ message: "Delete failed" });
//     }
// });

// export default router;