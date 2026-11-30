import mongoose from "mongoose";

const driveSchema = new mongoose.Schema({
    company: String,
    date: String,
    salary: String
});

export default mongoose.model("Drive", driveSchema);