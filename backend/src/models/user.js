import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import bcrypt from "bcryptjs";

const User = sequelize.define("User", {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
        },
    },
    passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: "password_hash"
    },
    userType: {
        type: DataTypes.ENUM("retail", "wholesale"),
        allowNull: false,
        field: "user_type",
        defaultValue: "retail",
    },
    firstName: {
        type: DataTypes.STRING(100),
        field: 'first_name'
    },
    lastName: {
        type: DataTypes.STRING(100),
        field: 'last_name'
    },
    phone: {
        type: DataTypes.STRING(20),
    },
    companyName: {
        type: DataTypes.STRING(255),
        field: 'company_name'
    },
    abn: {
        type: DataTypes.STRING(50),
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, {
    tableName: "users",
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
})

// Hash password before creating user
User.beforeCreate(async (user) => {
    if (user.passwordHash) {
        const salt = await bcrypt.genSalt(10);
        user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
    }
})

// Method to verify password
User.prototype.validatePassword = async function (password) {
    return await bcrypt.compare(password, this.passwordHash);
}

export default User;