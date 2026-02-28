/**
 * Authentication utilities for Supabase Auth
 * Handles user sign up, sign in, and sign out
 */

import { createClient } from '@/lib/supabaseClient';

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthError {
  message: string;
  status?: number;
}

/**
 * Sign up a new user with email and password
 * Creates a new user account in Supabase Auth
 */
export async function signUpUser(credentials: AuthCredentials) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: {
        emailRedirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback`,
      },
    });

    if (error) {
      return {
        success: false,
        error: { message: error.message, status: error.status },
      };
    }

    return {
      success: true,
      data,
      message: 'Account created! Please check your email to verify your account.',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred';
    return {
      success: false,
      error: { message },
    };
  }
}

/**
 * Sign in user with email and password
 * Authenticates existing user and creates a session
 */
export async function signInUser(credentials: AuthCredentials) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      return {
        success: false,
        error: { message: error.message, status: error.status },
      };
    }

    return {
      success: true,
      data,
      message: 'Signed in successfully!',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred';
    return {
      success: false,
      error: { message },
    };
  }
}

/**
 * Sign out the current user
 * Clears the session and redirects to home
 */
export async function signOutUser() {
  try {
    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: { message: error.message, status: error.status },
      };
    }

    return {
      success: true,
      message: 'Signed out successfully!',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred';
    return {
      success: false,
      error: { message },
    };
  }
}

/**
 * Get the current user session
 * Retrieves the current authenticated user if any
 */
export async function getSession() {
  try {
    const supabase = createClient();

    const { data: { session }, error } = await supabase.auth.getSession();

    if (error) {
      return { session: null, error };
    }

    return { session, error: null };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Failed to get session';
    return { session: null, error: { message: errorMessage } };
  }
}
