import { Product } from "../models/Product.js";
import mongoose from "mongoose";

// Get all products (public)
export const getAllProducts = async (req, res) => {
    try {
        const { search, category, sort, page = 1, limit = 10 } = req.query;
        
        let query = {};
        
        // Search functionality
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }
        
        // Category filter
        if (category) {
            query.category = category;
        }
        
        // Sorting
        let sortOption = {};
        if (sort === 'price_asc') sortOption = { price: 1 };
        else if (sort === 'price_desc') sortOption = { price: -1 };
        else if (sort === 'name_asc') sortOption = { name: 1 };
        else if (sort === 'name_desc') sortOption = { name: -1 };
        else sortOption = { createdAt: -1 }; // Default: newest first
        
        const skip = (page - 1) * limit;
        
        const products = await Product.find(query)
            .sort(sortOption)
            .limit(parseInt(limit))
            .skip(skip);
            
        const total = await Product.countDocuments(query);
        
        res.status(200).json({
            products,
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalProducts: total
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Get single product (public)
export const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Create product (admin only)
export const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, image } = req.body;
        
        if (!name || !price) {
            return res.status(400).json({ message: "Name and price are required" });
        }
        
        const newProduct = await Product.create({
            name,
            description,
            price,
            category,
            stock: stock || 0,
            image
        });
        
        res.status(201).json({ message: "Product created successfully", product: newProduct });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Update product (admin only)
export const updateProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, image } = req.body;

        if(!mongoose.Types.ObjectId.isValid(req.params.id)){
            return res.status(400).json({ message: "Invalid product ID" });
        }
        
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { name, description, price, category, stock, image },
            { new: true, runValidators: true }
        );
        
        res.status(200).json({ message: "Product updated successfully", product: updatedProduct });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Delete product (admin only)
export const deleteProduct = async (req, res) => {
    try {
        if(!mongoose.Types.ObjectId.isValid(req.params.id)){
            return res.status(400).json({ message: "Invalid product ID" });
        }
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        await Product.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Get distinct categories (public)
export const getCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.status(200).json({ categories });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Update inventory/stock (admin only)
export const updateStock = async (req, res) => {
    try {
        const { stock } = req.body;

        if (stock === undefined || stock < 0) {
            return res.status(400).json({ message: "Valid stock quantity is required" });
        }

        if(!mongoose.Types.ObjectId.isValid(req.params.id)){
            return res.status(400).json({ message: "Invalid product ID" });
        }
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { stock },
            { new: true }
        );

        res.status(200).json({ message: "Stock updated successfully", product: updatedProduct });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
