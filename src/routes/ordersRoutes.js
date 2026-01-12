const express = require("express");
const controller = require("../controllers/ordersController");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

const router = express.Router();

router.get("/my", auth, controller.getMyOrders);
router.get("/:id/items", auth, controller.getOrderItems);

router.get("/", auth, requireRole("ADMIN"), controller.getAll);
router.get("/:id", auth, requireRole("ADMIN"), controller.getById);
router.post("/", auth, controller.create);
router.put("/:id", auth, requireRole("ADMIN"), controller.update);
router.delete("/:id", auth, requireRole("ADMIN"), controller.remove);

module.exports = router;
