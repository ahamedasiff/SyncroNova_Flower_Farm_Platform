import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Product = sequelize.define("Product", {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    flowerType: {
        type: DataTypes.STRING(100),
        field: 'flower_type'
    },
    category: {
        type: DataTypes.ENUM('bouquet', 'stems', 'bunches', 'arrangement'),
        allowNull: false,
        defaultValue: 'bouquet'
    },
    // For bouquets - sizes with different prices
    sizes: {
        type: DataTypes.JSONB,
        defaultValue: [],
        comment: 'Array of size objects: [{size: "Small", retailPrice: 50, wholesalePrice: 30, stock: 10}]',
        get() {
        const rawValue = this.getDataValue('sizes');
        return rawValue || [];
        }
    },
    retailPrice: {
        type: DataTypes.DECIMAL(10, 2),
        field: 'retail_price'
    },
    wholesalePrice: {
        type: DataTypes.DECIMAL(10, 2),
        field: 'wholesale_price'
    },
    availabilityType: {
        type: DataTypes.ENUM('retail', 'wholesale', 'both'),
        allowNull: false,
        defaultValue: 'both',
        field: 'availability_type'
    },
    stockQuantity: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'stock_quantity'
    },
    images: {
        type: DataTypes.JSONB,
        defaultValue: [],
        get() {
        const rawValue = this.getDataValue('images');
        return rawValue || [];
        }
    },
    expirationDate: {
        type: DataTypes.DATEONLY,
        field: 'expiration_date'
    },
    isAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_available'
    },
    bestseller: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    // Wholesale pickup scheduling - available dates and times for wholesale customers
    wholesalePickupSlots: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'wholesale_pickup_slots',
        comment: 'Available pickup dates/times for wholesale customers: [{date: "2026-01-15", time: "09:00-11:00", maxOrders: 10, bookedOrders: 0}]',
        get() {
        const rawValue = this.getDataValue('wholesalePickupSlots');
        return rawValue || [];
        }
    }
    }, {
        tableName: 'products',
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })

export default Product;

