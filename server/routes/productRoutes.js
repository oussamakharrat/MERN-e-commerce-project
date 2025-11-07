import express from "express";
import {
    getAllProducts,
    getProduct,
    getCategories,
    createProduct,
    updateProduct,
    deleteProduct,
    updateStock
} from "../controllers/productController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.get("/", getAllProducts);
router.get("/categories", getCategories);
router.get("/:id", getProduct);

// Admin routes (protected)
router.post("/", protect, admin, createProduct);
router.put("/:id", protect, admin, updateProduct);
router.delete("/:id", protect, admin, deleteProduct);
router.patch("/:id/stock", protect, admin, updateStock);

export default router;
