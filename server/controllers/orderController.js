import { Order } from "../models/Order.js";
import { OrderItem } from "../models/OrderItem.js";
import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import stripe from "../config/stripe.js";
import PDFDocument from "pdfkit";

// Create payment intent
export const createPaymentIntent = async (req, res) => {
    try {
        const userId = req.user._id;

        // Get user's cart
        const cart = await Cart.findOne({ userId }).populate({
            path: 'items',
            populate: {
                path: 'product',
                select: 'name price stock'
            }
        });

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }

        // Calculate total
        let total = 0;
        for (const item of cart.items) {
            total += item.price * item.quantity;
        }

        // Convert to cents for Stripe
        const amount = Math.round(total * 100);

        // Note: Stripe will throw an error if the secret key is invalid

        // Create payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency: 'usd',
            metadata: {
                userId: userId.toString(),
                cartId: cart._id.toString()
            }
        });

        res.status(200).json({
            clientSecret: paymentIntent.client_secret,
            amount: total
        });
    } catch (error) {
        console.error('Stripe error:', error);
        res.status(500).json({ message: "Payment processing error", error: error.message });
    }
};

// Place order
export const placeOrder = async (req, res) => {
    try {
        const userId = req.user._id;
        const { address, paymentMethod } = req.body;
        
        // Get user's cart
        const cart = await Cart.findOne({ userId }).populate({
            path: 'items',
            populate: {
                path: 'product',
                select: 'name price stock'
            }
        });
        
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }
        
        // Validate stock and calculate total
        let total = 0;
        const orderItems = [];
        
        for (const item of cart.items) {
            const product = item.product;
            
            if (product.stock < item.quantity) {
                return res.status(400).json({ 
                    message: `Insufficient stock for ${product.name}` 
                });
            }
            
            // Update product stock
            await Product.findByIdAndUpdate(product._id, {
                stock: product.stock - item.quantity
            });
            
            total += item.price * item.quantity;
            orderItems.push(item._id);
        }
        
        // Create order
        const order = await Order.create({
            user: userId,
            orderItems,
            totalAmount: total,
            status: 'pending',
            address: address || req.user.address,
            paymentMethod
        });
        
        // Clear cart
        cart.items = [];
        await cart.save();
        
        // Return order with populated data
        const populatedOrder = await Order.findById(order._id).populate({
            path: 'orderItems',
            populate: {
                path: 'product',
                select: 'name price image'
            }
        }).populate('user', 'name email');
        
        res.status(201).json({ 
            message: "Order placed successfully", 
            order: populatedOrder 
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Get user's order history
export const getUserOrders = async (req, res) => {
    try {
        const userId = req.user._id;
        const { page = 1, limit = 10 } = req.query;
        
        const skip = (page - 1) * limit;
        
        const orders = await Order.find({ user: userId })
            .populate({
                path: 'orderItems',
                populate: {
                    path: 'product',
                    select: 'name price image'
                }
            })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);
            
        const total = await Order.countDocuments({ user: userId });
        
        res.status(200).json({
            orders,
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalOrders: total
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Get single order (user)
export const getUserOrder = async (req, res) => {
    try {
        const userId = req.user._id;
        const { orderId } = req.params;
        
        const order = await Order.findOne({ _id: orderId, user: userId })
            .populate({
                path: 'orderItems',
                populate: {
                    path: 'product',
                    select: 'name price image'
                }
            })
            .populate('user', 'name email');
            
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        
        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Get all orders (admin)
export const getAllOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        
        let query = {};
        if (status) {
            query.status = status;
        }
        
        const skip = (page - 1) * limit;
        
        const orders = await Order.find(query)
            .populate({
                path: 'orderItems',
                populate: {
                    path: 'product',
                    select: 'name price image'
                }
            })
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);
            
        const total = await Order.countDocuments(query);
        
        res.status(200).json({
            orders,
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalOrders: total
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Update order status (admin)
export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;
        
        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }
        
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        
        order.status = status;
        await order.save();
        
        const updatedOrder = await Order.findById(orderId)
            .populate({
                path: 'orderItems',
                populate: {
                    path: 'product',
                    select: 'name price image'
                }
            })
            .populate('user', 'name email');
        
        res.status(200).json({ 
            message: "Order status updated", 
            order: updatedOrder 
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Generate stylish invoice PDF
export const generateInvoice = async (req, res) => {
    try {
        console.log('Generating stylish invoice for orderId:', req.params.orderId)
        const userId = req.user._id;
        const { orderId } = req.params;

        const order = await Order.findOne({ _id: orderId, user: userId })
            .populate({
                path: 'orderItems',
                populate: {
                    path: 'product',
                    select: 'name price image'
                }
            })
            .populate('user', 'name email address');

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Create PDF document with custom settings
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50,
            bufferPages: true
        });

        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
            const pdfData = Buffer.concat(buffers);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=invoice-${order._id}.pdf`);
            res.send(pdfData);
        });

        // Color scheme
        const colors = {
            primary: '#1e40af',    // Blue-800
            secondary: '#64748b',  // Slate-500
            accent: '#f59e0b',     // Amber-500
            text: '#1f2937',       // Gray-800
            lightText: '#6b7280',  // Gray-500
            border: '#e5e7eb',     // Gray-200
            background: '#f9fafb'  // Gray-50
        };

        // Helper functions
        const drawLine = (y, color = colors.border) => {
            doc.strokeColor(color).lineWidth(0.5).moveTo(50, y).lineTo(545, y).stroke();
        };

        const formatCurrency = (amount) => `$${amount.toFixed(2)}`;

        // Header Section with Branding
        doc.rect(0, 0, 595, 120).fill(colors.primary);
        doc.fillColor('white').fontSize(28).font('Helvetica-Bold').text('E-COMMERCE', 50, 30);
        doc.fontSize(14).font('Helvetica').text('Premium Online Shopping Experience', 50, 65);
        doc.fontSize(10).text('www.ecommerce-platform.com | support@ecommerce-platform.com', 50, 85);

        // Invoice Title
        doc.fillColor(colors.primary).fontSize(24).font('Helvetica-Bold').text('INVOICE', 400, 40, { align: 'right' });

        // Invoice Details Box
        doc.rect(350, 70, 195, 80).fill(colors.background).stroke(colors.border);
        doc.fillColor(colors.text).fontSize(10).font('Helvetica-Bold');

        const invoiceNumber = `INV-${order._id.toString().slice(-8).toUpperCase()}`;
        const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        doc.text(`Invoice #: ${invoiceNumber}`, 360, 80);
        doc.text(`Order Date: ${orderDate}`, 360, 95);
        doc.text(`Due Date: ${dueDate}`, 360, 110);
        doc.text(`Status: ${order.status.toUpperCase()}`, 360, 125);

        doc.moveDown(2);

        // Billing & Shipping Information
        let yPos = 180;

        // Billing Information
        doc.fillColor(colors.primary).fontSize(14).font('Helvetica-Bold').text('BILL TO:', 50, yPos);
        doc.fillColor(colors.text).fontSize(12).font('Helvetica');
        doc.text(order.user?.name || 'Customer', 50, yPos + 20);
        doc.text(order.user?.email || '', 50, yPos + 35);
        if (order.address) {
            doc.text(order.address, 50, yPos + 50);
        }

        // Shipping Information
        doc.fillColor(colors.primary).fontSize(14).font('Helvetica-Bold').text('SHIP TO:', 350, yPos);
        doc.fillColor(colors.text).fontSize(12).font('Helvetica');
        doc.text(order.user?.name || 'Customer', 350, yPos + 20);
        doc.text(order.user?.email || '', 350, yPos + 35);
        if (order.address) {
            doc.text(order.address, 350, yPos + 50);
        }

        yPos += 100;
        drawLine(yPos);
        yPos += 20;

        // Order Items Table Header
        doc.fillColor(colors.primary).fontSize(12).font('Helvetica-Bold');
        doc.text('DESCRIPTION', 50, yPos);
        doc.text('QTY', 350, yPos, { align: 'center', width: 50 });
        doc.text('UNIT PRICE', 400, yPos, { align: 'right', width: 80 });
        doc.text('TOTAL', 490, yPos, { align: 'right', width: 55 });

        yPos += 15;
        drawLine(yPos);
        yPos += 10;

        // Order Items
        doc.fillColor(colors.text).fontSize(10).font('Helvetica');

        if (order.orderItems && order.orderItems.length > 0) {
            order.orderItems.forEach((item, index) => {
                const productName = item.product?.name || 'Product';
                const quantity = item.quantity || 0;
                const unitPrice = item.price || 0;
                const lineTotal = quantity * unitPrice;

                // Alternate row colors
                if (index % 2 === 0) {
                    doc.rect(50, yPos - 5, 495, 20).fill(colors.background);
                }

                doc.text(productName, 50, yPos, { width: 280 });
                doc.text(quantity.toString(), 350, yPos, { align: 'center', width: 50 });
                doc.text(formatCurrency(unitPrice), 400, yPos, { align: 'right', width: 80 });
                doc.text(formatCurrency(lineTotal), 490, yPos, { align: 'right', width: 55 });

                yPos += 20;
            });
        }

        yPos += 10;
        drawLine(yPos);
        yPos += 20;

        // Order Summary
        const subtotal = order.totalAmount || 0;
        const taxRate = 0.08; // 8% tax
        const taxAmount = subtotal * taxRate;
        const shipping = subtotal > 50 ? 0 : 9.99; // Free shipping over $50
        const grandTotal = subtotal + taxAmount + shipping;

        // Summary box
        doc.rect(350, yPos - 10, 195, 100).fill(colors.background).stroke(colors.border);

        doc.fillColor(colors.text).fontSize(10).font('Helvetica-Bold');
        doc.text('Subtotal:', 360, yPos);
        doc.text(formatCurrency(subtotal), 520, yPos, { align: 'right', width: 25 });

        doc.text(`Tax (${(taxRate * 100).toFixed(0)}%):`, 360, yPos + 15);
        doc.text(formatCurrency(taxAmount), 520, yPos + 15, { align: 'right', width: 25 });

        doc.text('Shipping:', 360, yPos + 30);
        doc.text(shipping === 0 ? 'FREE' : formatCurrency(shipping), 520, yPos + 30, { align: 'right', width: 25 });

        // Total line
        drawLine(yPos + 45);
        doc.fillColor(colors.primary).fontSize(12).font('Helvetica-Bold');
        doc.text('TOTAL:', 360, yPos + 55);
        doc.text(formatCurrency(grandTotal), 520, yPos + 55, { align: 'right', width: 25 });

        yPos += 120;

        // Payment Information
        doc.fillColor(colors.primary).fontSize(14).font('Helvetica-Bold').text('PAYMENT INFORMATION', 50, yPos);
        yPos += 20;

        doc.fillColor(colors.text).fontSize(10).font('Helvetica');
        doc.text(`Payment Method: ${order.paymentMethod || 'Credit Card'}`, 50, yPos);
        doc.text('Payment Status: Paid', 50, yPos + 15);
        doc.text('Payment Terms: Due within 30 days', 50, yPos + 30);

        // Footer
        const footerY = 750;
        drawLine(footerY);

        doc.fillColor(colors.lightText).fontSize(8).font('Helvetica');
        doc.text('Thank you for your business!', 50, footerY + 10);
        doc.text('Questions? Contact us at support@ecommerce-platform.com', 50, footerY + 20);
        doc.text(`Generated on ${new Date().toLocaleString()}`, 400, footerY + 10, { align: 'right' });
        doc.text('Invoice generated electronically', 400, footerY + 20, { align: 'right' });

        // Add page number
        doc.text('Page 1 of 1', 400, footerY + 30, { align: 'right' });

        doc.end();
    } catch (error) {
        console.error('Invoice generation error:', error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Get order statistics (admin)
export const getOrderStats = async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments();
        const pendingOrders = await Order.countDocuments({ status: 'pending' });
        const processingOrders = await Order.countDocuments({ status: 'processing' });
        const shippedOrders = await Order.countDocuments({ status: 'shipped' });
        const deliveredOrders = await Order.countDocuments({ status: 'delivered' });
        const cancelledOrders = await Order.countDocuments({ status: 'cancelled' });

        const totalRevenue = await Order.aggregate([
            { $match: { status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        res.status(200).json({
            totalOrders,
            pendingOrders,
            processingOrders,
            shippedOrders,
            deliveredOrders,
            cancelledOrders,
            totalRevenue: totalRevenue[0]?.total || 0
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
