import express from "express";
import OpenAI from "openai";
import Image from "../models/Image.js";
import Thread from "../models/Thread.js";

const router = express.Router();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

router.post("/generate", async(req, res) => {
    try {
        const { prompt, threadId } = req.body;

        if (!threadId) {
            return res.status(400).json({ error: "ThreadId required" });
        }
        console.log("REQ BODY:", req.body);

        const response = await openai.images.generate({
            model: "gpt-image-1",
            prompt,
            size: "1024x1024"
        });

        const imageBase64 = response.data[0].b64_json;
        const imageUrl = `data:image/png;base64,${imageBase64}`;

        // ✅ Save image collection
        const newImage = await Image.create({
            userId: req.user.userId,
            prompt,
            imageUrl
        });

        // ✅ SAVE INTO THREAD (FIXED 🔥)
        await Thread.findOneAndUpdate({ _id: threadId, userId: req.user.userId }, {
            $push: {
                messages: [
                    { role: "user", content: prompt },
                    { role: "assistant", content: imageUrl }
                ]
            }
        });

        res.json({
            imageUrl,
            imageId: newImage._id
        });



    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Image generation failed" });
    }
});

export default router;



// import express from "express";
// import OpenAI from "openai";
// import Image from "../models/Image.js";
// //import Message from "../models/Message.js";

// const router = express.Router();

// const openai = new OpenAI({
//     apiKey: process.env.OPENAI_API_KEY
// });

// router.post("/generate", async(req, res) => {
//     try {
//         const { prompt, threadId } = req.body;

//         const response = await openai.images.generate({
//             model: "gpt-image-1",
//             prompt: prompt,
//             size: "1024x1024"
//         });

//         const imageBase64 = response.data[0].b64_json;
//         const imageUrl = `data:image/png;base64,${imageBase64}`;

//         // ✅ SAVE TO DB
//         const newImage = await Image.create({
//             userId: req.user._id, // works if authMiddleware used
//             prompt,
//             imageUrl
//         });


//         res.json({
//             imageUrl,
//             imageId: newImage._id
//         });

//     } catch (err) {
//         console.log(err);
//         res.status(500).json({ error: "Image generation failed" });
//     }
// });

// export default router;