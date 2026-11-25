import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Admin from './Admin.js';

const Profile = sequelize.define(
  'Profile',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    adminId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'admins',
        key: 'id',
      },
    },
    fullName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    profession: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: 'Full Stack Developer',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    whatsapp: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    github: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    linkedin: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    profilePicture: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    cvFile: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    twitter: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    tableName: 'profiles',
    timestamps: true,
  }
);

Profile.belongsTo(Admin, { foreignKey: 'adminId' });

export default Profile;
