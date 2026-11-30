import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";
import threadRoutes from "./routes/thread.js";
import uploadRoutes from "./routes/upload.js";
import multer from "multer";
import mammoth from "mammoth";
import fs from "fs";
import { createRequire } from "module";
import adminRoutes from "./routes/admin.js";
import OpenAI from "openai";
import userRoutes from "./routes/user.js";
import placementRoutes from "./routes/placement.js";
import { Server } from "socket.io";
import http from "http";
import improveRoutes from "./routes/improve.js";
import drivesRoutes from "./routes/drives.js";
import authMiddleware from "./middleware/authMiddleware.js";
import imageRoutes from "./routes/image.js";
import jwt from "jsonwebtoken";



process.env.PDFJS_DISABLE_WORKER = "true";
const require = createRequire(
    import.meta.url);
const pdf = require("pdf-parse");

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true
    },
    transports: ["websocket"]
});

// global access (important)
global.io = io;

io.on("connection", (socket) => {
    console.log("⚡ User Connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("❌ User Disconnected");
    });
});
//app.use(cors());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/thread", threadRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/placement", placementRoutes);
app.use("/api/improve", improveRoutes);
//app.use("/api/drives", drivesRoutes);
app.use("/api/drives", authMiddleware, drivesRoutes);
app.use("/api/image", authMiddleware, imageRoutes);
//mongodb://127.0.0.1:27017/chatDB

app.post("/analyze-resume", async(req, res) => {
    const { resume } = req.body;

    try {
        const prompt = `
Analyze this resume and give:

1. Strengths
2. Weaknesses
3. Suggestions to improve

Resume:
${resume}
`;

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
        });

        res.json({
            analysis: response.choices[0].message.content,
        });
    } catch (err) {
        res.json({
            analysis: "Error analyzing resume",
        });
    }
});
const upload = multer({ dest: "uploads/" });

app.post("/upload-resume", upload.single("resume"), async(req, res) => {

    try {

        let resumeText = "";

        const filePath = req.file.path;

        if (req.file.mimetype === "application/pdf") {

            const dataBuffer = fs.readFileSync(filePath);
            const data = await pdf(dataBuffer);

            resumeText = data.text.slice(0, 8000);

        } else if (
            req.file.mimetype ===
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {

            const result = await mammoth.extractRawText({
                path: filePath
            });

            resumeText = result.value.slice(0, 8000);

        }

        const prompt = `
Analyze this resume and provide:

1. Resume Score (0-100)
2. Strengths
3. Weaknesses
4. Missing Skills
5. Suggestions for improvement

Resume:
${resumeText.slice(0,6000)}
`;

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
        });

        fs.unlinkSync(filePath); // delete uploaded file

        res.json({
            analysis: response.choices[0].message.content
        });

    } catch (error) {

        res.status(500).json({
            analysis: "Error analyzing resume"
        });

    }

});
app.get("/api/auth/me", (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({ message: "No token provided" });
        }

        const token = authHeader.split(" ")[1];

        const user = jwt.verify(token, process.env.JWT_SECRET);

        res.json(user);

    } catch (err) {
        console.log("JWT ERROR:", err);
        res.status(401).json({ message: "Invalid token" });
    }
});


mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected");

        //createAdmin();

        // app.listen(process.env.PORT || 8080, () => {
        //     console.log("Server Running on port", process.env.PORT || 8080);
        // });


        server.listen(process.env.PORT || 8080, () => {
            console.log("Server Running on port", process.env.PORT || 8080);
        });

    })
    .catch(err => {
        console.log("MongoDB Error:", err);
    });