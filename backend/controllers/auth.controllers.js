import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import sendEmail from '../utilities/sendEmail.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';




// Register

export const registerUser = async (req, res) => {
    try {
        const { name, email, password, role, phone, address } = req.body;
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const verificationToken = Math.floor(100000 + Math.random() * 900000).toString();
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            phone,
            address,
            isApproved: role === 'seller' ? false : true,
            verificationToken
        });

        try {
            await sendEmail({
                to: user.email,
                subject: 'Email Verification',
                html: `<p>Your verification code is <strong>${user.verificationToken}</strong></p>`
            });
        } catch (emailError) {
            console.error('Error sending verification email:', emailError);
            return res.status(502).json({
                message: 'Account created, but the verification email could not be sent',
                success: false
            });
        }

        return res.status(201).json({
            message: 'User registered successfully. Please check your email for the verification code.',
            user: {
                email: user.email,
                role: user.role
            },
            success: true
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error registering user',
            error: error.message
        });
    }
};

// login 


export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "User does not exist"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }

        if (user.isBlocked) {
            return res.status(403).json({
                message: "User is blocked"
            });
        }

        if (!user.isApproved) {
            return res.status(403).json({
                message: "User is not approved"
            });
        }

        if (!user.isVarified) {
            return res.status(403).json({
                message: "User is not verified"
            });
        }

        // Generate JWT Token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // Remove password from response
        const userResponse = user.toObject();
        delete userResponse.password;

        return res.status(200).json({
            success: true,
            message: "User logged in successfully",
            token,
            user: userResponse
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            message: "Error logging in user",
            error: error.message
        });
    }
};


// profile user  

export const getMe = async (req, res) => {
    try{
        const user = await User.findById(req.user.id).select('-password');
        if(!user){
            return res.status(404).json({message: "User not found"});
        }
        res.status(200).json({message: "User profile fetched successfully", user});
    }
    catch (error) {
        res.status(500).json({message: "Error fetching user profile", error});
    }
}

// verify email 

export const verifyEmail = async (req, res) => {
    try{
        const { email, code } = req.body;
        if(!email || !code){
            return res.status(400).json({message: "Please provide email and verification code"});
        }
        const user = await User.findOne({ email });
        if(!user){
            return res.status(404).json({message: "User not found"});
        }
        if(user.isVarified){
            return res.status(400).json({message: "User is already verified"});
        }
        if(user.verificationToken !== code){
            return res.status(400).json({message: "Invalid verification code"});
        }
        user.isVarified = true;
        user.verificationToken = undefined;
        await user.save();
        res.status(200).json({message: "Email verified successfully", user});
    }
    catch (error) {
        res.status(500).json({message: "Error verifying email", 
            error, 
            success : false
        });
    }
}

// forgot password 

// Forgot Password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "No user found with that email address" });
        }

        const resetToken = crypto.randomBytes(20).toString("hex");
        const resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 mins

        user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
        user.resetPasswordExpire = resetPasswordExpire;
        await user.save();

        const clientUrl = "http://localhost:5173";
        const resetUrl = `${clientUrl}/reset-password/${resetToken}`;
        const message = `
            <h2>Password Reset Request</h2>
            <p>You requested a password reset. Please click on the link below to reset your password:</p>
            <a href="${resetUrl}" clicktracking="off">${resetUrl}</a>
            <p>This link will expire in 15 minutes.</p>
        `;

        try {
            await sendEmail({
                email: user.email,
                subject: "Password Reset - Real Estate Platform",
                message,
            });
            res.status(200).json({ message: "Password reset email sent", success: true });
        } catch (error) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();
            return res.status(500).json({ message: "Could not send email", success: false });
        }
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        const resetpasswordToken = crypto.createHash("sha256").update(token).digest("hex");
        const user = await User.findOne({
            resetpasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired password reset token", success: false });
        }

        user.password = await bcrypt.hash(password, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.status(200).json({ 
            message: "Password reset",
            success: true });
    } catch (err) {
        res.status(500).json({ message: err.message, success: false });
    }
};