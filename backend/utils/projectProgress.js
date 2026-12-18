const Task = require("../models/Task");
function progressPercent(total, completed) {
    return total === 0 ? 0 : Math.round(completed * 100 / total);
}
// One aggregation for the projects on this page, rather than one query per project.
async function withProgress(projects, owner) {
    if (!projects.length) return [];
    const groups = await Task.aggregate([
        { $match: { owner, project: { $in: projects.map(p => p._id) } } },
        { $group: { _id: "$project", total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } } } }
    ]);
    const counts = new Map(groups.map(g => [String(g._id), g]));
    return projects.map(p => {
        const { total = 0, completed = 0 } = counts.get(String(p._id)) || {};
        return {
            id: String(p._id), name: p.name, description: p.description,
            status: p.status, priority: p.priority, deadline: p.deadline,
            createdAt: p.createdAt, updatedAt: p.updatedAt,
            progress: progressPercent(total, completed),
            taskCounts: { total, completed }
        };
    });
}
module.exports = { progressPercent, withProgress };
