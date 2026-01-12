const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { Op } = require("sequelize");

const { User } = require("../models");
const { sendVerifyEmail, sendResetPasswordEmail } = require("../services/mailService");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const JWT_EXPIRES_IN = "7d";

const APP_URL = process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`;

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? null,
    emailVerified: !!user.emailVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    role: user.role ?? "USER",
  };
}

exports.register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    if (typeof email !== "string" || email.trim().length === 0) {
      return res.status(400).json({ error: "Поле 'email' обязательно и должно быть строкой" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ error: "Поле 'password' обязательно и должно быть не короче 6 символов" });
    }
    if (name !== undefined && typeof name !== "string") {
      return res.status(400).json({ error: "Поле 'name' должно быть строкой" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const exists = await User.findOne({ where: { email: normalizedEmail } });
    if (exists) {
      return res.status(400).json({ error: "Пользователь с таким email уже существует" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const verifyToken = crypto.randomBytes(32).toString("hex");
    const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 часа

    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      name: typeof name === "string" ? name.trim() : null,

      emailVerified: false,
      emailVerifyToken: verifyToken,
      emailVerifyExpires: verifyExpires,
    });

    const verifyUrl = `${APP_URL}/auth/verify-email?token=${verifyToken}`;

    await sendVerifyEmail(user.email, verifyUrl);

    return res.status(201).json({
      message: "Пользователь создан. На почту отправлено письмо для подтверждения email.",
      user: publicUser(user),
    });
  } catch (e) {
    next(e);
  }
};

exports.verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== "string") {
      return res.status(400).json({ error: "Не передан token" });
    }

    const user = await User.findOne({
      where: {
        emailVerifyToken: token,
        emailVerifyExpires: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({ error: "Токен недействителен или истёк" });
    }

    user.emailVerified = true;
    user.emailVerifyToken = null;
    user.emailVerifyExpires = null;
    await user.save();

    res.json({ message: "Email успешно подтвержден" });
  } catch (e) {
    next(e);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || email.trim().length === 0) {
      return res.status(400).json({ error: "Поле 'email' обязательно и должно быть строкой" });
    }
    if (typeof password !== "string" || password.length === 0) {
      return res.status(400).json({ error: "Поле 'password' обязательно" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(401).json({ error: "Неверный email или пароль" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "Неверный email или пароль" });
    }

    if (!user.emailVerified) {
      return res.status(403).json({ error: "Email не подтвержден. Проверьте почту." });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    res.json({
      message: "Успешный вход",
      token,
      user: publicUser(user),
    });
  } catch (e) {
    next(e);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(401).json({ error: "Пользователь не найден" });

    res.json(publicUser(user));
  } catch (e) {
    next(e);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || email.trim().length === 0) {
      return res.status(400).json({ error: "Поле 'email' обязательно и должно быть строкой" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalizedEmail } });

    const commonResponse = {
      message: "Если такой email зарегистрирован, мы отправили инструкцию для восстановления пароля.",
    };

    if (!user) return res.json(commonResponse);

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    user.passwordResetToken = token;
    user.passwordResetExpires = expires;
    await user.save();

    const resetUrl = `${APP_URL}/auth/reset-password?token=${token}`;
    await sendResetPasswordEmail(user.email, resetUrl);

    return res.json(commonResponse);
  } catch (e) {
    next(e);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (typeof token !== "string" || token.trim().length === 0) {
      return res.status(400).json({ error: "Поле 'token' обязательно" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ error: "Поле 'password' обязательно и должно быть не короче 6 символов" });
    }

    const user = await User.findOne({
      where: {
        passwordResetToken: token,
        passwordResetExpires: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({ error: "Токен недействителен или истёк" });
    }

    const newHash = await bcrypt.hash(password, 10);
    user.passwordHash = newHash;

    user.passwordResetToken = null;
    user.passwordResetExpires = null;

    await user.save();

    res.json({ message: "Пароль успешно обновлён. Теперь можно войти с новым паролем." });
  } catch (e) {
    next(e);
  }
};
