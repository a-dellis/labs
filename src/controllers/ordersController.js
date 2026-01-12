const { Order, OrderItem, Product } = require("../models");

exports.getAll = async (req, res, next) => {
  try {
    const orders = await Order.findAll({ order: [["id", "ASC"]] });
    res.json(orders);
  } catch (e) { next(e); }
};

exports.getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const order = await Order.findByPk(id);
    if (!order) return res.status(404).json({ error: "Заказ не найден" });
    res.json(order);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { user_id, date, amount, status } = req.body;
    const uid = Number(user_id);
    if (!Number.isFinite(uid)) return res.status(400).json({ error: "user_id обязателен" });

    const order = await Order.create({
      user_id: uid,
      date: date ? new Date(date) : new Date(),
      amount: amount ? Number(amount) : 0,
      status: typeof status === "string" ? status : "created",
    });

    res.status(201).json(order);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const order = await Order.findByPk(id);
    if (!order) return res.status(404).json({ error: "Заказ не найден" });

    const { date, amount, status } = req.body;
    if (date !== undefined) order.date = new Date(date);
    if (amount !== undefined) order.amount = Number(amount);
    if (status !== undefined) order.status = String(status);

    await order.save();
    res.json(order);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const order = await Order.findByPk(id);
    if (!order) return res.status(404).json({ error: "Заказ не найден" });

    await order.destroy();
    res.status(204).send();
  } catch (e) { next(e); }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const orders = await Order.findAll({
      where: { user_id: userId },
      include: [{
        model: OrderItem,
        include: [{ model: Product }],
      }],
      order: [["id", "ASC"]],
    });

    res.json(orders);
  } catch (e) { next(e); }
};

exports.getOrderItems = async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    const userId = req.user.id;

    const order = await Order.findByPk(orderId);
    if (!order) return res.status(404).json({ error: "Заказ не найден" });
    if (order.user_id !== userId) return res.status(403).json({ error: "Нет доступа к этому заказу" });

    const items = await OrderItem.findAll({
      where: { order_id: orderId },
      include: [{ model: Product }],
      order: [["id", "ASC"]],
    });

    res.json(items);
  } catch (e) { next(e); }
};
