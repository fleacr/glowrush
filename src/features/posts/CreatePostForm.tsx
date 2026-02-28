'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImageUpload } from '@/components/ImageUpload';
import { createPost } from '@/features/posts/postService';

interface CreatePostFormProps {
  userId: string;
  userEmail: string;
}

/**
 * CreatePostForm Component
 * Form for creating new beauty posts with image upload and caption
 */
export function CreatePostForm({ userId, userEmail }: CreatePostFormProps) {
  const router = useRouter();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleImageuploadSuccess = (url: string) => {
    setImageUrl(url);
    setError(null);
  };

  const handleImageUploadError = (errorMsg: string) => {
    setError(errorMsg);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!imageUrl) {
      setError('Please upload an image');
      return;
    }

    try {
      setSubmitting(true);

      // Create post
      const result = await createPost(userId, userEmail, {
        image_url: imageUrl,
        caption: caption.trim() || undefined,
      });

      if (result.post && !result.error) {
        setSuccess(true);
        setCaption('');
        setImageUrl(null);

        // Redirect to home after successful post
        setTimeout(() => {
          router.push('/');
        }, 1500);
      } else {
        setError(result.error?.message || 'Failed to create post. Please try again.');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Share a Beauty Post</h1>
        <p className="text-gray-600 mt-2">
          Upload a photo of your favorite beauty product and share your review with the community!
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          ✅ Post created successfully! Redirecting to home...
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Image Upload Section */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-900">
          Beauty Product Photo *
        </label>
        <ImageUpload
          userId={userId}
          onUploadSuccess={handleImageuploadSuccess}
          onUploadError={handleImageUploadError}
        />
        {imageUrl && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3">
            <p className="text-sm text-green-700">✅ Image uploaded successfully</p>
          </div>
        )}
      </div>

      {/* Caption Section */}
      <div className="space-y-3">
        <label htmlFor="caption" className="block text-sm font-medium text-gray-900">
          Product Review & Description (Optional)
        </label>
        <textarea
          id="caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Share your thoughts about this beauty product... What do you love about it? Who is it for? Any tips?"
          maxLength={500}
          disabled={submitting}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all resize-none"
          rows={6}
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-600">
            Write a helpful review to get more engagement!
          </p>
          <p className="text-xs text-gray-500">
            {caption.length}/500
          </p>
        </div>
      </div>

      {/* Info Box */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <h3 className="text-sm font-medium text-blue-900 mb-2">💡 Tips for Great Posts</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>✨ Clear, well-lit photos get more engagement</li>
          <li>💬 Include product name and brand in your review</li>
          <li>⭐ Share your honest opinion and tips</li>
          <li>🎯 Tell others who this product is best for</li>
        </ul>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!imageUrl || submitting || success}
        className="w-full px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold rounded-lg hover:from-pink-600 hover:to-rose-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
      >
        {submitting ? 'Posting...' : success ? 'Post Created! ✅' : 'Post to Feed'}
      </button>

      {/* Help Text */}
      <p className="text-xs text-center text-gray-600">
        * Required field
      </p>
    </form>
  );
}
