# Supabase Storage Setup Guide

This guide will help you set up Supabase Storage for image uploads in BeautyNest.

## Prerequisites

- A Supabase account (https://supabase.com/)
- A Supabase project already created
- Environment variables configured (see `SUPABASE_SETUP.md`)

## Step 1: Create the "posts" Storage Bucket

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click on **Storage** in the left sidebar
4. Click **Create a new bucket**

## Step 2: Configure Bucket Settings

Fill in the following details:

- **Name:** `posts` (exactly as shown)
- **Public bucket:** Toggle **ON** ✅
  - This allows uploaded images to be publicly accessible via URL
  - Required for displaying images in the feed
- **File size limit:** Set to **5 MB**

Click **Create bucket**

## Step 3: Set Bucket Policies

After creating the bucket, you need to set up policies for read/write access.

### Allow Public Read Access

1. In the Storage section, find your `posts` bucket
2. Click on it to open bucket details
3. Go to the **Policies** tab
4. Click **Create policy** → **For queries only**
5. Choose: Anyone can query
6. Set the policy rule to allow SELECT for all

```sql
-- This is created automatically if you set the bucket to "public"
CREATE POLICY "Public read access" ON storage.objects
  FOR SELECT USING (bucket_id = 'posts');
```

### Allow Authenticated Users to Upload

1. Click **Create policy** → **For mutations only** (INSERT)
2. Choose: Authenticated users can insert
3. Set the policy to allow authenticated users to INSERT

```sql
CREATE POLICY "Users can insert their own files" ON storage.objects
  FOR INSERT 
  WITH CHECK (bucket_id = 'posts' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### Allow Users to Delete Their Own Files

1. Click **Create policy** → **For mutations only** (DELETE)
2. Choose: Authenticated users can delete
3. Set the policy to allow deletion of own files

```sql
CREATE POLICY "Users can delete their own files" ON storage.objects
  FOR DELETE 
  USING (bucket_id = 'posts' AND auth.uid()::text = (storage.foldername(name))[1]);
```

## Step 4: Verify Storage Setup

Test that your storage is working:

1. Go to your Supabase Dashboard
2. Navigate to **Storage** → **posts**
3. You should see an empty bucket ready for uploads

## Understanding the Upload Flow

### File Organization
- Files are stored in subdirectories by user ID
- Path format: `{userId}/{timestamp}-{random}.{extension}`
- Example: `550e8400-e29b-41d4-a716-446655440000/1676854123456-abc1234.jpg`

### Size Limits
- Maximum file size: **5 MB** per image
- Supported formats: **JPEG, PNG, WebP, GIF**

### Public URL Format
```
https://your-project.supabase.co/storage/v1/object/public/posts/{userId}/{timestamp}-{random}.jpg
```

## Upload Code Example

The app uses the `uploadImage()` function from `src/features/storage/storageService.ts`:

```typescript
import { uploadImage } from '@/features/storage/storageService';

// In a Client Component
const result = await uploadImage(file, userId);

if (result.success) {
  console.log('Image uploaded:', result.url);
  // Save URL to database
} else {
  console.error('Upload failed:', result.error?.message);
}
```

## ImageUpload Component

The `<ImageUpload />` component handles:
- File selection via file input
- Real-time image preview
- Upload progress tracking
- Error handling
- File validation (type, size, etc.)

Usage:
```tsx
<ImageUpload
  userId={userId}
  onUploadSuccess={(url) => {
    // Handle successful upload
    setImageUrl(url);
  }}
  onUploadError={(error) => {
    // Handle error
    console.error(error);
  }}
/>
```

## Security Considerations

✅ **What's Secure:**
- Only authenticated users can upload
- Users can only delete their own files
- File type validation on client and server
- File size limits enforced
- Files stored in user subdirectories

⚠️ **IMPORTANT:**
- Don't store sensitive metadata in files
- Validate file content on server side in production
- Implement virus scanning for production use
- Consider CloudFlare or CDN for image optimization

## CORS Configuration (for localhost development)

If you get CORS errors during development:

1. Go to **Settings** → **API** in Supabase Dashboard
2. Scroll to **CORS Configuration**
3. Under **Site URL**, add: `http://localhost:3000`
4. Click **Update**

For production, add your Vercel deployment URL:
```
https://yourdomain.vercel.app
```

## Troubleshooting

### "Bucket not found" error
- Verify bucket name is exactly `posts` (lowercase)
- Make sure bucket was created successfully
- Check that you're using correct project

### "Unauthorized" error
- Check storage bucket is set to public
- Verify RLS policies are correctly set
- Ensure user is authenticated before uploading

### Images not loading in feed
- Check that bucket is public
- Verify image URL is correct format
- Check browser console for CORS errors
- Add localhost to CORS if in development

### File size too large
- Maximum size is 5 MB
- Compress images before upload
- Consider client-side image optimization

## Next Steps

Once storage is set up:
1. Update navbar to show profile/logout for authenticated users
2. Create a post creation page with image upload
3. Link Posts to User profiles
4. Add image optimization with Next.js Image component
