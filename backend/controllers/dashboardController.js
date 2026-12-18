const Project = require("../models/Project");
const Task = require("../models/Task");
const Bug = require("../models/Bug");
const { projectStatuses, taskStatuses, bugStatuses, severities } = require("../utils/validation");
const { withProgress, progressPercent } = require("../utils/projectProgress");

async function groupedCounts(Model, owner, field, values) {
    const groups = await Model.aggregate([
        { $match: { owner } },
        { $group: { _id: `$${field}`, count: { $sum: 1 } } }
    ]);
    const counts = Object.fromEntries(values.map(value => [value, 0]));
    for (const row of groups) if (Object.hasOwn(counts, row._id)) counts[row._id] = row.count;
    return counts;
}
const sum = counts => Object.values(counts).reduce((a, b) => a + b, 0);

async function getDashboard(req, res, next) {
    try {
        const owner = req.user._id;
        const [projectsByStatus, tasksByStatus, bugsByStatus, bugsBySeverity, recent, overdueTasks, overdueBugs] = await Promise.all([
            groupedCounts(Project, owner, "status", projectStatuses),
            groupedCounts(Task, owner, "status", taskStatuses),
            groupedCounts(Bug, owner, "status", bugStatuses),
            groupedCounts(Bug, owner, "severity", severities),
            Project.find({ owner }).sort({ createdAt: -1, _id: -1 }).limit(5).lean(),
            // Deadlines are UTC calendar dates. Due today is not overdue.
            Task.countDocuments({ owner, status: { $in: ["todo", "in-progress"] }, deadline: { $type: "date", $lt: utcToday() } }),
            Bug.countDocuments({ owner, status: { $in: ["open", "in-progress"] }, deadline: { $type: "date", $lt: utcToday() } })
        ]);
        const recentProjects = await withProgress(recent, owner);
        const totalTasks = sum(tasksByStatus);
        return res.json({ success: true, stats: {
            totalProjects: sum(projectsByStatus), completedProjects: projectsByStatus.completed,
            totalTasks, completedTasks: tasksByStatus.completed, pendingTasks: tasksByStatus.todo + tasksByStatus["in-progress"],
            totalBugs: sum(bugsByStatus), openBugs: bugsByStatus.open + bugsByStatus["in-progress"],
            resolvedBugs: bugsByStatus.resolved + bugsByStatus.closed,
            overdueTasks, overdueBugs, overallProgress: progressPercent(totalTasks, tasksByStatus.completed)
        }, projectsByStatus, tasksByStatus, bugsByStatus, bugsBySeverity, recentProjects });
    } catch (error) { next(error); }
}
function utcToday() {
    const now = new Date();
    now.setUTCHours(0, 0, 0, 0);
    return now;
}
module.exports = { getDashboard };
