const Task = require("../models/Task");

const makeItemController = require(
    "../utils/itemController"
);

const {
    taskRules,
    taskStatuses,
    priorities
} = require("../utils/validation");

const controller = makeItemController({
    Model: Task,
    label: "Task",
    singular: "task",
    plural: "tasks",

    rules: taskRules,

    enumFilters: {
        status: taskStatuses,
        priority: priorities
    },

    extraFields: ["priority"]
});

module.exports = {
    createTask: controller.create,
    getTasks: controller.list,
    getTaskById: controller.getById,
    updateTask: controller.update,
    deleteTask: controller.remove
};