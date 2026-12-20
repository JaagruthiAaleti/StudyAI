const mongoose = require("mongoose");
const Subject = require("../models/Subject");
const Task = require("../models/Task");

function validateUserId(userId) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new TypeError("userId must be a valid user id");
  }
}

function normalizeStatus(status) {
  const normalized = status.trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (normalized === "todo" || normalized === "to-do") {
    return "pending";
  }
  if (normalized === "inprogress") {
    return "in-progress";
  }
  return normalized;
}

function countStatuses(groups) {
  const counts = { pending: 0, inProgress: 0, completed: 0 };
  for (const { _id, count } of groups) {
    const status = normalizeStatus(_id || "pending");
    if (status === "pending") {
      counts.pending += count;
    } else if (status === "in-progress") {
      counts.inProgress += count;
    } else if (status === "completed") {
      counts.completed += count;
    }
  }
  return counts;
}

function countPriorities(groups) {
  const counts = { low: 0, medium: 0, high: 0 };
  for (const { _id, count } of groups) {
    const priority = String(_id || "medium").toLowerCase();
    if (Object.hasOwn(counts, priority)) {
      counts[priority] += count;
    }
  }
  return counts;
}

function groupByDay(groups) {
  return new Map(groups.map(({ _id, count }) => [_id, count]));
}

async function getDashboardStats(userId, now = new Date()) {
  validateUserId(userId);
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const weekStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6),
  );
  const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
  const dateGroup = (field) => ({
    $group: {
      _id: {
        $dateToString: {
          format: "%Y-%m-%d",
          date: `$${field}`,
          timezone: "UTC",
        },
      },
      count: { $sum: 1 },
    },
  });

  const [result = {}] = await Task.aggregate([
    { $match: { userId: userObjectId } },
    {
      $facet: {
        totals: [{ $count: "count" }],
        statuses: [
          {
            $group: {
              _id: { $toLower: { $ifNull: ["$status", "pending"] } },
              count: { $sum: 1 },
            },
          },
        ],
        priorities: [
          {
            $group: {
              _id: { $toLower: { $ifNull: ["$priority", "medium"] } },
              count: { $sum: 1 },
            },
          },
        ],
        subjects: [
          { $match: { subject: { $type: "objectId" } } },
          {
            $group: {
              _id: "$subject",
              taskCount: { $sum: 1 },
              completedTasks: {
                $sum: {
                  $cond: [
                    {
                      $regexMatch: {
                        input: { $ifNull: ["$status", ""] },
                        regex: "^completed$",
                        options: "i",
                      },
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
        createdThisWeek: [
          { $match: { createdAt: { $gte: weekStart, $lt: weekEnd } } },
          dateGroup("createdAt"),
        ],
        completedThisWeek: [
          { $match: { completedAt: { $gte: weekStart, $lt: weekEnd } } },
          dateGroup("completedAt"),
        ],
      },
    },
  ]);

  const subjectIds = result.subjects.map(({ _id }) => _id);
  const subjects = await Subject.find({
    _id: { $in: subjectIds },
    userId: userObjectId,
  }).select("name description color");
  const subjectsById = new Map(
    subjects.map((subject) => [subject._id.toString(), subject]),
  );
  const subjectBreakdown = result.subjects
    .map(({ _id, taskCount, completedTasks }) => {
      const subject = subjectsById.get(_id.toString());
      if (!subject) {
        return null;
      }
      return {
        subject: {
          id: subject._id.toString(),
          name: subject.name,
          description: subject.description,
          color: subject.color,
        },
        taskCount,
        completedTasks,
      };
    })
    .filter(Boolean)
    .sort((left, right) => right.taskCount - left.taskCount);

  const createdByDay = groupByDay(result.createdThisWeek);
  const completedByDay = groupByDay(result.completedThisWeek);
  const weeklyProgress = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart.getTime() + index * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return {
      date,
      created: createdByDay.get(date) || 0,
      completed: completedByDay.get(date) || 0,
    };
  });
  const totalTasks = result.totals[0]?.count || 0;
  const countsByStatus = countStatuses(result.statuses);

  return {
    totalTasks,
    countsByStatus,
    countsByPriority: countPriorities(result.priorities),
    completionRate:
      totalTasks === 0
        ? 0
        : (countsByStatus.completed / totalTasks) * 100,
    subjectBreakdown,
    weeklyProgress,
  };
}

module.exports = { getDashboardStats };
