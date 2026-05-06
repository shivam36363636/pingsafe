import { v2 as cloudinary } from 'cloudinary';
import config from '../config';

// Configure Cloudinary
if (config.cloudinary.cloudName) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
  });
}

/**
 * Upload an image to Cloudinary
 * @param base64Image - Base64 encoded image string
 * @param folder - Folder in Cloudinary to store the image
 * @returns URL of the uploaded image
 */
export async function uploadImage(
  base64Image: string,
  folder: string = 'pingsafe/evidence'
): Promise<string> {
  if (!config.cloudinary.cloudName) {
    console.log('📸 [STUB] Image upload — Cloudinary not configured');
    return `https://placeholder.pingsafe.app/evidence/${Date.now()}.jpg`;
  }

  try {
    const result = await cloudinary.uploader.upload(base64Image, {
      folder,
      resource_type: 'image',
      transformation: [
        { width: 1200, crop: 'limit' },
        { quality: 'auto' },
        { format: 'webp' },
      ],
    });

    return result.secure_url;
  } catch (error) {
    console.error('Image upload failed:', error);
    throw new Error('Failed to upload image');
  }
}

export default { uploadImage };
