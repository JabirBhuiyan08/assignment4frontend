'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AlertCircle, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <AlertCircle className="h-24 w-24 text-primary opacity-50" />
        </div>
        <div>
          <h1 className="text-4xl font-bold">Page Not Found</h1>
          <p className="text-muted-foreground text-lg mt-2">Sorry, we couldn&apos;t find what you&apos;re looking for.</p>
        </div>
        <Link href="/">
          <Button size="lg" className="flex items-center gap-2 mx-auto">
            <Home className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
