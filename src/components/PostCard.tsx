'use client';

import { PostWithUser } from '@/types/database';
import Image from 'next/image';
import Link from 'next/link';

interface PostCardProps {
  post: PostWithUser;
}

/**
 * PostCard Component
 * Displays a beautiful card for a single beauty post
 * Shows user info, image, caption, and creation date
 */
export function PostCard({ post }: PostCardProps) {
  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const timeAgo = getTimeAgo(post.created_at);

  return (
    <article className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Header with user info */}
      <div className="border-b border-gray-100 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between">
          <Link 
            href={`/profile/${post.user_id}`}
            className="hover:underline group"
          >
            <div className="group-hover:text-pink-600 transition-colors">
              <p className="text-sm font-medium text-gray-900">{post.user_email}</p>
              <p className="text-xs text-gray-600">Beauty Review</p>
            </div>
          </Link>
          <span className="text-xs font-medium text-gray-500">{timeAgo}</span>
        </div>
      </div>

      {/* Image Container */}
      <div className="relative w-full overflow-hidden bg-gray-100" style={{ aspectRatio: '4/3' }}>
        <Image
          src={post.image_url}
          alt="Beauty product post"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={false}
        />
      </div>

      {/* Caption and Content */}
      <div className="space-y-3 px-4 py-4 sm:px-6">
        {post.caption && (
          <>
            <p className="text-sm text-gray-700 leading-relaxed line-clamp-3">
              {post.caption}
            </p>
            {post.caption.length > 150 && (
              <button className="text-xs font-medium text-pink-600 hover:text-pink-700 transition-colors">
                Read more
              </button>
            )}
          </>
        )}

        {!post.caption && (
          <p className="text-sm text-gray-500 italic">No description provided</p>
        )}
      </div>

      {/* Footer with date and link */}
      <div className="border-t border-gray-100 bg-gray-50 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-600">
            Posted on {formattedDate}
          </p>
          <Link
            href={`/profile/${post.user_id}`}
            className="text-xs font-medium text-pink-600 hover:text-pink-700 transition-colors"
          >
            View profile →
          </Link>
        </div>
      </div>
    </article>
  );
}

/**
 * Utility function to format time ago (e.g., "2 hours ago")
 */
function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const secondsAgo = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (secondsAgo < 60) return 'Just now';
  if (secondsAgo < 3600) return `${Math.floor(secondsAgo / 60)}m ago`;
  if (secondsAgo < 86400) return `${Math.floor(secondsAgo / 3600)}h ago`;
  if (secondsAgo < 604800) return `${Math.floor(secondsAgo / 86400)}d ago`;
  return `${Math.floor(secondsAgo / 604800)}w ago`;
}
