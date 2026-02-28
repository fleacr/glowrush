'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export function Navbar() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    checkAuth();
    const supabase = createClient();
    
    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setIsAuthenticated(true);
          setUserId(session.user.id);
          setUserEmail(session.user.email || null);
        } else {
          setIsAuthenticated(false);
          setUserId(null);
          setUserEmail(null);
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const checkAuth = async () => {
    try {
      const supabase = createClient();
      const { data: { user }, error } = await supabase.auth.getUser();

      if (user && !error) {
        setIsAuthenticated(true);
        setUserId(user.id);
        setUserEmail(user.email || null);
      }
    } catch (err) {
      console.error('Error checking auth:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setIsAuthenticated(false);
      setUserId(null);
      setUserEmail(null);
      setShowMenu(false);
      router.push('/');
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-pink-500 to-rose-600" />
          <span className="text-xl font-bold text-gray-900">BeautyNest</span>
        </Link>

        {/* Auth Buttons / User Menu */}
        <div className="flex items-center space-x-4 relative">
          {isLoading ? (
            <div className="h-10 w-20 bg-gray-200 rounded animate-pulse" />
          ) : isAuthenticated && userId ? (
            <>
              {/* Create Button */}
              <Link
                href="/create"
                className="rounded-lg bg-gradient-to-r from-pink-500 to-rose-600 px-4 py-2 text-sm font-medium text-white hover:from-pink-600 hover:to-rose-700 transition-all duration-200"
              >
                ✨ Create
              </Link>

              {/* User Menu Button */}
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center space-x-2 rounded-lg hover:bg-gray-100 px-3 py-2 transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-pink-500 to-rose-600" />
                <span className="text-sm font-medium text-gray-900 max-w-xs truncate">
                  {userEmail}
                </span>
              </button>

              {/* Dropdown Menu */}
              {showMenu && (
                <div className="absolute right-0 top-14 w-48 rounded-lg border border-gray-200 bg-white shadow-lg">
                  <Link
                    href={`/profile/${userId}`}
                    className="block px-4 py-3 text-sm text-gray-900 hover:bg-gray-50 border-b border-gray-100"
                    onClick={() => setShowMenu(false)}
                  >
                    👤 My Profile
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    🚪 Sign Out
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-gradient-to-r from-pink-500 to-rose-600 px-4 py-2 text-sm font-medium text-white hover:from-pink-600 hover:to-rose-700 transition-all duration-200"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
