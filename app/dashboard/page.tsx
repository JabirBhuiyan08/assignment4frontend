'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push('/login?redirect=/dashboard');
      return;
    }

    // Redirect based on role
    const role = user.user.role || 'STUDENT';
    if (role === 'STUDENT') {
      router.push('/student/dashboard');
    } else if (role === 'TUTOR') {
      router.push('/tutor/dashboard');
    } else if (role === 'ADMIN') {
      router.push('/admin');
    }
  }, [user, loading, router]);

  return null;
}
