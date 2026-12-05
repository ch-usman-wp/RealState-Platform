import User from '../models/user.model.js';

export const getProfile = async (req, res) => {
    try{
        const user = await User.findById(req.user._id).select("-password");
       res.status(200).json({
            success: true,
            user 
       });
    }catch(error){
        res.status(500).json({
            success: false,
            message: `user not found - , ${error.message}`
         })
    }
}