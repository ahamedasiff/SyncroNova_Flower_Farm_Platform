import { Order, OrderItem, Product, User, PickupLocation, Cart, UserSubscription, SubscriptionPlan } from '../models/index.js'
import sequelize from '../config/database.js'
import { where, Op } from 'sequelize'

//generate Order Number
const generateOrderNumber = () => {
    const prefix = 'FF'
    const timestamp = Date.now().toString().slice(-8)
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `${prefix}${timestamp}${random}`
}

// Calculate GST (10% for Australia)
const calculateGST = (amount) => {
    return (amount * 0.10).toFixed(2)
}

// Create Order
const createOrder = async (req, res) => {
    const transaction = await sequelize.transaction()

    try {
        const {
            items,
            orderType,
            pickupLocationId,
            pickupDate,
            pickupTime,
            deliveryNotes,
            stripePaymentIntentId,
            guestName,
            guestEmail,
            guestPhone
        } = req.body

        const userId = req.user ? req.user.id : null
        const userType = req.user ? req.user.userType : 'retail'
        const isGuestOrder = !req.user

        // Validate guest user details if it's a guest order
        if (isGuestOrder) {
            if (!guestEmail || !guestName) {
                await transaction.rollback()
                return res.status(400).json({
                    success: false,
                    message: 'Guest email and name are required for guest orders'
                })
            }
        }

        // Validate pickup location
        const pickupLocation = await PickupLocation.findByPk(pickupLocationId)
        if (!pickupLocation || !pickupLocation.isActive) {
            await transaction.rollback()
            return res.status(40).json({
                success: false,
                message: 'Invalid or Inactive pickup Location'
            })
        }

        // Validate wholesale pickup slot if wholesale order
        if (orderType === 'wholesale') {
            const product = await Product.findByPk(items[0].productId)
            
            if (product && product.wholesalePickupSlots) {
                const slot = product.wholesalePickupSlots.find(
                    s => s.date === pickupDate && s.time === pickupTime
                )
            

            if(!slot) {
                await transaction.rollback()
                return res.status(400).json({
                    success: false,
                    message: 'Invalid pickup slot selected'
                });
            }

            if (slot.bookedOrders >= slot.maxOrders) {
                await transaction.rollback()
                return res.status(400).json({
                    success: false,
                    message: 'This pickup slot is fully booked'
                });
                }
            }
        }

        // Calculate order Totals
        let subTotal = 0;
        const orderItemsData = []

        for (const item of items) {
            const product = await Product.findByPk(item.productId, { transaction })

            if (!product) {
                await transaction.rollback()
                return res.status(404).json({
                    success: false,
                    message: `Product ${item.productId} not found`
                })
            }

            // Get price based on size or default
            let unitPrice = null;

            if (item.selectedSize && product.sizes && Array.isArray(product.sizes) && product.sizes.length > 0) {
                // Product has sizes and a specific size was selected
                const sizeOption = product.sizes.find(s => s.size === item.selectedSize)
                if (!sizeOption) {
                    await transaction.rollback()
                    return res.status(400).json({
                        success: false,
                        message: `Size ${item.selectedSize} not available for ${product.name}`
                    })
                }
                // Get price from size option based on user type
                if (userType === 'wholesale' && sizeOption.wholesalePrice) {
                    unitPrice = parseFloat(sizeOption.wholesalePrice)
                } else if (sizeOption.retailPrice) {
                    unitPrice = parseFloat(sizeOption.retailPrice)
                } else {
                    unitPrice = parseFloat(sizeOption.wholesalePrice || sizeOption.retailPrice)
                }
            } else {
                // Product doesn't have sizes or no size selected - use base price
                if (userType === 'wholesale' && product.wholesalePrice) {
                    unitPrice = parseFloat(product.wholesalePrice)
                } else if (product.retailPrice) {
                    unitPrice = parseFloat(product.retailPrice)
                } else {
                    unitPrice = parseFloat(product.wholesalePrice || product.retailPrice)
                }
            }

            // Validate that we have a valid price
            if (!unitPrice || isNaN(unitPrice) || unitPrice <= 0) {
                await transaction.rollback()
                return res.status(400).json({
                    success: false,
                    message: `Price not available for ${product.name}. Product: ${JSON.stringify({
                        id: product.id,
                        name: product.name,
                        retailPrice: product.retailPrice,
                        wholesalePrice: product.wholesalePrice,
                        sizes: product.sizes
                    })}`
                })
            }

            const itemTotal = unitPrice * item.quantity
            subTotal += itemTotal

            //Get Primary Image
            const primaryImage = product.images && product.images.length > 0 ? product.images[0] : null

            orderItemsData.push({
                productId: product.id,
                productName: product.name,
                productImage: primaryImage,
                selectedSize: item.selectedSize || null,
                unitPrice: unitPrice,
                quantity: item.quantity,
                totalPrice: itemTotal,
            })
        }

        // Check for Active Subscription Discount
        let discountAmount = 0
        let SubscriptionId = null

        if (userId) {
            const activeSubscription = await UserSubscription.findOne({
                where: { userId, status: 'active' },
                include: [{ model: SubscriptionPlan, as: 'plan' }],
                transaction
            })

            if (activeSubscription) {
                SubscriptionId = activeSubscription.id
                discountAmount = (subTotal * activeSubscription.plan.discountPercentage / 100)
            }
        }

        const gstAmount = calculateGST(subTotal - discountAmount)
        const totalAmount = subTotal - discountAmount + parseFloat(gstAmount)

        // Generate order number
        const orderNumber = generateOrderNumber();

        //Create Order
        const order = await Order.create({
            userId,
            SubscriptionId,
            orderNumber,
            orderType,
            status : 'pending',
            pickupLocationId,
            pickupDate,
            pickupTime: pickupTime || null,
            deliveryNotes,
            totalAmount: totalAmount.toFixed(2),
            gstAmount,
            discountAmount: discountAmount.toFixed(2),
            stripePaymentIntentId,
            isGuestOrder,
            guestEmail: isGuestOrder ? guestEmail : null,
            guestName: isGuestOrder ? guestName : null,
            guestPhone: isGuestOrder ? guestPhone : null,
        }, { transaction })

        // Create Order Items
        for (const itemData of orderItemsData) {
            await OrderItem.create({
                orderId: order.id,
                ...itemData
            }, { transaction })

            //updated product stock 
            const product = await Product.findByPk(itemData.productId, { transaction })

            if (itemData.selectedSize) {
                //Update size specific stock
                const sizes = [...product.sizes];
                const sizeIndex = sizes.findIndex(s => s.size === itemData.selectedSize);
                if (sizeIndex !== -1) {
                    sizes[sizeIndex].stock -= itemData.quantity;
                    await product.update({ sizes }, { transaction })
                }
            } else {
                //Update general stock
                await product.update({
                    stockQuantity: product.stockQuantity - itemData.quantity
                }, { transaction })
            }

            // update wholesale pickup slot bookings
            if (orderType === 'wholesale' && pickupTime) {
                const slots = [...product.wholesalePickupSlots];
                const slotIndex = slots.findIndex(
                    s => s.date === pickupDate && s.time === pickupTime
                )
                if (slotIndex !== -1) {
                    slots[slotIndex].bookedOrders = (slots[slotIndex].bookedOrders || 0) + 1
                    await product.update({ wholesalePickupSlots: slots }, { transaction })
                }
            }
        }

        // Clear user's cart if logged in
        if (userId) {
            await Cart.destroy({ where: { userId }, transaction })
        }

        await transaction.commit()

        //Fetch Complete order with Items
        const completeOrder = await Order.findByPk(order.id, {
            include: [
                { model: OrderItem, as: 'items' },
                { model: PickupLocation, as: 'pickupLocation' }
            ]
        })
        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            order: completeOrder
        });

    } catch (error) {
        await transaction.rollback();
        console.error('Create order error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Get User Orders
const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.findAll({
      where: { userId },
      include: [
        { model: OrderItem, as: 'items' },
        { model: PickupLocation, as: 'pickupLocation' }
      ],
      order: [['orderedAt', 'DESC']]
    });

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

//Get Single Order
const getSingleOrder = async (req, res) => {
    try {
        const { orderId } = req.params
        const userId = req.user.id
        const order = await Order.findOne({
            where: { id: orderId, userId },
            include: [
                { model: OrderItem, as: 'items' },
                { model: PickupLocation, as: 'pickupLocation' }
            ]
        })

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.json({
            success: true,
            order
        });

    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

//Get All Orders (Admin Only)
const getAllOrders = async (req, res) => {
    try {
        const { status, orderType, startDate, endDate } = req.query

        let whereClause = {}

        if (status) whereClause.status = status
        if (orderType) whereClause.orderType = orderType

        if (startDate && endDate) {
            whereClause.orderedAt = {
                [Op.between] : [new Date(startDate), new Date(endDate)]
            }
        }

        const orders = await Order.findAll({
            where: whereClause,
            include : [
                { model : User,
                    attributes: ['id', 'email', 'firstName', 'lastName', 'userType', 'companyName']
                },
                { model: PickupLocation, as: 'pickupLocation' },
                { model: OrderItem, as: 'items' }
            ],
            order: [['orderedAt', 'DESC']]
        })

        res.json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error('Get all orders error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Update Order Status (Admin Only)
const updateOrderStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body

        const order = await Order.findByPk(orderId)
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const updateData = { status }
        if (status === 'ready_for_pickup') {
            updateData.readyAt = new Date()
        } else if (status === 'completed') {
            updateData.completedAt = new Date()
        }

        await order.update(updateData)

        res.json({
            success: true,
            message: 'Order status updated successfully',
            order
        });

    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Cancel Order
const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.body
        const userId = req.user.id
        
        const order = await Order.findOne({
            where: { id: orderId, userId }
        })

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (order.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Only pending orders can be cancelled'
            });
        }

        await order.update({ status: 'cancelled' })

        res.json({
            success: true,
            message: 'Order cancelled successfully',
            order
        });

    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export {
  createOrder,
  getUserOrders,
  getSingleOrder,
  getAllOrders,
  updateOrderStatus,
  cancelOrder
};