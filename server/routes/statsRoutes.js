const express = require("express");
const statsController = require("../controllers/statsController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/", statsController.getDashboardStats);
router.get("/dashboard", statsController.getDashboardStats);

module.exports = router;
