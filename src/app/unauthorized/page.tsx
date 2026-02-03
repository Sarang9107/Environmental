'use client';

import Link from 'next/link';
import { Button } from '@/components/Button';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <svg
            className="mx-auto h-24 w-24 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-lg text-gray-600 mb-8">
          You don't have permission to access this page. This area is restricted
          based on your user role.
        </p>
        <div className="space-y-4">
          <Link href="/dashboard">
            <Button fullWidth>Go to Dashboard</Button>
          </Link>
          <p className="text-sm text-gray-500">
            If you believe you should have access, please contact your administrator.
          </p>
        </div>
      </div>
    </div>
  );
}
