const express = require("express");

const app = express();
app.use(express.json());

let products = [
  { id: 1, name: "Mouse", price: 15.99, description: "Беспроводная мышь" },
  { id: 2, name: "Keyboard", price: 29.99, description: "Механическая клавиатура" },
];

let nextId = 3;

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/products", (req, res) => {
  res.json(products);
});

app.get("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isFinite(id)) {
    return res.status(400).json({ error: "id должен быть числом" });
  }

  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({ error: "Товар не найден" });
  }

  res.json(product);
});

app.post("/products", (req, res) => {
  const { name, price, description } = req.body;

  if (typeof name !== "string" || name.trim().length === 0) {
    return res.status(400).json({ error: "Поле 'name' обязательно и должно быть строкой" });
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return res
      .status(400)
      .json({ error: "Поле 'price' обязательно и должно быть неотрицательным числом" });
  }

  const newProduct = {
    id: nextId++,
    name: name.trim(),
    price,
    description: typeof description === "string" ? description.trim() : "",
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

app.put("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isFinite(id)) {
    return res.status(400).json({ error: "id должен быть числом" });
  }

  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({ error: "Товар не найден" });
  }

  const { name, price, description } = req.body;

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length === 0) {
      return res
        .status(400)
        .json({ error: "Поле 'name' должно быть непустой строкой" });
    }
    product.name = name.trim();
  }

  if (price !== undefined) {
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      return res
        .status(400)
        .json({ error: "Поле 'price' должно быть неотрицательным числом" });
    }
    product.price = price;
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      return res.status(400).json({ error: "Поле 'description' должно быть строкой" });
    }
    product.description = description.trim();
  }

  res.json(product);
});

app.delete("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isFinite(id)) {
    return res.status(400).json({ error: "id должен быть числом" });
  }

  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Товар не найден" });
  }

  products.splice(index, 1);
  res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

// Порт
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
