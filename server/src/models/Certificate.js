import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Certificate = sequelize.define(
  'Certificate',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    issuer: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    issueDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    expirationDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    credentialId: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    credentialUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    certificateFile: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    certificateImage: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: 'certificates',
    timestamps: true,
  }
);

export default Certificate;
