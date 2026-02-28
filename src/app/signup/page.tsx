'use client';

import { AuthForm } from '@/features/auth/AuthForm';
import { signUpUser } from '@/features/auth/authService';

export default function SignupPage() {
  const handleSignup = async (email: string, password: string) => {
    return await signUpUser({ email, password });
  };

  return (
    <div className="min-h-[calc(100vh-80px)]">
      <AuthForm mode="signup" onSubmit={handleSignup} />
    </div>
  );
}
