/**
 * Post management service
 * Handles fetching, creating, and managing posts from Supabase
 */

import { createClient } from '@/lib/supabaseClient';
import { Post, PostWithUser, PostInsert } from '@/types/database';

/**
 * Fetch all posts from the feed with user information
 * Returns posts sorted by most recent first
 */
export async function fetchFeedPosts(limit: number = 20): Promise<{ posts: PostWithUser[]; error: any }> {
  try {
    const supabase = createClient();

    // Fetch posts without join to avoid relationship errors
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching posts:', error);
      return { posts: [], error };
    }

    // Transform data - user_email should already be in posts table
    const postsWithUser = (data || []).map((post: any) => ({
      id: post.id,
      user_id: post.user_id,
      image_url: post.image_url,
      caption: post.caption,
      created_at: post.created_at,
      updated_at: post.updated_at,
      user_email: post.user_email || 'Anonymous',
    }));

    return { posts: postsWithUser, error: null };
  } catch (err) {
    console.error('Unexpected error fetching posts:', err);
    return { posts: [], error: err };
  }
}

/**
 * Fetch posts by a specific user
 */
export async function fetchUserPosts(userId: string): Promise<{ posts: Post[]; error: any }> {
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
 * Create a new post
 * Requires authenticated user
 */
export async function createPost(
  userId: string,
  userEmail: string,
  postData: PostInsert
): Promise<{ post: Post | null; error: any }> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('posts')
      .insert([
        {
          user_id: userId,
          image_url: postData.image_url,
          caption: postData.caption || null,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating post:', error);
      return { post: null, error };
    }

    return { post: data, error: null };
  } catch (err) {
    console.error('Unexpected error creating post:', err);
    return { post: null, error: err };
  }
}

/**
 * Delete a post (only by owner)
 */
export async function deletePost(postId: string, userId: string): Promise<{ success: boolean; error: any }> {
  try {
    const supabase = createClient();

    // Verify ownership before deleting
    const { data: post, error: fetchError } = await supabase
      .from('posts')
      .select('user_id')
      .eq('id', postId)
      .single();

    if (fetchError || post.user_id !== userId) {
      return { success: false, error: { message: 'Unauthorized to delete this post' } };
    }

    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting post:', error);
      return { success: false, error };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Unexpected error deleting post:', err);
    return { success: false, error: err };
  }
}
