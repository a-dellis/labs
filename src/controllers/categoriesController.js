const { Category, Product } = require("../models");

exports.uploadImage = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: "id должен быть числом" });
    }

    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ error: "Категория не найдена" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Файл не загружен" });
    }

    category.imageUrl = `/uploads/${req.file.filename}`;
    await category.save();

    res.json({
      message: "Изображение загружено",
      category,
      url: category.imageUrl,
    });
  } catch (e) {
    next(e);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      order: [["id", "ASC"]],
    });
    res.json(categories);
  } catch (e) {
    next(e);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "id должен быть числом" });

    const category = await Category.findByPk(id, {
      include: [{ model: Product }],
    });

    if (!category) return res.status(404).json({ error: "Категория не найдена" });
    res.json(category);
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({ error: "Поле 'name' обязательно и должно быть строкой" });
    }

    const category = await Category.create({ name: name.trim() });
    res.status(201).json(category);
  } catch (e) {
    if (e?.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ error: "Категория с таким названием уже существует" });
    }
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "id должен быть числом" });

    const { name } = req.body;
    if (name !== undefined && (typeof name !== "string" || name.trim().length === 0)) {
      return res.status(400).json({ error: "Поле 'name' должно быть непустой строкой" });
    }

    const category = await Category.findByPk(id);
    if (!category) return res.status(404).json({ error: "Категория не найдена" });

    if (name !== undefined) category.name = name.trim();
    await category.save();

    res.json(category);
  } catch (e) {
    if (e?.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ error: "Категория с таким названием уже существует" });
    }
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "id должен быть числом" });

    const category = await Category.findByPk(id);
    if (!category) return res.status(404).json({ error: "Категория не найдена" });

    const count = await Product.count({ where: { categoryId: id } });
    if (count > 0) {
      return res.status(400).json({ error: "Нельзя удалить категорию: в ней есть товары" });
    }

    await category.destroy();
    res.status(204).send();
  } catch (e) {
    next(e);
  }
};
