import jwt from "jsonwebtoken"

// User authentication middleware
const authUser = async (req, res, next) => {
    try {
        // Get token from headers
        const {token} = req.headers
                
        if (!token) {
            return res.json({success: false, message: 'Not authorized! Login Again..'})
        }

        const token_decode = jwt.verify(token, process.env.JWT_SECRET)
        
        // Fixed: Set userId on req object instead of req.body
        req.userId = token_decode.id
        next()
            
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

export default authUser;