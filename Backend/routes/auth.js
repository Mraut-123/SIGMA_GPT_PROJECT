import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import crypto from "crypto";
import nodemailer from "nodemailer";
import authMiddleware from "../middleware/authMiddleware.js";
import Thread from "../models/Thread.js";

const router = express.Router();
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


// REGISTER
router.post("/register", async(req, res) => {
    try {
        //const { name, email, password } = req.body;
        const { name, email, password, role, adminCode } = req.body;
        let userRole = "user";

        if (role === "admin" && adminCode === process.env.ADMIN_SECRET) {
            userRole = "admin";
        }
        const existingUser = await User.findOne({ email });
        if (existingUser)
            return res.status(400).json({ error: "User already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: userRole
        });

        await newUser.save();

        // const token = jwt.sign({ userId: newUser._id },
        //     process.env.JWT_SECRET, { expiresIn: "7d" }
        // );
        const token = jwt.sign({
                userId: newUser._id,
                role: newUser.role
            },
            process.env.JWT_SECRET, { expiresIn: "7d" }
        );

        //res.json({ token });
        res.json({
            token,
            user: {
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});


// LOGIN
router.post("/login", async(req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.status(400).json({ error: "User not found" });

        if (user.isBlocked) {
            return res.status(403).json({ error: "You are blocked by admin" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch)
            return res.status(400).json({ error: "Invalid password" });

        // const token = jwt.sign({ userId: user._id },
        //     process.env.JWT_SECRET, { expiresIn: "7d" }
        // );
        const token = jwt.sign({
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET, { expiresIn: "7d" }
        );
        //  res.json({ token });

        res.json({
            token,
            user: {
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

router.post("/forgot-password", async(req, res) => {

    const { email } = req.body;

    try {

        console.log("🔥 FORGOT PASSWORD API HIT");
        console.log("EMAIL:", email);

        const user = await User.findOne({ email });

        if (!user) {
            console.log("❌ USER NOT FOUND");
            return res.status(404).json({ message: "User not found" });
        }

        console.log("✅ USER FOUND");

        // Token generate
        const resetToken = crypto.randomBytes(32).toString("hex");

        user.resetPasswordToken = resetToken;
        user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

        await user.save();

        console.log("✅ TOKEN SAVED");

        const resetLink = `http://localhost:5173/reset-password/${resetToken}`;

        console.log("📧 SENDING EMAIL...");

        await transporter.sendMail({
            from: `"SigmaGPT Support" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Reset your password",
            html: `
                <h2>Password Reset</h2>
                <p>Click below link to reset password:</p>
                <a href="${resetLink}">${resetLink}</a>
                <p>Valid for 15 minutes</p>
            `
        });

        console.log("✅ EMAIL SENT");

        res.json({ message: "Reset email sent successfully" });

    } catch (err) {
        console.log("❌ ERROR:", err);
        res.status(500).json({ message: "Email failed" });
    }
});
router.post("/reset-password/:token", async(req, res) => {

    try {

        const { token } = req.params;
        const { password } = req.body;

        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ error: "Token expired or invalid" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        res.json({ message: "Password reset successful" });

    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// UPDATE PROFILE
router.put("/update-profile", authMiddleware, async(req, res) => {
    try {
        const { name } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.userId, { name }, { new: true }
        );

        res.json({
            message: "Profile updated",
            user: {
                name: user.name,
                email: user.email
            }
        });

    } catch (err) {
        res.status(500).json({ error: "Update failed" });
    }
});
// DELETE ACCOUNT
router.delete("/delete-account", authMiddleware, async(req, res) => {
    try {
        const userId = req.user.userId;

        await Thread.deleteMany({ userId });
        await User.findByIdAndDelete(userId);

        res.json({ message: "Account deleted successfully" });

    } catch (err) {
        res.status(500).json({ error: "Delete failed" });
    }
});


export default router;