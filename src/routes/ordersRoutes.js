const express = require("express");
const controller = require("../controllers/ordersController");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/my", auth, controller.getMyOrders);

router.get("/:id/items", auth, controller.getOrderItems);

router.get("/", controller.getAll);
router.get("/:id", controller.getById);

router.post("/", auth, controller.create);
router.put("/:id", auth, controller.update);
router.delete("/:id", auth, controller.remove);

module.exports = router;
