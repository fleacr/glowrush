/**
 * User profile service
 * Handles fetching and managing user profiles and their posts
 */

import { createClient } from '@/lib/supabaseClient';
import { UserProfile, Post, PostWithUser } from '@/types/database';

/**
 * Fetch a user's profile by user ID
 */
export async function fetchUserProfile(userId: string): Promise<{ 
  profile: UserProfile | null; 
  error: any 
}> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
      return { profile: null, error };
    }

    return { profile: data as UserProfile, error: null };
  } catch (err) {
    console.error('Unexpected error fetching profile:', err);
    return { profile: null, error: err };
  }
}

/**
 * Fetch all posts created by a specific user
 */
export async function fetchUserProfilePosts(userId: string): Promise<{ 
  posts: Post[]; 
  error: any 
}> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user posts:', error);
      return { posts: [], error };
    }

    return { posts: data || [], error: null };
  } catch (err) {
    console.error('Unexpected error fetching user posts:', err);
    return { posts: [], error: err };
  }
}

/**
 * Fetch user profile with their posts
 * Returns combined profile and posts data
 */
export async function fetchUserProfileWithPosts(userId: string): Promise<{ 
  profile: UserProfile | null;
  posts: Post[];
  error: any 
}> {
  try {
    const profileResult = await fetchUserProfile(userId);
    const postsResult = await fetchUserProfilePosts(userId);

    return {
      profile: profileResult.profile,
      posts: postsResult.posts,
      error: profileResult.error || postsResult.error,
    };
  } catch (err) {
    console.error('Unexpected error fetching profile with posts:', err);
    return { profile: null, posts: [], error: err };
  }
}

/**
 * Get current user's profile
 * Requires authenticated user
 */
export async function getCurrentUserProfile() {
  try {
    const supabase = createClient();

    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return { profile: null, error: userError || { message: 'No authenticated user' } };
    }

    return await fetchUserProfile(user.id);
  } catch (err) {
    console.error('Error getting current user profile:', err);
    return { profile: null, error: err };
  }
}

/**
 * Check if a user ID matches the current authenticated user
 * Useful for showing edit button on own profile
 */
export async function isOwnProfile(userId: string): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) return false;
    return user.id === userId;
  } catch (err) {
    console.error('Error checking profile ownership:', err);
    return false;
  }
}

/**
 * Count total posts by a user
 */
export async function countUserPosts(userId: string): Promise<{ 
  count: number; 
  error: any 
}> {
  try {
    const supabase = createClient();

    const { count, error } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) {
      return { count: 0, error };
    }

    return { count: count || 0, error: null };
  } catch (err) {
    console.error('Error counting user posts:', err);
    return { count: 0, error: err };
  }
}

/**
 * Format profile creation date
 */
export function formatProfileDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
