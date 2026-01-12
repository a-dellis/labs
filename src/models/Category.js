const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Category",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false, unique: true },
      description: { type: DataTypes.STRING, allowNull: true },
    },
    {
      tableName: "categories",
      timestamps: true,
    }
  );