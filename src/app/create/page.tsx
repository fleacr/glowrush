'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreatePostForm } from '@/features/posts/CreatePostForm';
import { createClient } from '@/lib/supabaseClient';

export default function CreatePage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const supabase = createClient();
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        setAuthError('Please log in to create a post');
        setTimeout(() => {
          router.push('/login?redirect=/create');
        }, 2000);
        return;
      }

      setUserId(user.id);
      setUserEmail(user.email || null);
    } catch (err) {
      console.error('Error checking auth:', err);
      setAuthError('Error checking authentication');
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
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Auth error state
  if (authError) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-8 text-center max-w-md">
          <p className="text-yellow-800 font-medium mb-4">{authError}</p>
          <p className="text-yellow-700 text-sm">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // No user
  if (!userId || !userEmail) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center max-w-md">
          <p className="text-red-700 font-medium">You must be logged in to create a post</p>
        </div>
      </div>
    );
  }

  // Create post form
  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <CreatePostForm userId={userId} userEmail={userEmail} />
    </div>
  );
}
