import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import bcrypt from 'bcryptjs';

const Admin = sequelize.define('Admin', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  passwordHash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'password_hash'
  },
  firstName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'first_name'
  },
  lastName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'last_name'
  },
  phone: {
    type: DataTypes.STRING(20)
  },
  twoFactorSecret: {
    type: DataTypes.STRING(255),
    field: 'two_factor_secret',
    comment: 'Secret key for 2FA authentication'
  },
  twoFactorEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'two_factor_enabled'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  lastLogin: {
    type: DataTypes.DATE,
    field: 'last_login'
  }
}, {
  tableName: 'admins',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

Admin.beforeCreate(async (admin) => {
    if (admin.passwordHash) {
        const salt = await bcrypt.genSalt(10);
        admin.passwordHash = await bcrypt.hash(admin.passwordHash, salt);
    }
});

Admin.beforeUpdate(async (admin) => {
    if (admin.changed('passwordHash')) {
        const salt = await bcrypt.genSalt(10);
        admin.passwordHash = await bcrypt.hash(admin.passwordHash, salt);
    }
});

// Method to verify password
Admin.prototype.verifyPassword = async function(password) {
  return await bcrypt.compare(password, this.passwordHash);
};

export default Admin;