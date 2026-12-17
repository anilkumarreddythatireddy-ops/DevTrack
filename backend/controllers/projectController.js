
const Project = require("../models/Project");


// ==========================================
// CONFIGURATION
// ==========================================

const VALID_STATUSES = [
    "planning",
    "in-progress",
    "completed",
    "on-hold"
];

const VALID_PRIORITIES = [
    "low",
    "medium",
    "high"
];

const ALLOWED_FIELDS = [
    "name",
    "description",
    "status",
    "priority",
    "deadline"
];


// ==========================================
// VALIDATE MONGODB OBJECT ID
// ==========================================

const validId = (id) => {
    return (
        typeof id === "string" &&
        /^[a-fA-F0-9]{24}$/.test(id)
    );
};


// ==========================================
// SAFE PROJECT RESPONSE
// ==========================================

const publicProject = (project) => ({
    id: project._id.toString(),
    name: project.name,
    description: project.description,
    status: project.status,
    priority: project.priority,
    deadline: project.deadline,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt
});


// ==========================================
// VALIDATE PROJECT INPUT
// ==========================================

const validateProject = (
    body,
    isUpdate = false
) => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return {
            error: "Request body must be a JSON object"
        };
    }

    const fields = Object.keys(body);

    // Reject fields that users cannot modify
    const unknownFields = fields.filter(
        (field) => !ALLOWED_FIELDS.includes(field)
    );

    if (unknownFields.length > 0) {
        return {
            error: "Request contains unsupported fields"
        };
    }

    const data = {};

    // Name validation
    if (
        !isUpdate ||
        Object.hasOwn(body, "name")
    ) {
        if (typeof body.name !== "string") {
            return {
                error: "Project name is required"
            };
        }

        const name = body.name.trim();

        if (name.length < 3 || name.length > 100) {
            return {
                error:
                    "Project name must contain 3 to 100 characters"
            };
        }

        data.name = name;
    }

    // Description validation
    if (Object.hasOwn(body, "description")) {
        if (
            typeof body.description !== "string" ||
            body.description.trim().length > 2000
        ) {
            return {
                error:
                    "Description must be a string of at most 2000 characters"
            };
        }

        data.description = body.description.trim();
    }

    // Status validation
    if (Object.hasOwn(body, "status")) {
        if (!VALID_STATUSES.includes(body.status)) {
            return {
                error: "Invalid project status"
            };
        }

        data.status = body.status;
    }

    // Priority validation
    if (Object.hasOwn(body, "priority")) {
        if (!VALID_PRIORITIES.includes(body.priority)) {
            return {
                error: "Invalid project priority"
            };
        }

        data.priority = body.priority;
    }

    // Deadline validation
    if (Object.hasOwn(body, "deadline")) {
        if (body.deadline === null) {
            data.deadline = null;
        } else {
            if (
                typeof body.deadline !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(
                    body.deadline
                )
            ) {
                return {
                    error:
                        "Deadline must use YYYY-MM-DD format or null"
                };
            }

            const date = new Date(
                `${body.deadline}T00:00:00.000Z`
            );

            if (
                Number.isNaN(date.getTime()) ||
                date.toISOString().slice(0, 10) !==
                    body.deadline
            ) {
                return {
                    error: "Invalid project deadline"
                };
            }

            data.deadline = date;
        }
    }

    // Prevent empty update requests
    if (
        isUpdate &&
        Object.keys(data).length === 0
    ) {
        return {
            error: "Provide at least one field to update"
        };
    }

    return { data };
};


// ==========================================
// ESCAPE SEARCH TEXT
// ==========================================

const escapeRegex = (value) => {
    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );
};


// ==========================================
// PAGINATION VALIDATION
// ==========================================

const parsePositiveInteger = (
    value,
    defaultValue,
    maximum
) => {
    if (value === undefined) {
        return defaultValue;
    }

    if (
        typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value)
    ) {
        return null;
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number > maximum
    ) {
        return null;
    }

    return number;
};


// ==========================================
// CREATE PROJECT
// POST /api/projects
// ==========================================

const createProject = async (req, res, next) => {
    try {
        const { error, data } = validateProject(
            req.body
        );

        if (error) {
            return res.status(400).json({
                success: false,
                message: error
            });
        }

        // Owner is taken from authenticated user
        // Never trust an owner ID from request body
        const project = await Project.create({
            ...data,
            owner: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            project: publicProject(project)
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET ALL USER PROJECTS
// GET /api/projects
// ==========================================

const getProjects = async (req, res, next) => {
    try {
        const {
            status,
            priority,
            search
        } = req.query;

        // Validate pagination
        const page = parsePositiveInteger(
            req.query.page,
            1,
            1000
        );

        const limit = parsePositiveInteger(
            req.query.limit,
            10,
            100
        );

        if (page === null || limit === null) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        // Restrict results to authenticated user
        const filter = {
            owner: req.user._id
        };

        // Filter by status
        if (status !== undefined) {
            if (!VALID_STATUSES.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid status filter"
                });
            }

            filter.status = status;
        }

        // Filter by priority
        if (priority !== undefined) {
            if (!VALID_PRIORITIES.includes(priority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid priority filter"
                });
            }

            filter.priority = priority;
        }

        // Search by name or description
        if (search !== undefined) {
            if (
                typeof search !== "string" ||
                search.length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid search value"
                });
            }

            const searchText = search.trim();

            if (searchText) {
                const pattern = escapeRegex(
                    searchText
                );

                filter.$or = [
                    {
                        name: {
                            $regex: pattern,
                            $options: "i"
                        }
                    },
                    {
                        description: {
                            $regex: pattern,
                            $options: "i"
                        }
                    }
                ];
            }
        }

        const skip = (page - 1) * limit;

        // Retrieve project list and total count
        const [projects, total] = await Promise.all([
            Project.find(filter)
                .sort({
                    createdAt: -1,
                    _id: -1
                })
                .skip(skip)
                .limit(limit),

            Project.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: projects.length,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            projects: projects.map(publicProject)
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET SINGLE PROJECT
// GET /api/projects/:id
// ==========================================

const getProjectById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        // Match both project ID and owner
        const project = await Project.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            project: publicProject(project)
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// UPDATE PROJECT
// PUT or PATCH /api/projects/:id
// ==========================================

const updateProject = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const { error, data } = validateProject(
            req.body,
            true
        );

        if (error) {
            return res.status(400).json({
                success: false,
                message: error
            });
        }

        // Update only projects belonging to user
        const project = await Project.findOneAndUpdate(
            {
                _id: id,
                owner: req.user._id
            },
            {
                $set: data
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project: publicProject(project)
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// DELETE PROJECT
// DELETE /api/projects/:id
// ==========================================

const deleteProject = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        // Delete only if authenticated user is owner
        const project = await Project.findOneAndDelete({
            _id: id,
            owner: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};
