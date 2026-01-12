const { Product, Category } = require("../models");

function parsePositiveInt(value, def) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : def;
}

exports.getAll = async (req, res, next) => {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 10);
    const offset = (page - 1) * limit;

    const categoryId = req.query.category_id ? Number(req.query.category_id) : null;

    const where = {};
    if (categoryId && Number.isFinite(categoryId)) {
      where.category_id = categoryId;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [{ model: Category }],
      limit,
      offset,
      order: [["id", "ASC"]],
    });

    res.json({
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
      items: rows,
    });
  } catch (e) {
    next(e);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const product = await Product.findByPk(id, { include: [{ model: Category }] });
    if (!product) return res.status(404).json({ error: "Товар не найден" });
    res.json(product);
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description, price, category_id, stock_quantity, image } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Поле 'name' обязательно" });
    }
    const p = Number(price);
    if (!Number.isFinite(p) || p < 0) return res.status(400).json({ error: "Поле 'price' должно быть числом >= 0" });

    const catId = Number(category_id);
    if (!Number.isFinite(catId)) return res.status(400).json({ error: "Поле 'category_id' обязательно и должно быть числом" });

    const sq = stock_quantity === undefined ? 0 : Number(stock_quantity);
    if (!Number.isFinite(sq) || sq < 0) return res.status(400).json({ error: "Поле 'stock_quantity' должно быть числом >= 0" });

    const product = await Product.create({
      name: name.trim(),
      description: typeof description === "string" ? description.trim() : null,
      price: p,
      category_id: catId,
      stock_quantity: sq,
      image: typeof image === "string" ? image.trim() : null,
    });

    res.status(201).json(product);
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: "Товар не найден" });

    const { name, description, price, category_id, stock_quantity, image } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) return res.status(400).json({ error: "Поле 'name' должно быть строкой" });
      product.name = name.trim();
    }
    
    if (description !== undefined) {
      if (typeof description !== "string") return res.status(400).json({ error: "Поле 'description' должно быть строкой" });
      product.description = description.trim();
    }
    if (price !== undefined) {
      const p = Number(price);
      if (!Number.isFinite(p) || p < 0) return res.status(400).json({ error: "Поле 'price' должно быть числом >= 0" });
      product.price = p;
    }
    if (category_id !== undefined) {
      const catId = Number(category_id);
      if (!Number.isFinite(catId)) return res.status(400).json({ error: "Поле 'category_id' должно быть числом" });
      product.category_id = catId;
    }
    if (stock_quantity !== undefined) {
      const sq = Number(stock_quantity);
      if (!Number.isFinite(sq) || sq < 0) return res.status(400).json({ error: "Поле 'stock_quantity' должно быть числом >= 0" });
      product.stock_quantity = sq;
    }
    if (image !== undefined) {
      if (typeof image !== "string") return res.status(400).json({ error: "Поле 'image' должно быть строкой" });
      product.image = image.trim();
    }

    await product.save();
    res.json(product);
  } catch (e) {
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: "Товар не найден" });

    await product.destroy();
    res.status(204).send();
  } catch (e) {
    next(e);
  }
};
