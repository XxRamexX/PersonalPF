import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Project from './Project.js';

const ProjectComment = sequelize.define(
  'ProjectComment',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    author: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 5,
      },
    },
    isApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: 'project_comments',
    timestamps: true,
  }
);

ProjectComment.belongsTo(Project, { foreignKey: 'projectId' });

// Ensure the inverse association exists so Project can include ProjectComment
Project.hasMany(ProjectComment, { foreignKey: 'projectId' });

export default ProjectComment;
