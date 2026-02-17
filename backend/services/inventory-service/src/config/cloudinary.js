import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload file to Cloudinary
 * @param {Buffer} fileBuffer - File buffer from multer
 * @param {string} fileName - Original file name
 * @returns {Promise<object>} - Cloudinary upload response with secure_url
 */
export const uploadToCloudinary = async (fileBuffer, fileName) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "salon/inventory",
        resource_type: "auto",
        public_id: `inventory-${Date.now()}-${Math.random()
          .toString(36)
          .substr(2, 9)}`,
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
};

/**
 * Delete file from Cloudinary
 * @param {string} publicId - Public ID of the resource in Cloudinary
 * @returns {Promise<object>} - Cloudinary delete response
 */
export const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error("Error deleting from Cloudinary:", error);
    throw error;
  }
};

/**
 * Extract public_id from secure_url
 * @param {string} secureUrl - Cloudinary secure URL
 * @returns {string} - Public ID
 */
export const extractPublicId = (secureUrl) => {
  if (!secureUrl) return null;
  try {
    const match = secureUrl.match(/\/([^\/]+)\/([^\/]+)$/);
    if (match) {
      return match[1] + "/" + match[2].split(".")[0];
    }
    return null;
  } catch (error) {
    console.error("Error extracting public ID:", error);
    return null;
  }
};

export default cloudinary;
