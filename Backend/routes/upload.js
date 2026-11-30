import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import authMiddleware from "../middleware/authMiddleware.js";
import OpenAI from "openai";
import mammoth from "mammoth";
import { createRequire } from "module";

const require = createRequire(
    import.meta.url);
const pdf = require("pdf-parse");

const router = express.Router();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const uploadPath = "./uploads";

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadPath),
    filename: (req, file, cb) =>
        cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});


// 🚀 FINAL UPGRADED ROUTE
router.post("/", authMiddleware, upload.single("file"), async(req, res) => {
    try {
        const filePath = req.file.path;
        let fileText = "";

        // 📄 PDF
        if (req.file.mimetype === "application/pdf") {
            const dataBuffer = fs.readFileSync(filePath);
            const data = await pdf(dataBuffer);
            fileText = data.text.slice(0, 10000);
        }

        // 📄 DOCX
        else if (
            req.file.mimetype ===
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
            const result = await mammoth.extractRawText({ path: filePath });
            fileText = result.value.slice(0, 10000);
        }

        // 📄 TXT / OTHER
        else {
            fileText = fs.readFileSync(filePath, "utf-8");
        }

        // 🤖 AI ANALYSIS
        const prompt = `
Analyze this file and explain clearly:

1. Summary
2. Key points
3. Important insights

Content:
${fileText}
`;

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: fileText.substring(0, 8000) }]
        });

        // 🧹 delete file
        //  fs.unlinkSync(filePath);

        res.json({
            fileUrl: `http://localhost:8080/uploads/${req.file.filename}`,
            aiResponse: response.choices[0].message.content
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Upload + AI failed" });
    }
});

export default router;




// import express from "express";
// import multer from "multer";
// import path from "path";
// import fs from "fs";
// import authMiddleware from "../middleware/authMiddleware.js";

// const router = express.Router();
// const uploadPath = "./uploads";
// // const upload = multer({
// //   storage,
// //   limits:{ fileSize: 5 * 1024 * 1024 }
// // });



// if (!fs.existsSync(uploadPath)) {
//     fs.mkdirSync(uploadPath);
// }
// // Storage config
// const storage = multer.diskStorage({
//     destination: function(req, file, cb) {
//         cb(null, uploadPath);
//     },
//     filename: function(req, file, cb) {
//         cb(null, Date.now() + path.extname(file.originalname));
//     }
// });

// const upload = multer({
//     storage,
//     limits: { fileSize: 5 * 1024 * 1024 }
// });

// // Upload endpoint
// router.post("/", authMiddleware, upload.single("file"), (req, res) => {
//     try {
//         res.json({
//             message: "File uploaded successfully",
//             fileUrl: `http://localhost:8080/uploads/${req.file.filename}`
//         });
//     } catch (err) {
//         res.status(500).json({ error: "Upload failed" });
//     }
// });

// export default router;