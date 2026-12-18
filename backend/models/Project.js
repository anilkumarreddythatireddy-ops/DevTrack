const mongoose = require("mongoose");
const projectSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    status: { type: String, enum: ["planning", "in-progress", "completed", "on-hold"], default: "planning", required: true },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium", required: true },
    deadline: { type: Date, default: null },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
    // Internal counter: child creation writes the parent in a transaction.
    // Never accept this field from clients.
    childRevision: { type: Number, default: 0, select: false }
}, { timestamps: true, versionKey: false });
projectSchema.index({ owner: 1, createdAt: -1, _id: -1 });
projectSchema.index({ owner: 1, status: 1 });
module.exports = mongoose.model("Project", projectSchema);
