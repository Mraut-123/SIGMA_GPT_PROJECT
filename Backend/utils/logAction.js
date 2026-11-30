import Log from "../models/Log.js";

export const logAction = async(action, user) => {
    try {
        await Log.create({ action, user });
    } catch (err) {
        console.log("Log error:", err.message);
    }
};