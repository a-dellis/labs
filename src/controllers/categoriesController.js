const { Category } = require("../models");

exports.getAll = async (req, res, next) => {
  try { res.json(await Category.findAll({ order: [["id", "ASC"]] })); }
  catch (e) { next(e); }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const c = await Category.findByPk(id);
    if (!c) return res.status(404).json({ error: "Категория не найдена" });
    res.json(c);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (typeof name !== "string" || !name.trim()) return res.status(400).json({ error: "name обязателен" });
    const c = await Category.create({ name: name.trim(), description: typeof description === "string" ? description.trim() : null });
    res.status(201).json(c);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const c = await Category.findByPk(id);
    if (!c) return res.status(404).json({ error: "Категория не найдена" });

    const { name, description } = req.body;
    if (name !== undefined) c.name = String(name).trim();
    if (description !== undefined) c.description = String(description).trim();
    await c.save();

    res.json(c);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const c = await Category.findByPk(id);
    if (!c) return res.status(404).json({ error: "Категория не найдена" });
    await c.destroy();
    res.status(204).send();
  } catch (e) { next(e); }
};
