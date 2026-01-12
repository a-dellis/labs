const { Review } = require("../models");

exports.getAll = async (req, res, next) => {
  try { res.json(await Review.findAll({ order: [["id", "ASC"]] })); }
  catch (e) { next(e); }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const r = await Review.findByPk(id);
    if (!r) return res.status(404).json({ error: "Отзыв не найден" });
    res.json(r);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { product_id, user_id, text } = req.body;
    if (!Number.isFinite(Number(product_id))) return res.status(400).json({ error: "product_id обязателен" });
    if (!Number.isFinite(Number(user_id))) return res.status(400).json({ error: "user_id обязателен" });
    if (typeof text !== "string" || !text.trim()) return res.status(400).json({ error: "text обязателен" });

    const r = await Review.create({ product_id: Number(product_id), user_id: Number(user_id), text: text.trim() });
    res.status(201).json(r);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const r = await Review.findByPk(id);
    if (!r) return res.status(404).json({ error: "Отзыв не найден" });
    if (req.body.text !== undefined) r.text = String(req.body.text).trim();
    await r.save();
    res.json(r);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const r = await Review.findByPk(id);
    if (!r) return res.status(404).json({ error: "Отзыв не найден" });
    await r.destroy();
    res.status(204).send();
  } catch (e) { next(e); }
};
