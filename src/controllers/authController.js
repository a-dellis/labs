const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const JWT_EXPIRES_IN = "7d";

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

exports.register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    if (typeof email !== "string" || email.trim().length === 0) {
      return res.status(400).json({ error: "Поле 'email' обязательно и должно быть строкой" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "Поле 'password' обязательно и должно быть не короче 6 символов" });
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

    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      name: typeof name === "string" ? name.trim() : null,
    });

    res.status(201).json(publicUser(user));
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

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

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
