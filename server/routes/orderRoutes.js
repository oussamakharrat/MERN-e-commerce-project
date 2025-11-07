import express from "express";
import {
    createPaymentIntent,
    placeOrder,
    getUserOrders,
    getUserOrder,
    getAllOrders,
    updateOrderStatus,
    getOrderStats,
    generateInvoice
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

// User routes (protected)
router.use(protect);

router.post("/create-payment-intent", createPaymentIntent);
router.post("/place", placeOrder);
router.get("/my-orders", getUserOrders);
router.get("/my-orders/:orderId", getUserOrder);
router.get("/my-orders/:orderId/invoice", generateInvoice);

// Admin routes (protected + admin)
router.get("/all", admin, getAllOrders);
router.patch("/:orderId/status", admin, updateOrderStatus);
router.get("/stats", admin, getOrderStats);

export default router;
