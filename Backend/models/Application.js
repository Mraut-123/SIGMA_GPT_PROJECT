import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
    userId: String,
    driveId: String
});

export default mongoose.model("Application", applicationSchema);