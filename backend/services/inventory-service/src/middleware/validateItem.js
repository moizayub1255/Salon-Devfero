import multer from "multer";

// Configure multer for file uploads
const storage = multer.memoryStorage();
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit (increased from 5MB)
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
  },
});

// Validation middleware for creating/updating items
export const validateItem = (req, res, next) => {
  const {
    name,
    category,
    brand,
    quantity,
    unit,
    reorderLevel,
    pricePerUnit,
    supplier,
  } = req.body;

  const errors = [];

  if (!name || name.trim().length === 0) errors.push("Name is required");
  if (!category || category.trim().length === 0)
    errors.push("Category is required");
  if (!brand || brand.trim().length === 0) errors.push("Brand is required");
  if (quantity === undefined || quantity === null)
    errors.push("Quantity is required");
  if (!unit || unit.trim().length === 0) errors.push("Unit is required");
  if (reorderLevel === undefined || reorderLevel === null)
    errors.push("Reorder level is required");
  if (pricePerUnit === undefined || pricePerUnit === null)
    errors.push("Price per unit is required");
  if (!supplier || supplier.trim().length === 0)
    errors.push("Supplier is required");

  if (quantity < 0) errors.push("Quantity cannot be negative");
  if (reorderLevel < 0) errors.push("Reorder level cannot be negative");
  if (pricePerUnit < 0) errors.push("Price per unit cannot be negative");

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  next();
};

// Validation for restock operation
export const validateRestock = (req, res, next) => {
  const { addedQuantity, supplier } = req.body;

  const errors = [];

  if (!addedQuantity || addedQuantity <= 0) {
    errors.push("Added quantity must be a positive number");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Restock validation failed",
      errors: errors,
    });
  }

  next();
};
