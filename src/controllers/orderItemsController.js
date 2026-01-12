const { OrderItem } = require("../models");

exports.getAll = async (req, res, next) => {
  try { res.json(await OrderItem.findAll({ order: [["id", "ASC"]] })); }
  catch (e) { next(e); }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const it = await OrderItem.findByPk(id);
    if (!it) return res.status(404).json({ error: "Позиция заказа не найдена" });
    res.json(it);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { order_id, product_id, price_at_a_time, quantity } = req.body;
    if (!Number.isFinite(Number(order_id))) return res.status(400).json({ error: "order_id обязателен" });
    if (!Number.isFinite(Number(product_id))) return res.status(400).json({ error: "product_id обязателен" });
    const p = Number(price_at_a_time);
    const q = Number(quantity);
    if (!Number.isFinite(p) || p < 0) return res.status(400).json({ error: "price_at_a_time должен быть числом >=0" });
    if (!Number.isFinite(q) || q < 1) return res.status(400).json({ error: "quantity должен быть числом >=1" });

    const it = await OrderItem.create({
      order_id: Number(order_id),
      product_id: Number(product_id),
      price_at_a_time: p,
      quantity: q,
    });

    res.status(201).json(it);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const it = await OrderItem.findByPk(id);
    if (!it) return res.status(404).json({ error: "Позиция заказа не найдена" });

    if (req.body.price_at_a_time !== undefined) it.price_at_a_time = Number(req.body.price_at_a_time);
    if (req.body.quantity !== undefined) it.quantity = Number(req.body.quantity);

    await it.save();
    res.json(it);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const it = await OrderItem.findByPk(id);
    if (!it) return res.status(404).json({ error: "Позиция заказа не найдена" });
    await it.destroy();
    res.status(204).send();
  } catch (e) { next(e); }
};
