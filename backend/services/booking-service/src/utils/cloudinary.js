import cloudinary from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Configure Cloudinary with environment variables
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a file to Cloudinary
 * @param {Buffer|String} fileData - File data (buffer or data URI)
 * @param {String} folderPath - Folder path in Cloudinary (e.g., 'saloon/services')
 * @param {String} fileName - Name for the file (without extension)
 * @returns {Object} - { url, publicId }
 */
export const uploadToCloudinary = async (
  fileData,
  folderPath = "saloon/services",
  fileName = "service"
) => {
  try {
    const result = await cloudinary.v2.uploader.upload(fileData, {
      folder: folderPath,
      public_id: fileName,
      resource_type: "auto",
      overwrite: true,
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw new Error("Failed to upload image to Cloudinary");
  }
};

/**
 * Delete a file from Cloudinary
 * @param {String} publicId - Public ID of the file to delete
 * @returns {Promise}
 */
export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.v2.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    // Don't throw, just log the error
  }
};

export default cloudinary.v2;
