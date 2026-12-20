const taskService = require("../services/taskService");
const { transformTask } = require("../utils/transforms");

async function listTasks(request, response) {
  const {
    status,
    priority,
    subject,
    search,
    startDate,
    endDate,
    sortBy,
    sortOrder,
    page,
    limit,
  } = request.taskQuery;
  const result = await taskService.getAllTasks({
    userId: request.user.id,
    status,
    priority,
    subject,
    search,
    startDate,
    endDate,
    sortBy: sortBy === "date" ? "dueDate" : sortBy,
    sortOrder,
    page,
    limit,
  });
  response.status(200).json({
    ...result,
    tasks: result.tasks.map(transformTask),
  });
}

async function getTask(request, response) {
  const task = await taskService.getTaskById(
    request.params.id,
    request.user.id,
  );
  response.status(200).json(transformTask(task));
}

async function createTask(request, response) {
  const task = await taskService.createTask({
    ...request.body,
    status: request.body.status || "pending",
    userId: request.user.id,
  });
  response.status(201).json(transformTask(task));
}

async function updateTask(request, response) {
  const task = await taskService.updateTask(
    request.params.id,
    request.body,
    request.user.id,
  );
  response.status(200).json(transformTask(task));
}

async function deleteTask(request, response) {
  await taskService.deleteTask(request.params.id, request.user.id);
  response.status(204).end();
}

module.exports = {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};
