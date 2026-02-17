import ProductSale from "../models/ProductSale.js";

class ProductSalesController {
  // Create a product sale
  async createProductSale(req, res) {
    try {
      const {
        productId,
        productName,
        category,
        brand,
        quantity,
        price,
        customerId,
      } = req.body;

      if (!productId || !productName || !quantity || !price) {
        return res.status(400).json({
          success: false,
          message:
            "Missing required fields: productId, productName, quantity, price",
        });
      }

      const totalAmount = quantity * price;

      const newSale = new ProductSale({
        productId,
        productName,
        category,
        brand,
        quantity,
        price,
        totalAmount,
        customerId: customerId || "guest",
        saleDate: new Date(),
      });

      const savedSale = await newSale.save();

      res.status(201).json({
        success: true,
        message: "Product sale recorded successfully",
        data: savedSale,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get all product sales
  async getAllProductSales(req, res) {
    try {
      const { startDate, endDate, timePeriod } = req.query;
      let query = {};

      if (timePeriod) {
        const now = new Date();
        if (timePeriod === "day") {
          const yesterday = new Date(now);
          yesterday.setDate(now.getDate() - 1);
          query.saleDate = { $gte: yesterday };
        } else if (timePeriod === "month") {
          const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
          query.saleDate = { $gte: firstDay };
        } else if (timePeriod === "year") {
          const firstDay = new Date(now.getFullYear(), 0, 1);
          query.saleDate = { $gte: firstDay };
        }
      }

      if (startDate || endDate) {
        query.saleDate = {};
        if (startDate) query.saleDate.$gte = new Date(startDate);
        if (endDate) query.saleDate.$lte = new Date(endDate);
      }

      const sales = await ProductSale.find(query).sort({ saleDate: -1 });

      res.status(200).json({
        success: true,
        count: sales.length,
        data: sales,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get product sales analytics
  async getProductSalesAnalytics(req, res) {
    try {
      const { timePeriod } = req.query;
      let query = {};

      if (timePeriod) {
        const now = new Date();
        if (timePeriod === "day") {
          const yesterday = new Date(now);
          yesterday.setDate(now.getDate() - 1);
          query.saleDate = { $gte: yesterday };
        } else if (timePeriod === "month") {
          const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
          query.saleDate = { $gte: firstDay };
        } else if (timePeriod === "year") {
          const firstDay = new Date(now.getFullYear(), 0, 1);
          query.saleDate = { $gte: firstDay };
        }
      }

      const sales = await ProductSale.find(query);

      // Calculate total revenue
      const totalRevenue = sales.reduce(
        (sum, sale) => sum + sale.totalAmount,
        0,
      );

      // Group by product
      const byProduct = {};
      sales.forEach((sale) => {
        if (!byProduct[sale.productName]) {
          byProduct[sale.productName] = {
            productName: sale.productName,
            totalQuantity: 0,
            totalRevenue: 0,
            salesCount: 0,
          };
        }
        byProduct[sale.productName].totalQuantity += sale.quantity;
        byProduct[sale.productName].totalRevenue += sale.totalAmount;
        byProduct[sale.productName].salesCount += 1;
      });

      res.status(200).json({
        success: true,
        totalRevenue,
        totalSales: sales.length,
        byProduct: Object.values(byProduct),
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get sales for chart (returns data formatted for charts)
  async getSalesForChart(req, res) {
    try {
      const { timePeriod } = req.query;
      let query = {};

      if (timePeriod) {
        const now = new Date();
        if (timePeriod === "day") {
          const yesterday = new Date(now);
          yesterday.setDate(now.getDate() - 1);
          query.saleDate = { $gte: yesterday };
        } else if (timePeriod === "month") {
          const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
          query.saleDate = { $gte: firstDay };
        } else if (timePeriod === "year") {
          const firstDay = new Date(now.getFullYear(), 0, 1);
          query.saleDate = { $gte: firstDay };
        }
      }

      const sales = await ProductSale.find(query);
      const totalRetailRevenue = sales.reduce(
        (sum, sale) => sum + sale.totalAmount,
        0,
      );

      res.status(200).json({
        success: true,
        totalRetailRevenue: Math.round(totalRetailRevenue),
        totalSales: sales.length,
        data: sales,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default new ProductSalesController();
