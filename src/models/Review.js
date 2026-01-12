const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Review",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      text: { type: DataTypes.STRING, allowNull: false },
    },
    { tableName: "reviews", timestamps: true }
  );
