'use client';

import { AuthForm } from '@/features/auth/AuthForm';
import { signInUser } from '@/features/auth/authService';

export default function LoginPage() {
  const handleLogin = async (email: string, password: string) => {
    return await signInUser({ email, password });
  };

  return (
    <div className="min-h-[calc(100vh-80px)]">
      <AuthForm mode="login" onSubmit={handleLogin} />
    </div>
  );
}
