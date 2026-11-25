import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Skill = sequelize.define(
  'Skill',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    icon: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    category: {
      type: DataTypes.ENUM('frontend', 'backend', 'database', 'tools', 'security', 'other'),
      allowNull: true,
    },
    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: 'skills',
    timestamps: true,
  }
);

export default Skill;
