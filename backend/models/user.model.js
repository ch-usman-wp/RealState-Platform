import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
        unique: true,   
    },
    password: {
        type: String,
        required: [true, "Please provide a password"],
    },
    role: {
        type: String,
        enum: ["byer", "seller", "admin"],
        default: "byer",
    },
    phone: {
        type: String,
        required: [true, "Please provide a phone number"],
    },
    isBlocked: {
        type: Boolean,
        default: false,
    },
    address: {
        type: String,
        required: [true, "Please provide an address"],
    },
    isApproved: {
        type: Boolean,
        default: true,
    },
    
    isVarified: {
        type: Boolean,
        default: false,
    },
    verificationToken: {
        type: String,       
    },
    resetPasswordToken: {
        type: String,
    },
    resetPasswordExpire: {
        type: Date,
    },
  },

  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;