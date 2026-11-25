import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Project = sequelize.define(
  'Project',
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
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    shortDescription: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    coverImage: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    technologies: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    githubUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    liveUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    videoUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    videoFile: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    isPentest: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: 'projects',
    timestamps: true,
  }
);

export default Project;
