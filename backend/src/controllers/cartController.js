import { Cart, Product, User } from '../models/index.js';

// Add to Cart
const addToCart = async (req, res) => {
    try {
        const { productId, quantity, selectedSize } = req.body;
        const userId = req.user.id;

        const product = await Product.findByPk(productId)
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        //Check if the Items is already in the cart
        const existingItem = await Cart.findOne({
            where: { userId, productId, selectedSize: selectedSize || null }
        })

        if (existingItem) {
            //update quantity
            await existingItem.update({
                quantity: existingItem.quantity + Number(quantity)
            })

            return res.json({
                success: true,
                message: 'Cart updated successfully',
                cartItem: existingItem
            });
        }

        const cartItem = await Cart.create({
            userId,
            productId,
            quantity: Number(quantity),
            selectedSize: selectedSize || null
        })

        res.status(201).json({
            success: true,
            message: 'Added to cart successfully',
            cartItem
        });

    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Get User Cart
const getCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const cartItems = await Cart.findAll({
            where: { userId },
            include: [
                {
                    model: Product,
                    attributes: ['id', 'name', 'description', 'images', 'category', 'sizes',
                                'retailPrice', 'wholesalePrice', 'availabilityType', 'stockQuantity']
                }
            ],
            order: [['added_at', 'DESC']]
        })

        res.json({
            success: true,
            count: cartItems.length,
            cartItems
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Update Cart Item Quantity
const updateCartItem = async (req, res) => {
    try {
        const { id, quantity } = req.body
        const userId = req.user.id;

        const cartItem = await Cart.findOne({
            where: { id, userId }
        })

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        if (quantity <= 0) {
            await cartItem.destroy()
            return res.json({
                success: true,
                message: 'Item removed from cart'
            });
        }

        await cartItem.update({ quantity: Number(quantity) })

        res.json({
            success: true,
            message: 'Cart updated successfully',
            cartItem
        });


    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Remove Cart Item
const removeCartItem = async (req, res) => {
    try {
        const { id } = req.body
        const userId = req.user.id
        
        const cartItem = await Cart.findOne({
            where: { id, userId}
        })

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Cart item no found'
            })
        }

        await cartItem.destroy()

        res.json({
            success: true,
            message: 'Item removed from cart'
        });

    } catch (error) {
        console.error('Remove cart item error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Clear Cart
const clearCart = async (req, res) => {
    try {
        const userId = req.user.id;

        await Cart.destroy({
            where: { userId }
        })

        res.json({
            success: true,
            message: 'Cart cleared successfully'
        });

    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart
};