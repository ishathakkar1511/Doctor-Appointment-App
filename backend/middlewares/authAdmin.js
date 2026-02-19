// middleware for checking: if login token is there then it will allow to add doctors.

import jwt from "jsonwebtoken"


// admin authentication missleware

const authAdmin = async (req,res,next) => {
    
    try {

        // logic to verify the token

        const {atoken} = req.headers
        if (!atoken) {
            return res.json({success:false,message:'Not authorized! Login Again..'})
        }

        const token_decode = jwt.verify(atoken,process.env.JWT_SECRET)

        if (token_decode !== process.env.ADMIN_EMAIL + process.env.ADMIN_PASSWORD) {
            
            return res.json({success:false,message:'Not authorized! Login Again..'})

        } 

        next()
        
    } catch (error) {

        console.error(error);
        res.json({ success: false, message: error.message });
        
    }
    
    
}

export default authAdmin;
