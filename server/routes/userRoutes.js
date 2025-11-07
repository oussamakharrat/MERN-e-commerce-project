import express from "express";
import { 
    registerUser, 
    loginUser, 
    logoutUser,
    getUserProfile,
    updateUserProfile,
    changePassword,
    getAllUsers,
    getSingleUser,
    updateUser,
    deleteUser
} from "../controllers/userController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);



// Protected user routes
router.use(protect);
router.get("/profile", getUserProfile);
router.put("/profile", updateUserProfile);
router.put("/change-password", changePassword);

// Admin routes (protected + admin)
router.get("/all", admin, getAllUsers);
router.get("/:userId", admin, getSingleUser);
router.put("/:userId", admin, updateUser);
router.delete("/:userId", admin, deleteUser);

export default router;