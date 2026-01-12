const express = require("express");
const controller = require("../controllers/categoriesController");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

const router = express.Router();

router.get("/", controller.getAll);
router.get("/:id", controller.getById);

router.post("/", auth, requireRole("ADMIN"), controller.create);
router.put("/:id", auth, requireRole("ADMIN"), controller.update);
router.delete("/:id", auth, requireRole("ADMIN"), controller.remove);

module.exports = router;
