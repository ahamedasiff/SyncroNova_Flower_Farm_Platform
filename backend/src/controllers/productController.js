import { v2 as cloudinary } from 'cloudinary';
import { Product } from '../models/index.js';
import { Op } from 'sequelize';

// Add Product (Admin Only)
const addProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            flowerType,
            category,
            sizes,
            retailPrice,
            wholesalePrice,
            availabilityType,
            stockQuantity,
            expirationDate,
            bestseller,
            wholesalePickupSlots,
        } = req.body

        const image1 = req.files.image1 && req.files.image1[0];
        const image2 = req.files.image2 && req.files.image2[0];
        const image3 = req.files.image3 && req.files.image3[0];
        const image4 = req.files.image4 && req.files.image4[0];

        const images = [image1, image2, image3, image4].filter((item) => item !== undefined);

        let imagesUrl = [];
        if (images.length > 0) {
            imagesUrl = await Promise.all(
                images.map(async (image) => {
                    const result = await cloudinary.uploader.upload(image.path, {
                        resource_type: 'image',
                        folder: 'flower-farm/products'
                    })
                    return result.secure_url;
                })
            )
        }

        // Parse sizes if it's a string
        const parsedSizes = typeof sizes === 'string' ? JSON.parse(sizes) : sizes || [];

        // Parse wholesale pickup slots if provided
        const parsedWholesalePickupSlots = typeof wholesalePickupSlots === 'string' 
            ? JSON.parse(wholesalePickupSlots)
            : wholesalePickupSlots || []
        
        //Create Product
        const product = await Product.create({
            name,
            description,
            flowerType,
            category,
            sizes: parsedSizes,
            retailPrice: (category === 'bouquet' || category === 'arrangement') ? null : (Number(retailPrice) || null),
            wholesalePrice: (category === 'bouquet' || category === 'arrangement') ? null : (Number(wholesalePrice) || null),
            availabilityType,
            stockQuantity: Number(stockQuantity) || 0,
            images: imagesUrl,
            expirationDate: expirationDate || null,
            bestseller: bestseller === 'true',
            wholesalePickupSlots: parsedWholesalePickupSlots
        })

        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            product
        })

    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// List Products (Public - with filters)
const listProducts = async (req, res) => {
    try {
        const { category, availabilityType, bestseller } = req.query;

        let filterConditions = {
            isAvailable: true,
            [Op.or] : [
                {expirationDate : null},
                {expirationDate : {[Op.gt] : new Date()}}
            ]
        };

        // Filter by availability type
        if (availabilityType && availabilityType !== 'both') {
            filterConditions.availabilityType = { [Op.in] : [availabilityType, 'both']}            
        }

        // Filter by category
        if (category) {
            filterConditions.category = category;
        }

        // Filter by bestseller
        if (bestseller === 'true') {
            filterConditions.bestseller = true;
        }

        const products = await Product.findAll({
            where: filterConditions,
            order: [['created_at', 'DESC']]
        })

        res.json({
            success: true,
            count: products.length,
            products
        })

    } catch (error) {
        console.error('List products error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// List All Products (Admin Only)
const listAllProducts = async (req, res) => {
    try {
        const products = await Product.findAll({
            order: [['created_at', 'DESC']]
        })

        res.json({
            success: true,
            count: products.length,
            products
    });
    } catch (error) {
        console.error('List all products error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

//Get Single Product
const singleProduct = async (req, res) => {
    try {
        const { productId } = req.params

        const product = await Product.findByPk(productId)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            })
        }

        res.json({
            success: true,
            product
        })
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

//Update Product (Admin Only)
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params

        const product = await Product.findByPk(id)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Handle new images if provided
        let newImagesUrl = [];
        if (req.files && Object.keys(req.files).length > 0) {
            const image1 = req.files.image1 && req.files.image1[0];
            const image2 = req.files.image2 && req.files.image2[0];
            const image3 = req.files.image3 && req.files.image3[0];
            const image4 = req.files.image4 && req.files.image4[0];

            const images = [image1, image2, image3, image4].filter((item) => item !== undefined);

            if (images.length > 0) {
                newImagesUrl = await Promise.all(
                    images.map(async (item) => {
                        const result = await cloudinary.uploader.upload(item.path, {
                            resource_type: 'image',
                            folder: 'flower-farm/products'
                        });
                        return result.secure_url;
                    })
                );
            }
        }

        const updateData = {}
        const fields = [
            'name', 'description', 'flowerType', 'category', 'availabilityType',
            'retailPrice', 'wholesalePrice', 'stockQuantity', 'expirationDate',
            'bestseller', 'isAvailable', 'sizes', 'wholesalePickupSlots'
        ];

        fields.forEach(field => {
            if (req.body && req.body[field] !== undefined) {
                if (field === 'sizes' || field === 'wholesalePickupSlots') {
                    updateData[field] = typeof req.body[field] === 'string'
                        ? JSON.parse(req.body[field])
                        : req.body[field]
                } else if (field === 'bestseller' || field === 'isAvailable') {
                    updateData[field] = req.body[field] === 'true'
                } else {
                    updateData[field] = req.body[field]
                }
            }
        });

        if (newImagesUrl.length > 0) {
            updateData.images = newImagesUrl
        }

        await product.update(updateData)

        res.json({
            success: true,
            message: 'Product updated successfully',
            product
        });

    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

//Remove Product (Admin Only)
const removeProduct = async (req, res) => {
    try {
        const { id } = req.params

        const product = await Product.findByPk(id)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        await product.destroy()

        res.json({
            success: true,
            message: 'Product removed successfully'
        });

    } catch (error) {
        console.error('Remove product error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Expired Products (Admin Only)
const getExpiredProducts = async (req, res) => {
    try {
        const products = await Product.findAll({
            where: {
                expirationDate : {
                    [Op.lt] : new Date()
                }
            },
            order: [['expirationDate', 'DESC']]
        })

        res.json({
            success: true,
            count: products.length,
            products
        });
    } catch (error) {
        console.error('Get expired products error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

//Update Stock (Admin Only)
const updateStock = async (req, res) => {
    try {
        const { id } = req.params;  // Get ID from URL parameter
        const { quantity, size } = req.body

        const product = await Product.findByPk(id)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // If product has sizes, update specific size stock
        if (size && product.sizes && product.sizes.length > 0) {
            const sizes = [...product.sizes]
            const sizeIndex = sizes.findIndex(s => s.size === size)

            if (sizeIndex !== -1) {
                sizes[sizeIndex].stock == sizes[sizeIndex].stock + Number(quantity)
                await product.update({ sizes })
            } else {
                return res.status(404).json({
                    success: false,
                    message: 'Size not found'
                });
            }
        } else {
            // Update general stock quantity
            await product.update({
                stockQuantity: product.stockQuantity + Number(quantity)
            })
        }

        res.json({
            success: true,
            message: 'Stock updated successfully',
            product
        });

    } catch (error) {
        console.error('Update stock error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
} 

export {
    addProduct,
    listProducts,
    listAllProducts,
    singleProduct,
    updateProduct,
    removeProduct,
    getExpiredProducts,
    updateStock
}   