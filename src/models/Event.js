import { DataTypes, Model } from 'sequelize';
import sequelize from '../db/sequalize.js';
import User from './User.js';

class Event extends Model {}

Event.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  creatorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
}, {
  sequelize,
  modelName: 'Event',
  tableName: 'events',
  timestamps: true,
});


Event.belongsTo(User, { foreignKey: 'creatorId', as: 'creator' });
User.hasMany(Event, { foreignKey: 'creatorId', as: 'events' });

export default Event;