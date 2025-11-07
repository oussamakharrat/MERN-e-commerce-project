import { Cart } from "../models/Cart.js";
import { OrderItem } from "../models/OrderItem.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";

// Get user's cart
export const getCart = async (req, res) => {
    try {
        const userId = req.user._id;
        
        let cart = await Cart.findOne({ userId }).populate({
            path: 'items',
            populate: {
                path: 'product',
                select: 'name price image stock'
            }
        });
        
        if (!cart) {
            // Create new cart if doesn't exist
            cart = await Cart.create({ userId, items: [] });
        }
        
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Add item to cart
export const addToCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId, quantity = 1 } = req.body;
        
        if (!productId) {
            return res.status(400).json({ message: "Product ID is required" });
        }
        
        // Check if product exists and has stock
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        if (product.stock < quantity) {
            return res.status(400).json({ message: "Insufficient stock" });
        }
        
        // Get or create cart
        let cart = await Cart.findOne({ userId });
        if (!cart) {
            cart = await Cart.create({ userId, items: [] });
        }
        
        // Check if item already exists in cart
        const existingOrderItem = await OrderItem.findOne({
            product: productId,
            _id: { $in: cart.items }
        });
        
        if (existingOrderItem) {
            // Update quantity of existing item
            existingOrderItem.quantity += quantity;
            existingOrderItem.price = product.price;
            await existingOrderItem.save();
        } else {
            // Create new order item
            const newOrderItem = await OrderItem.create({
                product: productId,
                quantity,
                price: product.price
            });
            
            cart.items.push(newOrderItem._id);
            await cart.save();
        }
        
        // Populate cart with updated data
        const updatedCart = await Cart.findById(cart._id).populate({
            path: 'items',
            populate: {
                path: 'product',
                select: 'name price image stock'
            }
        });
        
        res.status(200).json({ message: "Item added to cart", cart: updatedCart });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Update cart item quantity
export const updateCartItem = async (req, res) => {
    try {
        const userId = req.user._id;
        const { itemId } = req.params;
        const { quantity } = req.body;
        
        if (!quantity || quantity < 1) {
            return res.status(400).json({ message: "Valid quantity is required" });
        }
        
        // Get user's cart
        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }
        
        // Check if item exists in cart
        if (!cart.items.includes(itemId)) {
            return res.status(404).json({ message: "Item not found in cart" });
        }
        
        // Update order item
        const orderItem = await OrderItem.findById(itemId);
        if (!orderItem) {
            return res.status(404).json({ message: "Order item not found" });
        }
        
        // Check stock availability
        const product = await Product.findById(orderItem.product);
        if (product.stock < quantity) {
            return res.status(400).json({ message: "Insufficient stock" });
        }
        
        orderItem.quantity = quantity;
        await orderItem.save();
        
        // Return updated cart
        const updatedCart = await Cart.findById(cart._id).populate({
            path: 'items',
            populate: {
                path: 'product',
                select: 'name price image stock'
            }
        });
        
        res.status(200).json({ message: "Cart item updated", cart: updatedCart });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Remove item from cart
export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const { itemId } = req.params;
        
        // Get user's cart
        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }
        
        // Remove item from cart
        cart.items = cart.items.filter(item => item.toString() !== itemId);
        await cart.save();
        
        // Delete the order item
        await OrderItem.findByIdAndDelete(itemId);
        
        // Return updated cart
        const updatedCart = await Cart.findById(cart._id).populate({
            path: 'items',
            populate: {
                path: 'product',
                select: 'name price image stock'
            }
        });
        
        res.status(200).json({ message: "Item removed from cart", cart: updatedCart });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Clear cart
export const clearCart = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }
        
        // Delete all order items in cart
        await OrderItem.deleteMany({ _id: { $in: cart.items } });
        
        // Clear cart items
        cart.items = [];
        await cart.save();
        
        res.status(200).json({ message: "Cart cleared successfully", cart });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
