const express = require("express");
const c = require("../controllers/productsController");
const router = express.Router();
const requireRole = require("../middleware/requireRole");

router.get("/", controller.getAll);
router.get("/:id", controller.getById);

router.post("/", auth, requireRole("ADMIN"), controller.create);
router.put("/:id", auth, requireRole("ADMIN"), controller.update);
router.delete("/:id", auth, requireRole("ADMIN"), controller.remove);

module.exports = router;
