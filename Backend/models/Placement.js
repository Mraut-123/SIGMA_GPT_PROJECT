import mongoose from "mongoose";

const placementSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    company: String,
    status: {
        type: String,
        enum: ["Applied", "Interview", "Offer", "Rejected"],
        default: "Applied"
    },
    date: {
        type: String
    }
}, { timestamps: true });

export default mongoose.model("Placement", placementSchema);