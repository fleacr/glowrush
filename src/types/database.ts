/**
 * Database type definitions for BeautyNest
 * These types represent tables in Supabase database
 */

/**
 * User profile information
 * Extended user data beyond Supabase Auth
 * 
 * Database Table: profiles
 * - id: UUID (Primary Key, references auth.users.id)
 * - email: TEXT (Unique)
 * - created_at: TIMESTAMP WITH TIME ZONE
 * - updated_at: TIMESTAMP WITH TIME ZONE
 */
export interface UserProfile {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

/**
 * Beauty product post created by a user
 * Contains image URL, caption, and metadata
 * 
 * Database Table: posts
 * - id: UUID (Primary Key, auto-generated)
 * - user_id: UUID (Foreign Key references auth.users.id)
 * - image_url: TEXT (Public URL to image in storage)
 * - caption: TEXT (Optional description/review)
 * - created_at: TIMESTAMP WITH TIME ZONE
 * - updated_at: TIMESTAMP WITH TIME ZONE
 * 
 * Indexes:
 * - posts(user_id) - for fetching user's posts
 * - posts(created_at DESC) - for feeds sorted by newest
 */
export interface Post {
  id: string;
  user_id: string;
  image_url: string;
  caption: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Post with extended user information
 * Used for displaying posts in the feed with user details
 */
export interface PostWithUser extends Post {
  user_email: string;
}

/**
 * Post insert request (what the client sends)
 */
export interface PostInsert {
  image_url: string;
  caption?: string;
}

/**
 * Authentication response from Supabase
 */
export interface AuthResponse {
  email: string;
  id: string;
  user_metadata?: Record<string, unknown>;
}

/**
 * Session information
 */
export interface Session {
  user: AuthResponse | null;
  access_token: string | null;
}
