import { PickupLocation } from '../models/index.js';

//Add Pickup Location (Admin Only)
const addPickupLocation = async (req, res) => {
    try {
        const {
            name,
            streetAddress,
            suburb,
            state,
            postcode,
            country,
            description,
            operatingHours,
            contactPhone
        } = req.body

        const parsedOperatingHours = typeof operatingHours === 'string' 
            ? JSON.parse(operatingHours) 
            : operatingHours;
        
        const location = await PickupLocation.create({
            name,
            streetAddress,
            suburb,
            state,
            postcode,
            country: country || 'Australia',
            description,
            operatingHours: parsedOperatingHours,
            contactPhone
        })

        res.status(201).json({
            success: true,
            message: 'Pickup location added successfully',
            location
        });

    } catch (error) {
        console.error('Add pickup location error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

//List Active Pickup Locations
const listPickupLocations = async (req, res) => {
    try {
        const locations = await PickupLocation.findAll({
            where: { isActive: true},
            order: [['name', 'ASC']]
        })

        res.json({
            success: true,
            count: locations.length,
            locations
        });
    } catch (error) {
        console.error('List pickup locations error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// List All Pickup Locations (Admin Only)
const listAllPickupLocations = async (req, res) => {
    try {
        const locations = await PickupLocation.findAll({
            order: [['created_at', 'DESC']]
        })

        res.json({
            success: true,
            count: locations.length,
            locations
        });

    } catch (error) {
        console.error('List all pickup locations error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

//Get a Single Pickup Location
const singlePickupLocation = async (req, res) => {
    try {
        const { id } = req.params

        const location = await PickupLocation.findByPk(id)

        if (!location) {
            return res.status(404).json({
                success: false,
                message: 'Pickup location not found'
            });
        }

        res.json({
            success: true,
            location
        });

    } catch (error) {
        console.error('Get pickup location error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

//Update Pickup Location (Admin Only)
const updatePickupLocation = async (req, res) => {
    try {
        const { id } = req.params;

        const location = await PickupLocation.findByPk(id)

        if (!location) {
            return res.status(404).json({
                success: false,
                message: 'Pickup location not found'
            });
        }

        const updateData = {}
        const fields = [
            'name', 'streetAddress', 'suburb', 'state', 'postcode',
            'country', 'description', 'operatingHours', 'contactPhone', 'isActive'
        ]

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                if (field === 'operatingHours') {
                    updateData[field] = typeof req.body[field] === 'string' 
                        ? JSON.parse(req.body[field])
                        : req.body[field]
                } else if (field === 'isActive') {
                    updateData[field] = req.body[field] === 'true' || req.body[field] === true
                } else {
                    updateData[field] = req.body[field]
                }
            }
        })

        await location.update(updateData)

        res.json({
            success: true,
            message: 'Pickup location updated successfully',
            location
        });

    } catch (error) {
        console.error('Update pickup location error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

//Remove Pickup Location (Admin Only)
const removePickupLocation = async (req, res) => {
    try {
        const { id } = req.params

        const location = await PickupLocation.findByPk(id)

        if (!location) {
            return res.status(404).json({
                success: false,
                message: 'Pickup location not found'
            });
        }

        await location.destroy()

        res.json({
            success: true,
            message: 'Pickup location removed successfully'
        });

    } catch (error) {
        console.error('Remove pickup location error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export {
  addPickupLocation,
  listPickupLocations,
  listAllPickupLocations,
  singlePickupLocation,
  updatePickupLocation,
  removePickupLocation
};
