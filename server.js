require("dotenv").config();

const express = require("express");
const path = require("path");

const { sequelize } = require("./src/models");

const authRoutes = require("./src/routes/authRoutes");
const productRoutes = require("./src/routes/productRoutes");
const categoryRoutes = require("./src/routes/categoryRoutes");
const reviewRoutes = require("./src/routes/reviewRoutes");
const ordersRoutes = require("./src/routes/ordersRoutes");
const orderItemsRoutes = require("./src/routes/orderItemsRoutes");

const app = express();

app.use(express.json());

app.use(express.static(path.join(process.cwd(), "public")));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/categories", categoryRoutes);
app.use("/reviews", reviewRoutes);
app.use("/orders", ordersRoutes);
app.use("/order-items", orderItemsRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
  } catch (e) {
    console.error("Ошибка запуска сервера:", e);
    process.exit(1);
  }
}

start();
