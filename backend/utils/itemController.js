const mongoose = require("mongoose");
const Project = require("../models/Project");
const { validId, validateBody, listFilter } = require("./validation");
const fail = (res, status, message) => res.status(status).json({ success: false, message });

// Factory: Task and Bug use the same secure CRUD implementation.
function makeItemController({ Model, label, singular, plural, rules, enumFilters, extraFields }) {
    function publicItem(item) {
        const result = {
            id: String(item._id), title: item.title, description: item.description,
            status: item.status, project: String(item.project), deadline: item.deadline,
            createdAt: item.createdAt, updatedAt: item.updatedAt
        };
        for (const field of extraFields) result[field] = item[field];
        return result;
    }

    async function create(req, res, next) {
        try {
            const { error, data } = validateBody(req.body, rules);
            if (error) return fail(res, 400, error);
            const owner = req.user._id;
            const item = await mongoose.connection.transaction(async session => {
                // Write the parent to serialize child creation with project deletion.
                const project = await Project.findOneAndUpdate(
                    { _id: data.project, owner },
                    { $inc: { childRevision: 1 } },
                    { session, new: true, timestamps: false }
                );
                if (!project) return null;
                const [created] = await Model.create([{ ...data, owner, project: project._id }], { session });
                return created;
            });
            if (!item) return fail(res, 404, "Project not found");
            return res.status(201).json({ success: true, message: `${label} created successfully`, [singular]: publicItem(item) });
        } catch (error) { next(error); }
    }

    async function list(req, res, next) {
        try {
            const owner = req.user._id;
            const { error, filter, page, limit, skip } = listFilter(req.query, owner, enumFilters, ["title", "description"], true);
            if (error) return fail(res, 400, error);
            if (filter.project && !await Project.exists({ _id: filter.project, owner })) return fail(res, 404, "Project not found");
            const [items, total] = await Promise.all([
                Model.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
                Model.countDocuments(filter)
            ]);
            return res.json({ success: true, count: items.length, total, page, limit, totalPages: Math.ceil(total / limit), [plural]: items.map(publicItem) });
        } catch (error) { next(error); }
    }

    async function getById(req, res, next) {
        try {
            if (!validId(req.params.id)) return fail(res, 400, `Invalid ${singular} ID`);
            const item = await Model.findOne({ _id: req.params.id, owner: req.user._id }).lean();
            if (!item) return fail(res, 404, `${label} not found`);
            return res.json({ success: true, [singular]: publicItem(item) });
        } catch (error) { next(error); }
    }

    async function update(req, res, next) {
        try {
            if (!validId(req.params.id)) return fail(res, 400, `Invalid ${singular} ID`);
            const { error, data } = validateBody(req.body, rules, true);
            if (error) return fail(res, 400, error);
            // Neither owner nor project can be reassigned by this endpoint.
            const item = await Model.findOneAndUpdate(
                { _id: req.params.id, owner: req.user._id },
                { $set: data }, { new: true, runValidators: true }
            ).lean();
            if (!item) return fail(res, 404, `${label} not found`);
            return res.json({ success: true, message: `${label} updated successfully`, [singular]: publicItem(item) });
        } catch (error) { next(error); }
    }

    async function remove(req, res, next) {
        try {
            if (!validId(req.params.id)) return fail(res, 400, `Invalid ${singular} ID`);
            const item = await Model.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
            if (!item) return fail(res, 404, `${label} not found`);
            return res.json({ success: true, message: `${label} deleted successfully` });
        } catch (error) { next(error); }
    }
    return { create, list, getById, update, remove };
}
module.exports = makeItemController;
