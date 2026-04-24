'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface HeaderProps {
  isAuthenticated?: boolean;
  userRole?: 'admin' | 'customer';
  onLogout?: () => void;
}

export function Header({ isAuthenticated = false, userRole, onLogout }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [authState, setAuthState] = React.useState({
    isAuthenticated,
    userRole,
    loading: true,
  });

  React.useEffect(() => {
    let isMounted = true;

    async function loadSession() {
      try {
        const response = await fetch('/api/auth/me', { cache: 'no-store' });
        const payload = (await response.json()) as {
          data?: { role: 'admin' | 'customer' };
        };

        if (!isMounted) {
          return;
        }

        if (!response.ok || !payload.data) {
          setAuthState({ isAuthenticated: false, userRole: undefined, loading: false });
          return;
        }

        setAuthState({
          isAuthenticated: true,
          userRole: payload.data.role,
          loading: false,
        });
      } catch {
        if (isMounted) {
          setAuthState({ isAuthenticated: false, userRole: undefined, loading: false });
        }
      }
    }

    void loadSession();

    return () => {
      isMounted = false;
    };
  }, [pathname]);

  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    if (onLogout) {
      onLogout();
      return;
    }

    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
      });
    } finally {
      setAuthState({ isAuthenticated: false, userRole: undefined, loading: false });
      router.push('/auth/login');
      router.refresh();
    }
  }

  const resolvedAuthenticated = authState.loading ? isAuthenticated : authState.isAuthenticated;
  const resolvedUserRole = authState.loading ? userRole : authState.userRole;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur supports-backdrop-filter:bg-white/60">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-2xl group">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-accent to-accent-light flex items-center justify-center text-white font-bold group-hover:shadow-lg transition-all duration-300 ease-out">
              🏠
            </div>
            <span className="text-primary group-hover:text-accent transition-colors duration-200">
              EstateHub
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {!resolvedAuthenticated ? (
              <>
                <Link
                  href="/explore"
                  className="text-text-secondary hover:text-accent transition-colors duration-200 font-medium"
                >
                  Browse Properties
                </Link>
                <Link
                  href="/auth/login"
                  className="px-4 py-2 text-text-primary hover:text-accent transition-colors duration-200 font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="px-6 py-2.5 bg-accent text-white rounded-lg hover:bg-accent-light transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <>
                {resolvedUserRole === 'admin' && (
                  <Link
                    href="/admin"
                    className="text-text-secondary hover:text-accent transition-colors duration-200 font-medium"
                  >
                    Dashboard
                  </Link>
                )}
                {resolvedUserRole === 'customer' && (
                  <Link
                    href="/explore"
                    className="text-text-secondary hover:text-accent transition-colors duration-200 font-medium"
                  >
                    Browse
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="px-6 py-2.5 bg-error text-white rounded-lg hover:bg-error-light transition-all duration-200 font-medium"
                >
                  Logout
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {!resolvedAuthenticated ? (
              <>
                <Link
                  href="/explore"
                  className="block px-4 py-2 text-text-secondary hover:bg-bg-tertiary rounded-lg transition-colors duration-200"
                >
                  Browse Properties
                </Link>
                <Link
                  href="/auth/login"
                  className="block px-4 py-2 text-text-primary hover:bg-bg-tertiary rounded-lg"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="block px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent-light"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <>
                {resolvedUserRole === 'admin' && (
                  <Link
                    href="/admin"
                    className="block px-4 py-2 text-text-secondary hover:bg-bg-tertiary rounded-lg"
                  >
                    Dashboard
                  </Link>
                )}
                {resolvedUserRole === 'customer' && (
                  <Link
                    href="/explore"
                    className="block px-4 py-2 text-text-secondary hover:bg-bg-tertiary rounded-lg"
                  >
                    Browse
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 bg-error text-white rounded-lg hover:bg-error-light"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
