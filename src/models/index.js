const { Sequelize } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "db.sqlite",
  logging: false,
});


const Category = require("./Category")(sequelize);
const Product = require("./Product")(sequelize);
const User = require("./User")(sequelize);
const Review = require("./Review")(sequelize);
const Order = require("./Order")(sequelize);
const OrderItem = require("./OrderItem")(sequelize);

Category.hasMany(Product, { foreignKey: { name: "category_id", allowNull: false }, onDelete: "RESTRICT" });
Product.belongsTo(Category, { foreignKey: { name: "category_id", allowNull: false } });

User.hasMany(Review, { foreignKey: { name: "user_id", allowNull: false }, onDelete: "CASCADE" });
Review.belongsTo(User, { foreignKey: { name: "user_id", allowNull: false } });

Product.hasMany(Review, { foreignKey: { name: "product_id", allowNull: false }, onDelete: "CASCADE" });
Review.belongsTo(Product, { foreignKey: { name: "product_id", allowNull: false } });

User.hasMany(Order, { foreignKey: { name: "user_id", allowNull: false }, onDelete: "CASCADE" });
Order.belongsTo(User, { foreignKey: { name: "user_id", allowNull: false } });

Order.hasMany(OrderItem, { foreignKey: { name: "order_id", allowNull: false }, onDelete: "CASCADE" });
OrderItem.belongsTo(Order, { foreignKey: { name: "order_id", allowNull: false } });

Product.hasMany(OrderItem, { foreignKey: { name: "product_id", allowNull: false }, onDelete: "RESTRICT" });
OrderItem.belongsTo(Product, { foreignKey: { name: "product_id", allowNull: false } });

module.exports = { sequelize, Category, Product, User, Review, Order, OrderItem };
