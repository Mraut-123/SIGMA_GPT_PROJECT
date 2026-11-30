import mongoose from "mongoose";
//import Thread from "../models/Thread.js";

const MessageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ["user", "assistant"],
        required: true
    },
    content: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

const ThreadSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    threadId: {
        type: String,
        required: true,
        unique: true
    },
    title: {
        type: String,
        default: "New Chat"
    },
    shareId: {
        type: String,
        default: null
    },
    isPublic: {
        type: Boolean,
        default: false
    },

    messages: [MessageSchema],
}, { timestamps: true });


// const logSchema = new mongoose.Schema({
//     action: String,
//     user: String,
//     time: { type: Date, default: Date.now }
// });

// export default mongoose.model("Log", logSchema);

export default mongoose.model("Thread", ThreadSchema);