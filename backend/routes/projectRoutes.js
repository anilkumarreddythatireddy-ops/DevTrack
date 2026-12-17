
const express = require("express");

const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
} = require("../controllers/projectController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

// Protect every project route
router.use(protect);

// Create project
router.post("/", createProject);

// Get all projects
router.get("/", getProjects);

// Get single project
router.get("/:id", getProjectById);

// Update project
router.put("/:id", updateProject);

// Partial project update
router.patch("/:id", updateProject);

// Delete project
router.delete("/:id", deleteProject);

module.exports = router;
