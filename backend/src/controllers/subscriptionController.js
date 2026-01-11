import { SubscriptionPlan, UserSubscription, User, PickupLocation } from '../models/index.js'
import { Op } from 'sequelize'

// Add Subscription Plan (Admin Only)
const addSubscriptionPlan = async (req, res) => {
    try {
        const {
            name,
            description,
            frequency,
            price,
            discountPercentage,
            availablePickupLocations,
            features,
            isPopular
        } = req.body

        const parsedLocations = typeof availablePickupLocations === 'string'
            ? JSON.parse(availablePickupLocations)
            : availablePickupLocations || []

        const parsedFeatures = typeof features === 'string'
            ? JSON.parse(features)
            : features || []

        const plan = await SubscriptionPlan.create({
            name,
            description,
            frequency,
            price: Number(price),
            discountPercentage: Number(discountPercentage) || 0,
            availablePickupLocations: parsedLocations,
            features: parsedFeatures,
            isPopular: isPopular === 'true' || isPopular === true || false
        })

        res.status(201).json({
            success: true,
            message: 'Subscription plan created successfully',
            plan
        });

    } catch (error) {
        console.error('Add subscription plan error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// List Active Subscription Plans (Public)
const listSubscriptionPlans = async (req, res) => {
    try {
        const plans = await SubscriptionPlan.findAll({
            where: { isActive: true },
            order: [['price', 'ASC']]
        })

        // Fetch pickup locations for each plan
        const plansWithLocations = await Promise.all(
            plans.map(async (plan) => {
                const planData = plan.toJSON()

                if (planData.availablePickupLocations && planData.availablePickupLocations.length > 0) {
                    const locations = await PickupLocation.findAll({
                        where: {
                            id: { [Op.in] : planData.availablePickupLocations},
                            isActive: true
                        },
                        attributes: ['id', 'name', 'streetAddress', 'suburb', 'state', 'postcode']
                    });
                    planData.pickupLocations = locations
                } else {
                    planData.pickupLocations = []
                }

                return planData;
            })
        )

        res.json({
            success: true,
            count: plansWithLocations.length,
            plans: plansWithLocations
        })

    } catch (error) {
        console.error('List subscription plans error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// List All Subscription Plans (Admin Only)
const listAllSubscriptionPlans = async (req, res) => {
    try {
        const plans = await SubscriptionPlan.findAll({
            order: [['created_at', 'DESC']]
        })

        res.json({
            success: true,
            count: plans.length,
            plans
        });
    } catch (error) {
        console.error('List all plans error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Update Subscription Plan (Admin Only)
const updateSubscriptionPlan = async (req, res) => {
    try {
        const { id } = req.body
        const plan = await SubscriptionPlan.findByPk(id)

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Subscription plan not found'
            });
        }

        const updateData = {}
        const fields = ['name', 'description', 'frequency', 'price', 'discountPercentage', 
                        'isActive', 'availablePickupLocations', 'features', 'isPopular'];
        
        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                if (field === 'availablePickupLocations' || field === 'features') {
                    updateData[field] = typeof req.body[field] === 'string'
                        ? JSON.parse(req.body[field])
                        : req.body[field]
                } else if (field === 'isActive' || field === 'isPopular') {
                    updateData[field] = req.body[field] === 'true' || req.body[field] === true
                } else {
                    updateData[field] = req.body[field]
                }
            }
        })

        await plan.update(updateData)

        res.json({
            success: true,
            message: 'Subscription plan updated successfully',
            plan
        });

    } catch (error) {
        console.error('Update plan error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Subscribe to Plan
const subscribe = async (req, res) => {
    try {
        const { planId, pickupLocationId, stripeSubscriptionId } = req.body
        const userId = req.user.id

        // Verify plan exists and is active
        const plan = await SubscriptionPlan.findByPk(planId)
        if (!plan || !plan.isActive) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or inactive subscription plan'
            });
        }

        // Verify pickup location is valid for this plan
        if (!plan.availablePickupLocations.includes(pickupLocationId)) {
            return res.status(400).json({
                success: false,
                message: 'Selected pickup location is not available for this plan'
            });
        }

        // Check if user already has active subscription
        const existingSubscription = await UserSubscription.findOne({
            where: {
                userId,
                status: 'active'
            }
        })

        if (existingSubscription) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active subscription'
            });
        }

        // Calculate next delivery date based on frequency
        const startDate = new Date();
        let nextDeliveryDate = new Date(startDate);

        switch (plan.frequency) {
            case 'weekly':
                nextDeliveryDate.setDate(nextDeliveryDate.getDate() + 7)
                break;
            case 'biweekly':
                nextDeliveryDate.setDate(nextDeliveryDate.getDate() + 14)
                break;
            case 'monthly':
                nextDeliveryDate.setMonth(nextDeliveryDate.getMonth() + 1)
                break;
            case 'quartely':
                nextDeliveryDate.setMonth(nextDeliveryDate.getMonth() + 3)
                break;
        }

        // Create subscription
        const subscription = await UserSubscription.create({
            userId,
            planId,
            status: 'active',
            startDate,
            nextDeliveryDate,
            pickupLocationId,
            stripeSubscriptionId
        })

        res.status(201).json({
            success: true,
            message: 'Subscription created successfully',
            subscription
        });
    } catch (error) {
        console.error('Subscribe error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Get User Subscriptions
const getUserSubscriptions = async (req, res) => {
    try {
        const userId = req.user.id

        const subscriptions = await UserSubscription.findAll({
            where : { userId },
            include: [
                { model: SubscriptionPlan, as: 'plan' },
                { model: PickupLocation, as: 'pickupLocation' }
            ],
            order: [['created_at', 'DESC']]
        })

        res.json({
            success: true,
            count: subscriptions.length,
            subscriptions
        });

    } catch (error) {
        console.error('Get subscriptions error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Update Subscription
const updateSubscription = async (req, res) => {
    try {
        const { subscriptionId, pickupLocationId, status } = req.body
        const userId = req.user.id

        const subscription = await UserSubscription.findOne({
            where : { id : subscriptionId, userId },
            include: [{ model: SubscriptionPlan, as: 'plan' }]
        })

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        const updateData = {}

        // Update pickup location
        if (pickupLocationId) {
            // Verify location is valid for this plan
            if (!subscription.plan.availablePickupLocations.includes(pickupLocationId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Selected pickup location is not available for this plan'
                });
            }
            updateData.pickupLocationId = pickupLocationId
        }

        // //Update Status
        // if (status) {
        //     updateData.status = status;
        //     if (status === 'canceled') {
        //         updateData.endDate = new Date()
        //     }
        // }

        await subscription.update(updateData)

        res.json({
            success: true,
            message: 'Subscription updated successfully',
            subscription
        });

    } catch (error) {
        console.error('Update subscription error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Pause Subscription
const pauseSubscription = async (req, res) => {
    try {
        const { subscriptionId } = req.body;
        const userId = req.user.id;

        const subscription = await UserSubscription.findOne({
            where: { id: subscriptionId, userId }
        });

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        if (subscription.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'Only active subscriptions can be paused'
            });
        }

        await subscription.update({ status: 'paused' });

        res.json({
            success: true,
            message: 'Subscription paused successfully',
            subscription
        });
    } catch (error) {
        console.error('Pause subscription error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }

}

// Resume Subscription
const resumeSubscription = async (req, res) => {
    try {
        const { subscriptionId } = req.body;
        const userId = req.user.id;

        const subscription = await UserSubscription.findOne({
            where: { id: subscriptionId, userId }
        });

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        if (subscription.status !== 'paused') {
            return res.status(400).json({
                success: false,
                message: 'Only paused subscriptions can be resumed'
            });
        }

        await subscription.update({ status: 'active' });

        res.json({
            success: true,
            message: 'Subscription resumed successfully',
            subscription
        });

    } catch (error) {
        console.error('Resume subscription error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Cancel Subscription
const cancelSubscription = async (req, res) => {
    try {
        const { subscriptionId } = req.body;
        const userId = req.user.id;

        const subscription = await UserSubscription.findOne({
            where: { id: subscriptionId, userId }
        });

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        if (subscription.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Subscription is already cancelled'
            });
        }

        await subscription.update({
            status: 'cancelled',
            endDate: new Date()
        });

        // TODO: Cancel Stripe subscription here
        // if (subscription.stripeSubscriptionId) {
        //   await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
        // }

        res.json({
            success: true,
            message: 'Subscription cancelled successfully',
            subscription
        });

    } catch (error) {
        console.error('Cancel subscription error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Get All Subscriptions (Admin Only)
const getAllSubscriptions = async (req, res) => {
    try {
        const { status } = req.query

        let whereClause = {}
        if (status) whereClause.status = status

        const subscriptions = await UserSubscription.findAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    attributes: ['id', 'email', 'firstName', 'lastName', 'userType']
                },
                { model: SubscriptionPlan, as: 'plan' },
                { model: PickupLocation, as: 'pickupLocation' }
            ],
            order: [['created_at', 'DESC']]
        })

        res.json({
            success: true,
            count: subscriptions.length,
            subscriptions
        });

    } catch (error) {
        console.error('Get all subscriptions error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Delete Subscription Plan (Admin Only)
const deleteSubscriptionPlan = async (req, res) => {
    try {
        const { id } = req.params;

        const plan = await SubscriptionPlan.findByPk(id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Subscription plan not found'
            });
        }

        // Check if any active subscriptions are using this plan
        const activeSubscriptions = await UserSubscription.count({
            where: {
                planId: id,
                status: 'active'
            }
        });

        if (activeSubscriptions > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete plan. ${activeSubscriptions} active subscription(s) are using this plan.`
            });
        }

        await plan.destroy();

        res.json({
            success: true,
            message: 'Subscription plan deleted successfully'
        });

    } catch (error) {
        console.error('Delete plan error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


export {
  addSubscriptionPlan,
  listSubscriptionPlans,
  listAllSubscriptionPlans,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  subscribe,
  getUserSubscriptions,
  updateSubscription,
  pauseSubscription,
  resumeSubscription,
  cancelSubscription,
  getAllSubscriptions
};