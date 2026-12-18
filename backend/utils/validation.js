// Shared, strict validation. Never spread arbitrary client fields into MongoDB.
const has = (obj, key) => Object.hasOwn(obj, key);
const validId = value => typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value);
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const bad = error => ({ error });

function validateBody(body, rules, isUpdate = false) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return bad("Request body must be a JSON object");
    }
    if (Object.keys(body).some(key => !has(rules, key))) {
        return bad("Request contains unsupported fields");
    }
    const data = {};
    for (const [key, rule] of Object.entries(rules)) {
        if (!has(body, key)) {
            if (!isUpdate && rule.required) return bad(`${key} is required`);
            continue;
        }
        if (isUpdate && rule.createOnly) return bad(`${key} cannot be changed`);
        const value = body[key];
        if (rule.kind === "text") {
            if (typeof value !== "string") return bad(`${key} must be a string`);
            const text = value.trim();
            if (text.length < (rule.min || 0) || text.length > rule.max) {
                return bad(`${key} must contain ${rule.min || 0} to ${rule.max} characters`);
            }
            data[key] = text;
        } else if (rule.kind === "enum") {
            if (!rule.values.includes(value)) return bad(`Invalid ${key}`);
            data[key] = value;
        } else if (rule.kind === "id") {
            if (!validId(value)) return bad(`Invalid ${key}`);
            data[key] = value;
        } else if (rule.kind === "date") {
            if (value === null) { data[key] = null; continue; }
            if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                return bad(`${key} must use YYYY-MM-DD or null`);
            }
            const date = new Date(`${value}T00:00:00.000Z`);
            if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
                return bad(`Invalid ${key}`);
            }
            data[key] = date;
        }
    }
    if (isUpdate && Object.keys(data).length === 0) return bad("Provide at least one field to update");
    return { data };
}

function positiveInteger(value, fallback, max) {
    if (value === undefined) return fallback;
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
    const number = Number(value);
    return Number.isSafeInteger(number) && number <= max ? number : null;
}

function listFilter(query, owner, enumFilters, searchFields, allowProject = false) {
    const page = positiveInteger(query.page, 1, 1000);
    const limit = positiveInteger(query.limit, 10, 100);
    if (page === null || limit === null) return bad("Invalid pagination parameters");
    const allowed = ["page", "limit", "search", ...Object.keys(enumFilters), ...(allowProject ? ["projectId"] : [])];
    if (Object.keys(query).some(key => !allowed.includes(key))) return bad("Unsupported query parameter");
    const filter = { owner };
    for (const [key, values] of Object.entries(enumFilters)) {
        if (query[key] === undefined) continue;
        if (!values.includes(query[key])) return bad(`Invalid ${key} filter`);
        filter[key] = query[key];
    }
    if (allowProject && query.projectId !== undefined) {
        if (!validId(query.projectId)) return bad("Invalid projectId");
        filter.project = query.projectId;
    }
    if (query.search !== undefined) {
        if (typeof query.search !== "string" || query.search.length > 100) return bad("Invalid search value");
        const text = query.search.trim();
        if (text) filter.$or = searchFields.map(field => ({ [field]: { $regex: escapeRegex(text), $options: "i" } }));
    }
    return { filter, page, limit, skip: (page - 1) * limit };
}

const projectStatuses = ["planning", "in-progress", "completed", "on-hold"];
const priorities = ["low", "medium", "high"];
const taskStatuses = ["todo", "in-progress", "completed"];
const bugStatuses = ["open", "in-progress", "resolved", "closed"];
const severities = ["low", "medium", "high", "critical"];
const projectRules = {
    name: { kind: "text", min: 3, max: 100, required: true },
    description: { kind: "text", max: 2000 },
    status: { kind: "enum", values: projectStatuses },
    priority: { kind: "enum", values: priorities },
    deadline: { kind: "date" }
};
const commonItemRules = {
    title: { kind: "text", min: 3, max: 120, required: true },
    description: { kind: "text", max: 2000 },
    deadline: { kind: "date" },
    project: { kind: "id", required: true, createOnly: true }
};
const taskRules = { ...commonItemRules, status: { kind: "enum", values: taskStatuses }, priority: { kind: "enum", values: priorities } };
const bugRules = { ...commonItemRules, status: { kind: "enum", values: bugStatuses }, severity: { kind: "enum", values: severities }, stepsToReproduce: { kind: "text", max: 3000 } };
module.exports = { validId, escapeRegex, validateBody, listFilter, projectRules, taskRules, bugRules, projectStatuses, priorities, taskStatuses, bugStatuses, severities };
