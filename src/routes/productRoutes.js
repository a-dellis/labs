const express = require("express");
const controller = require("../controllers/productsController");
const auth = require("../middleware/auth");
const verifiedEmail = require("../middleware/verifiedEmail");

const router = express.Router();

router.get("/", controller.getAll);
router.get("/:id", controller.getById);

router.post("/", auth, verifiedEmail, controller.create);
router.put("/:id", auth, verifiedEmail, controller.update);
router.delete("/:id", auth, verifiedEmail, controller.remove);

module.exports = router;
