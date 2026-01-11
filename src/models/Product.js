const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Product",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      price: { type: DataTypes.FLOAT, allowNull: false, validate: { min: 0 } },
      description: { type: DataTypes.STRING, allowNull: false, defaultValue: "" },
    },
    {
      tableName: "products",
      timestamps: true,
    }
  );
