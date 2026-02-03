'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { Button } from './Button';

export function Navigation() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const isActive = (path: string) => pathname === path;

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  if (!user) return null;

  const navLinks = {
    admin: [
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/datasets', label: 'Datasets' },
      { href: '/users', label: 'Users' },
      { href: '/retention', label: 'Retention Rules' },
      { href: '/audit', label: 'Audit Logs' },
    ],
    data_provider: [
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/datasets', label: 'My Datasets' },
      { href: '/upload', label: 'Upload Data' },
    ],
    public_user: [
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/datasets', label: 'Public Data' },
    ],
  };

  const links = navLinks[user.role] || navLinks.public_user;

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link href="/dashboard" className="flex items-center">
              <span className="text-xl font-bold text-primary-600">
                🌍 Environmental Data Governance
              </span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    isActive(link.href)
                      ? 'border-primary-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm">
              <p className="text-gray-700 font-medium">{user.email}</p>
              <p className="text-xs text-gray-500 capitalize">
                {user.role.replace('_', ' ')}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
