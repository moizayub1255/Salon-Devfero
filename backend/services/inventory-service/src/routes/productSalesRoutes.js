import express from "express";
import productSalesController from "../controllers/productSalesController.js";

const router = express.Router();

// Record a product sale
router.post("/", productSalesController.createProductSale);

// Get all product sales (with optional time period filter)
router.get("/", productSalesController.getAllProductSales);

// Get product sales analytics
router.get("/analytics/data", productSalesController.getProductSalesAnalytics);

// Get sales for chart display
router.get("/chart/data", productSalesController.getSalesForChart);

export default router;
