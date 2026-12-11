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
// get public profile of user by id
export const getPublicProfile = async (req, res) => {
    try{
        const user = await User.findById(req.params.id).select("Name profile pic role createdat");
        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        } 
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

// Update user profile
export const updateProfile = async (req, res) => {
    try{
        const user = await User.findById(req.user._id);
        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        } 
        const { name, email, phone, address, removeProfilePic } = req.body;
        user.name = name || user.name;
        user.email = email || user.email;
        user.phone = phone || user.phone;
        user.address = address || user.address;
        user.removeProfilePic = profilepic || user.profilepic

        await user.save();
        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
       });
    }catch(error){
        res.status(500).json({
            success: false,
            message: `Error updating profile - , ${error.message}`
         })
    }
} 