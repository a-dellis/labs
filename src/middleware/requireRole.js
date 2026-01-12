const { User } = require("../models");

function requireRole(...roles) {
  const allowed = roles.map((r) => String(r).toUpperCase());

  return async (req, res, next) => {
    try {
      if (!req.user?.id) {
        return res.status(401).json({ error: "Требуется авторизация" });
      }

      const user = await User.findByPk(req.user.id);
      if (!user) {
        return res.status(401).json({ error: "Пользователь не найден" });
      }

      const role = String(user.role || "USER").toUpperCase();

      if (!allowed.includes(role)) {
        return res.status(403).json({ error: "Недостаточно прав" });
      }

      req.currentUser = user;

      next();
    } catch (e) {
      next(e);
    }
  };
}

module.exports = requireRole;
