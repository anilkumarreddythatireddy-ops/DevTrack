const express = require("express");

const {
    protect
} = require("../middleware/authMiddleware");

const {
    createBug,
    getBugs,
    getBugById,
    updateBug,
    deleteBug
} = require("../controllers/bugController");

const router = express.Router();

router.use(protect);

router.post("/", createBug);

router.get("/", getBugs);

router.get("/:id", getBugById);

router.patch("/:id", updateBug);

router.put("/:id", updateBug);

router.delete("/:id", deleteBug);

module.exports = router;