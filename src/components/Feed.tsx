'use client';

import { PostCard } from '@/components/PostCard';
import { fetchFeedPosts } from '@/features/posts/postService';
import { PostWithUser } from '@/types/database';
import { useEffect, useState } from 'react';

/**
 * Feed Component
 * Displays a vertical feed of all beauty posts from all users
 * Posts are sorted by most recent first
 */
export function Feed() {
  const [posts, setPosts] = useState<PostWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const { posts: fetchedPosts, error: fetchError } = await fetchFeedPosts(50);

      if (fetchError) {
        setError('Failed to load posts. Please try again later.');
        return;
      }

      setPosts(fetchedPosts);
    } catch (err) {
      console.error('Error loading posts:', err);
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-pink-500" />
          <p className="text-gray-600">Loading posts...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center text-red-700">
        <p className="font-medium">{error}</p>
        <button
          onClick={loadPosts}
          className="mt-2 text-sm font-medium text-red-600 hover:text-red-700 underline"
        >
          Try again
        </button>
      </div>
    );
  }

  // Empty state
  if (posts.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
        <div className="text-4xl mb-3">📸</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h2>
        <p className="text-gray-600">
          Be the first to share your favorite beauty products and reviews!
        </p>
      </div>
    );
  }

  // Posts feed
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Recent Posts</h1>
        <p className="text-sm text-gray-600">{posts.length} posts</p>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
