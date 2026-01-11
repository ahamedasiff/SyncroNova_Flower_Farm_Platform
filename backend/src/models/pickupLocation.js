import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PickupLocation = sequelize.define('PickupLocation', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Location name (e.g., "Sydney CBD Pickup Point")'
  },
  streetAddress: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'street_address'
  },
  suburb: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  state: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      isIn: [['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT']]
    }
  },
  postcode: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  country: {
    type: DataTypes.STRING(100),
    defaultValue: 'Australia',
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    comment: 'Additional details about the pickup location'
  },
  operatingHours: {
    type: DataTypes.JSONB,
    defaultValue: {},
    field: 'operating_hours',
    comment: 'Operating hours by day: {monday: "9:00-17:00", tuesday: "9:00-17:00", ...}',
    get() {
      const rawValue = this.getDataValue('operatingHours');
      return rawValue || {};
    }
  },
  contactPhone: {
    type: DataTypes.STRING(20),
    field: 'contact_phone'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active',
    comment: 'Whether this location is currently available for selection'
  }
}, {
  tableName: 'pickup_locations',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default PickupLocation;

