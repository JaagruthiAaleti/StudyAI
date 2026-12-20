const express = require("express");
const subjectController = require("../controllers/subjectController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.route("/").get(subjectController.listSubjects).post(subjectController.createSubject);
router
  .route("/:id")
  .get(subjectController.getSubject)
  .put(subjectController.updateSubject)
  .patch(subjectController.updateSubject)
  .delete(subjectController.deleteSubject);

module.exports = router;
