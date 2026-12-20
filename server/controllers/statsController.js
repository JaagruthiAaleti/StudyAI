const statsService = require("../services/statsService");

async function getDashboardStats(request, response) {
  const stats = await statsService.getDashboardStats(request.user.id);
  response.status(200).json(stats);
}

module.exports = { getDashboardStats };
