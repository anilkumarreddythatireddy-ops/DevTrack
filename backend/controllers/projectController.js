const mongoose = require("mongoose");
const Project = require("../models/Project");
const Task = require("../models/Task");
const Bug = require("../models/Bug");
const { validId, validateBody, listFilter, projectRules, projectStatuses, priorities } = require("../utils/validation");
const { withProgress } = require("../utils/projectProgress");
const fail = (res, status, message) => res.status(status).json({ success: false, message });

async function createProject(req, res, next) {
    try {
        const { error, data } = validateBody(req.body, projectRules);
        if (error) return fail(res, 400, error);
        const project = await Project.create({ ...data, owner: req.user._id });
        const [result] = await withProgress([project], req.user._id);
        return res.status(201).json({ success: true, message: "Project created successfully", project: result });
    } catch (error) { next(error); }
}

async function getProjects(req, res, next) {
    try {
        const { error, filter, page, limit, skip } = listFilter(req.query, req.user._id, { status: projectStatuses, priority: priorities }, ["name", "description"]);
        if (error) return fail(res, 400, error);
        const [projects, total] = await Promise.all([
            Project.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
            Project.countDocuments(filter)
        ]);
        const results = await withProgress(projects, req.user._id);
        return res.json({ success: true, count: results.length, total, page, limit, totalPages: Math.ceil(total / limit), projects: results });
    } catch (error) { next(error); }
}

async function getProjectById(req, res, next) {
    try {
        if (!validId(req.params.id)) return fail(res, 400, "Invalid project ID");
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id }).lean();
        if (!project) return fail(res, 404, "Project not found");
        const [result] = await withProgress([project], req.user._id);
        return res.json({ success: true, project: result });
    } catch (error) { next(error); }
}

async function updateProject(req, res, next) {
    try {
        if (!validId(req.params.id)) return fail(res, 400, "Invalid project ID");
        const { error, data } = validateBody(req.body, projectRules, true);
        if (error) return fail(res, 400, error);
        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { $set: data }, { new: true, runValidators: true }
        ).lean();
        if (!project) return fail(res, 404, "Project not found");
        const [result] = await withProgress([project], req.user._id);
        return res.json({ success: true, message: "Project updated successfully", project: result });
    } catch (error) { next(error); }
}

async function deleteProject(req, res, next) {
    try {
        if (!validId(req.params.id)) return fail(res, 400, "Invalid project ID");
        const result = await mongoose.connection.transaction(async session => {
            // Delete the owned parent FIRST. Child creation writes the same parent,
            // so MongoDB detects conflicting concurrent transactions.
            const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user._id }, { session });
            if (!project) return null;
            const filter = { project: project._id, owner: req.user._id };
            // Do not use Promise.all inside a transaction.
            const tasks = await Task.deleteMany(filter, { session });
            const bugs = await Bug.deleteMany(filter, { session });
            return { tasks: tasks.deletedCount, bugs: bugs.deletedCount };
        });
        if (!result) return fail(res, 404, "Project not found");
        return res.json({ success: true, message: "Project deleted successfully", deleted: result });
    } catch (error) { next(error); }
}
module.exports = { createProject, getProjects, getProjectById, updateProject, deleteProject };
