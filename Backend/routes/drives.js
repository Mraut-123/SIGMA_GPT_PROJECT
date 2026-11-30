// import express from "express";
// const router = express.Router();

// router.get("/", async(req, res) => {
//     const drives = [
//         { _id: "1", company: "TCS", date: "20 Aug", package: "7 LPA" },
//         { _id: "2", company: "Infosys", date: "25 Aug", package: "6 LPA" },
//         { _id: "3", company: "Accenture", date: "5 Sept", package: "8 LPA" }
//     ];

//     res.json(drives);
// });

// export default router;

import express from "express";
import Drive from "../models/Drive.js";
import Application from "../models/Application.js";

const router = express.Router();


// ✅ 1. Get all drives
router.get("/", async(req, res) => {
    const drives = await Drive.find();
    res.json(drives);
});


// ✅ 2. Add new drive (for admin)
router.post("/", async(req, res) => {
    //const newDrive=new Drive({ company, date, package: pkg });

    const newDrive = new Drive({ company, date, package: pkg });
    await newDrive.save();

    res.json(newDrive);
});
router.get("/applied", async(req, res) => {
    try {
        const userId = req.user.userId;

        const apps = await Application.find({ userId });

        const driveIds = apps.map(a => a.driveId);

        res.json(driveIds);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ✅ 3. Apply to drive
router.post("/apply/:id", async(req, res) => {
    try {
        const userId = req.user.userId; // ✅ FIXED
        const driveId = req.params.id;

        const exists = await Application.findOne({ userId, driveId });

        if (exists) {
            return res.json({ message: "Already applied" });
        }

        const app = new Application({ userId, driveId });
        await app.save();

        res.json({ message: "Applied successfully" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ✅ 4. Get applied drives of user
// router.get("/applied", async(req, res) => {
//     const userId = req.user.id;

//     const apps = await Application.find({ userId });

//     const driveIds = apps.map(a => a.driveId);

//     res.json(driveIds);
// });

export default router;