import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';


// Generate JWT Token
const generateToken = (user) => {
    return jwt.sign({
        id: user.id,
        email: user.email,
        userType: user.userType
    }, process.env.JWT_SECRET, 
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d'}
)}

const register = async (req, res) => {
    try {
        const {
            email, 
            password,
            userType,
            firstName,
            lastName,
            phone,
            companyName,
            abn
        } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists' 
            });
        }

        // Validate wholesale user fields
        if (userType === 'wholesale') {
            if (!companyName || !abn) {
                return res.status(400).json({
                    success: false,
                    message: 'Company Name and ABN are required for wholesale users'
                });
            }
        }

        // Create new user
        const user = await User.create({
            email,
            passwordHash: password,
            userType: userType || 'retail',
            firstName,
            lastName,
            phone,
            companyName,
            abn
        })

        // Generate token
        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {                
                id: user.id,
                email: user.email,
                userType: user.userType,
                firstName: user.firstName,
                lastName: user.lastName,
                companyName: user.companyName,
            }
        })

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: error.message
    });
    }
}

//Login User
const login = async (req, res) => {
    try {
        const { email, password, userType } = req.body
        
        //Find User
        const user = await User.findOne({ where: {email}})
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalide Email or Password'
            })
        }

        //Check if user is Active
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'User account is deactivated. Please contact support.'
            })
        }

        //Validate Password
        const passwordIsValid = await user.validatePassword(password)
        if (!passwordIsValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalide Email or Password'
            })
        }

        const token = generateToken(user)

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                userType: user.userType,
                firstName: user.firstName,
                lastName: user.lastName,
                companyName: user.companyName
            }
        });

    } catch (error) {
        console.error('Login Error:', error)
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

//Get User Profile
//test needed
const getProfile = async (req, res) => {
    try {
        console.log('User ID from token:', req.user.id); // Add this line
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['passwordHash'] }
        })

        console.log('User found:', user); // Add this line

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not FounD'
            })
        }

        res.json({
            success: true,
            user
        })

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

//Update User Profile
//test needed
const updateProfile = async (req, res) => {
    try {
        const { firstName, lastName, phone, companyName, abn } = req.body;

        const user = await User.findByPk(req.user.id)
        if (!user){
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await user.update({
            firstName,
            lastName,
            phone,
            companyName,
            abn
        })

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                id: user.id,
                email: user.email,
                userType: user.userType,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                companyName: user.companyName,
                abn: user.abn
            }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export {
    register,
    login,
    getProfile,
    updateProfile
}