const { Sequelize } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "db.sqlite",
  logging: false,
});

const Product = require("./Product")(sequelize);
const Category = require("./Category")(sequelize);
const User = require("./User")(sequelize);

Category.hasMany(Product, {
  foreignKey: { name: "categoryId", allowNull: false },
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Product.belongsTo(Category, {
  foreignKey: { name: "categoryId", allowNull: false },
});

module.exports = { sequelize, Product, Category, User };
