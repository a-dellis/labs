const { User } = require("../models");

module.exports = async function verifiedEmail(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(401).json({ error: "Пользователь не найден" });

    if (!user.emailVerified) {
      return res.status(403).json({ error: "Email не подтвержден. Проверьте почту." });
    }

    next();
  } catch (e) {
    next(e);
  }
};
