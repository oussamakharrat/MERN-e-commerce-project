import { User } from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerUser = async (req, res) => {
    const { name, email, password, address } = req.body;
    try {
        if(!name || !email || !password){
            return res.status(400).json({ message: "Name, email, and password are required." });
        }
        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(400).json({ message: "User already exists." });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({ name, email, password: hashedPassword, address });
        
        // Generate JWT token
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET || 'secret', {
            expiresIn: '30d'
        });
        
        return res.status(201).json({ 
            message: "User registered successfully", 
            user: newUser,
            token 
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        if(!email || !password){
            return res.status(400).json({ message: "Email and password are required." });
        }
        const user = await User.findOne({ email });
        if(!user){
            return res.status(400).json({ message: "User not found." });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(400).json({ message: "Invalid password." });
        }
        
        // Generate JWT token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', {
            expiresIn: '30d'
        });
        
        return res.status(200).json({ 
            message: "User logged in successfully", 
            user: user,
            token 
        });
    }
     catch (error) {
        return res.status(500).json({ sucess: false, err: error.message });
    }
}

export const logoutUser = async (req, res) => {
    req.session.destroy((err) => {
        if(err){
            return res.status(500).json({ message: "Server error", error: err.message });
        }
        return res.status(200).json({ message: "User logged out successfully" });
    });
}

// Get user profile
export const getUserProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const { name, email, address, profileImage, firstName, lastName, phone, city, state, zipCode, country } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Check if email is being changed and if it's already taken
        if (email && email !== user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ error: "Email already exists" });
            }
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { name, email, address, profileImage, firstName, lastName, phone, city, state, zipCode, country },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({ message: "Profile updated successfully", user: updatedUser });
    } catch (error) {
        res.status(500).json({ success: false, err: error.message });
    }
};

// Change password
export const changePassword = async (req, res) => {
    try {
        const userId = req.user._id;
        const { currentPassword, newPassword } = req.body;
        
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: "Current password and new password are required" });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        // Verify current password
        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            return res.status(400).json({ message: "Current password is incorrect" });
        }
        
        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedNewPassword = await bcrypt.hash(newPassword, salt);
        
        user.password = hashedNewPassword;
        await user.save();
        
        res.status(200).json({ message: "Password changed successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Admin: Get all users
export const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search } = req.query;
        
        let query = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        
        const skip = (page - 1) * limit;
        
        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);
            
        const total = await User.countDocuments(query);
        
        res.status(200).json({
            users,
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalUsers: total
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Admin: Get single user
export const getSingleUser = async (req, res) => {
    try {
        const { userId } = req.params;
        
        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Admin: Update user
export const updateUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { name, email, address, isAdmin } = req.body;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        // Check if email is being changed and if it's already taken
        if (email && email !== user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ message: "Email already exists" });
            }
        }
        
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { name, email, address, isAdmin },
            { new: true, runValidators: true }
        ).select('-password');
        
        res.status(200).json({ message: "User updated successfully", user: updatedUser });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Admin: Delete user
export const deleteUser = async (req, res) => {
    try {
        const { userId } = req.params;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        // Prevent admin from deleting themselves
        if (req.user._id.toString() === userId) {
            return res.status(400).json({ message: "Cannot delete your own account" });
        }
        
        await User.findByIdAndDelete(userId);
        
        res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};