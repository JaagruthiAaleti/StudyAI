const express = require("express");
const taskController = require("../controllers/taskController");
const { protect } = require("../middleware/auth");
const {
  validateCreateTask,
  validateUpdateTask,
  validateTaskQuery,
} = require("../middleware/validateTask");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(validateTaskQuery, taskController.listTasks)
  .post(validateCreateTask, taskController.createTask);

router
  .route("/:id")
  .get(taskController.getTask)
  .put(validateUpdateTask, taskController.updateTask)
  .patch(validateUpdateTask, taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;
