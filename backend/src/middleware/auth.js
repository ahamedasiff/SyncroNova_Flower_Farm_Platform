import jwt from 'jsonwebtoken'

// Authenticate User (Retail or Wholesale)
const authenticate = async (req, res, next) => {
    try {
        // Support both Authorization: Bearer <token> and token header
        const token = req.headers.authorization?.split(' ')[1] || req.headers.token

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided. Authorization denied.'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = decoded // { id, email, userType }
        next()

    } catch (error) {
        console.error('Auth error:', error);

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token.'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired. Please login again.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error during authentication.'
        });
    }
}

// Check if user is Retail
const isRetail = (req, res, next) => {
    if (req.user.userType !== 'retail') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Retail users only.'
        });
    }
}

// Check if user is wholesale
const isWholesale = (req, res, next) => {
    if (req.user.userType !== 'wholesale') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Wholesale users only.'
        });
    }
}

// Optional Authentication - allows both authenticated and guest users
const optionalAuthenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] || req.headers.token

        if (!token) {
            // No token provided - treat as guest user
            req.user = null
            return next()
        }

        // Token provided - verify it
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            req.user = decoded // { id, email, userType }
        } catch (error) {
            // Invalid token - treat as guest user
            console.warn('Invalid token, treating as guest:', error.message);
            req.user = null
        }

        next()

    } catch (error) {
        console.error('Optional auth error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during authentication.'
        });
    }
}

export { authenticate, isRetail, isWholesale, optionalAuthenticate };