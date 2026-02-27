import { DataTypes, Model } from 'sequelize';
import sequelize from '../db/sequalize.js';
import User from './User.js';
import Event from './Event.js';

class EventRegistration extends Model {}

EventRegistration.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  eventId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Event,
      key: 'id'
    }
  },
}, {
  sequelize,
  modelName: 'EventRegistration',
  tableName: 'event_registrations',
  timestamps: true,
});

 
User.belongsToMany(Event, {
  through: EventRegistration,
  foreignKey: 'userId',
  otherKey: 'eventId', 
  as: 'registeredEvents',
});

Event.belongsToMany(User, {
  through: EventRegistration,
  foreignKey: 'eventId',
  otherKey: 'userId',
  as: 'registeredUsers',
});


EventRegistration.belongsTo(User, { foreignKey: 'userId', as: 'user' });
EventRegistration.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

export default EventRegistration;