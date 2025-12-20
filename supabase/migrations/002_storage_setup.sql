/*
# Storage Bucket Setup for Issue Images

## Overview
Creates a storage bucket for issue images with appropriate security policies.

## Bucket Configuration
- **Name**: issue-images
- **Public**: true (images are publicly viewable for transparency)
- **File Size Limit**: 1MB per file
- **Allowed MIME Types**: image/jpeg, image/png, image/webp, image/gif

## Security Policies
- Anyone can view images (public read)
- Authenticated users can upload images
- Users can delete their own uploaded images
- Staff can delete any images

## File Naming Convention
- Format: {user_id}/{issue_id}/{timestamp}_{filename}
- Example: 123e4567-e89b-12d3-a456-426614174000/issue-abc/1234567890_photo.webp
*/

-- Create storage bucket for issue images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'issue-images',
  'issue-images',
  true,
  1048576, -- 1MB in bytes
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
) ON CONFLICT (id) DO NOTHING;

-- Policy: Anyone can view images (public read)
CREATE POLICY "Public image access" ON storage.objects
  FOR SELECT USING (bucket_id = 'issue-images');

-- Policy: Authenticated users can upload images
CREATE POLICY "Authenticated users can upload images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'issue-images' AND
    auth.role() = 'authenticated'
  );

-- Policy: Users can update their own images
CREATE POLICY "Users can update own images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'issue-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Policy: Users can delete their own images
CREATE POLICY "Users can delete own images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'issue-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Policy: Staff can delete any images
CREATE POLICY "Staff can delete any images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'issue-images' AND
    is_admin_or_staff(auth.uid())
  );
