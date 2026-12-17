const Bug = require("../models/Bug");

const makeItemController = require(
    "../utils/itemController"
);

const {
    bugRules,
    bugStatuses,
    severities
} = require("../utils/validation");

const controller = makeItemController({
    Model: Bug,
    label: "Bug",
    singular: "bug",
    plural: "bugs",

    rules: bugRules,

    enumFilters: {
        status: bugStatuses,
        severity: severities
    },

    extraFields: [
        "severity",
        "stepsToReproduce"
    ]
});

module.exports = {
    createBug: controller.create,
    getBugs: controller.list,
    getBugById: controller.getById,
    updateBug: controller.update,
    deleteBug: controller.remove
};