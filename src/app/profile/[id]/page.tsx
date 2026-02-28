'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PostCard } from '@/components/PostCard';
import { fetchUserProfileWithPosts, formatProfileDate, countUserPosts } from '@/features/profile/profileService';
import { UserProfile, Post } from '@/types/database';

export default function UserProfilePage() {
  const params = useParams();
  const userId = params.id as string;

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [postCount, setPostCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const { profile: profileData, posts: postsData, error: fetchError } = 
        await fetchUserProfileWithPosts(userId);

      if (fetchError) {
        setError('Failed to load profile. Please try again later.');
        return;
      }

      if (!profileData) {
        setError('User profile not found.');
        return;
      }

      setProfile(profileData);
      setPosts(postsData);
      setPostCount(postsData.length);
    } catch (err) {
      console.error('Error loading profile:', err);
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-pink-500" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-red-700 font-medium mb-4">{error}</p>
          <button
            onClick={loadProfile}
            className="text-sm font-medium text-red-600 hover:text-red-700 underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="text-center">
          <p className="text-gray-600">User profile not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col items-center space-y-4 text-center sm:flex-row sm:space-y-0 sm:space-x-6 sm:text-left">
          {/* Avatar */}
          <div className="flex flex-col items-center space-y-3 sm:flex-row sm:space-y-0 sm:space-x-6">
            <div className="h-24 w-24 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white text-3xl">
              💄
            </div>

            {/* Profile Info */}
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-gray-900">
                {profile.email}
              </h1>
              <p className="text-gray-600">
                Joined {formatProfileDate(profile.created_at)}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2">
          <div className="text-center sm:text-left">
            <p className="text-3xl font-bold text-pink-600">{postCount}</p>
            <p className="text-sm text-gray-600">
              {postCount === 1 ? 'Post' : 'Posts'}
            </p>
          </div>
          <div className="text-center sm:text-left">
            <p className="text-3xl font-bold text-rose-600">0</p>
            <p className="text-sm text-gray-600">Followers</p>
          </div>
        </div>
      </div>

      {/* Posts Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {profile.email}'s Posts
          </h2>
          {postCount > 0 && (
            <span className="text-sm text-gray-600">{postCount} posts</span>
          )}
        </div>

        {posts.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
            <div className="text-4xl mb-3">🖼️</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No posts yet
            </h3>
            <p className="text-gray-600">
              This user hasn't shared any beauty posts yet
            </p>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={{
                  ...post,
                  user_email: profile.email,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
