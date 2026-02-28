/**
 * Storage utility for handling image uploads
 * Uploads images to Supabase Storage bucket: "posts"
 */

import { createClient } from '@/lib/supabaseClient';

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: { message: string };
}

/**
 * Allowed image file types
 */
const ALLOWED_MIMETYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const BUCKET_NAME = 'posts';

/**
 * Validate image file before upload
 * Checks file type, size, and basic integrity
 */
function validateImageFile(file: File): { valid: boolean; error?: string } {
  // Check file type
  if (!ALLOWED_MIMETYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.',
    };
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: 'File size exceeds 5MB limit.',
    };
  }

  // Check file size isn't zero
  if (file.size === 0) {
    return {
      valid: false,
      error: 'File is empty.',
    };
  }

  return { valid: true };
}

/**
 * Upload image to Supabase Storage
 * 
 * @param file - The image File object from input
 * @param userId - The user ID for organizing uploads (subdirectory)
 * @returns UploadResult with public URL on success
 */
export async function uploadImage(
  file: File,
  userId: string
): Promise<UploadResult> {
  try {
    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      return {
        success: false,
        error: { message: validation.error || 'Invalid file' },
      };
    }

    const supabase = createClient();

    // Generate unique filename
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9);
    const fileExtension = file.name.split('.').pop();
    const filename = `${userId}/${timestamp}-${random}.${fileExtension}`;

    // Upload file to storage
    const { data, error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filename, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return {
        success: false,
        error: { message: uploadError.message || 'Failed to upload image' },
      };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    if (!urlData.publicUrl) {
      return {
        success: false,
        error: { message: 'Failed to generate image URL' },
      };
    }

    return {
      success: true,
      url: urlData.publicUrl,
    };
  } catch (err) {
    console.error('Unexpected error uploading image:', err);
    const message = err instanceof Error ? err.message : 'An unexpected error occurred';
    return {
      success: false,
      error: { message },
    };
  }
}

/**
 * Delete image from storage
 * Only the uploader can delete their images
 */
export async function deleteImage(
  imagePath: string,
  userId: string
): Promise<{ success: boolean; error?: { message: string } }> {
  try {
    // Verify ownership (path should start with userId)
    if (!imagePath.startsWith(userId)) {
      return {
        success: false,
        error: { message: 'Unauthorized to delete this image' },
      };
    }

    const supabase = createClient();

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([imagePath]);

    if (error) {
      console.error('Delete error:', error);
      return {
        success: false,
        error: { message: error.message || 'Failed to delete image' },
      };
    }

    return { success: true };
  } catch (err) {
    console.error('Unexpected error deleting image:', err);
    const message = err instanceof Error ? err.message : 'An unexpected error occurred';
    return {
      success: false,
      error: { message },
    };
  }
}

/**
 * Get file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
