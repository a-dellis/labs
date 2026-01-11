const { Product, Category } = require("../models");

exports.getAll = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      include: [{ model: Category }],
      order: [["id", "ASC"]],
    });
    res.json(products);
  } catch (e) {
    next(e);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "id должен быть числом" });

    const product = await Product.findByPk(id, {
      include: [{ model: Category }],
    });

    if (!product) return res.status(404).json({ error: "Товар не найден" });
    res.json(product);
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, price, description, categoryId } = req.body;

    if (typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({ error: "Поле 'name' обязательно и должно быть строкой" });
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: "Поле 'price' обязательно и должно быть неотрицательным числом" });
    }
    const catId = Number(categoryId);
    if (!Number.isFinite(catId)) {
      return res.status(400).json({ error: "Поле 'categoryId' обязательно и должно быть числом" });
    }

    const category = await Category.findByPk(catId);
    if (!category) return res.status(400).json({ error: "Указанная категория не существует" });

    const product = await Product.create({
      name: name.trim(),
      price,
      description: typeof description === "string" ? description.trim() : "",
      categoryId: catId,
    });

    const created = await Product.findByPk(product.id, { include: [{ model: Category }] });
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "id должен быть числом" });

    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: "Товар не найден" });

    const { name, price, description, categoryId } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        return res.status(400).json({ error: "Поле 'name' должно быть непустой строкой" });
      }
      product.name = name.trim();
    }

    if (price !== undefined) {
      if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
        return res.status(400).json({ error: "Поле 'price' должно быть неотрицательным числом" });
      }
      product.price = price;
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({ error: "Поле 'description' должно быть строкой" });
      }
      product.description = description.trim();
    }

    if (categoryId !== undefined) {
      const catId = Number(categoryId);
      if (!Number.isFinite(catId)) {
        return res.status(400).json({ error: "Поле 'categoryId' должно быть числом" });
      }
      const category = await Category.findByPk(catId);
      if (!category) return res.status(400).json({ error: "Указанная категория не существует" });

      product.categoryId = catId;
    }

    await product.save();

    const updated = await Product.findByPk(id, { include: [{ model: Category }] });
    res.json(updated);
  } catch (e) {
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "id должен быть числом" });

    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: "Товар не найден" });

    await product.destroy();
    res.status(204).send();
  } catch (e) {
    next(e);
  }
};
