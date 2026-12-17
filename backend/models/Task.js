const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 120
    },

    description: {
        type: String,
        trim: true,
        maxlength: 2000,
        default: ""
    },

    status: {
        type: String,
        enum: ["todo", "in-progress", "completed"],
        default: "todo",
        required: true
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium",
        required: true
    },

    deadline: {
        type: Date,
        default: null
    },

    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true,
        immutable: true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true
    }

}, {
    timestamps: true,
    versionKey: false
});

schema.index({
    owner: 1,
    createdAt: -1,
    _id: -1
});

schema.index({
    owner: 1,
    project: 1,
    status: 1
});

module.exports = mongoose.model("Task", schema);