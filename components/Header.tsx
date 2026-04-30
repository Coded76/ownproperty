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
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl group">
            <div className="w-9 h-9 rounded bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white font-bold group-hover:shadow-md transition-all duration-200">
              🏠
            </div>
            <span className="text-slate-900 group-hover:text-orange-600 transition-colors duration-200">
              RealEstate
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {!resolvedAuthenticated && (
              <>
                <Link
                  href="/explore"
                  className="px-3 py-2 text-slate-700 hover:text-orange-600 transition-colors font-medium text-sm"
                >
                  Explore
                </Link>
                <Link
                  href="/"
                  className="px-3 py-2 text-slate-700 hover:text-orange-600 transition-colors font-medium text-sm"
                >
                  About
                </Link>
              </>
            )}
            {resolvedAuthenticated && resolvedUserRole === 'admin' && (
              <>
                <Link
                  href="/admin"
                  className="px-3 py-2 text-slate-700 hover:text-orange-600 transition-colors font-medium text-sm"
                >
                  Dashboard
                </Link>
                <Link
                  href="/admin/inquiries"
                  className="px-3 py-2 text-slate-700 hover:text-orange-600 transition-colors font-medium text-sm"
                >
                  Inquiries
                </Link>
              </>
            )}
            {resolvedAuthenticated && resolvedUserRole === 'customer' && (
              <Link
                href="/explore"
                className="px-3 py-2 text-slate-700 hover:text-orange-600 transition-colors font-medium text-sm"
              >
                Browse Properties
              </Link>
            )}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {!resolvedAuthenticated ? (
              <>
                <Link
                  href="/auth/login"
                  className="hidden sm:inline-block px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors font-medium text-sm"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/register"
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <>
                <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600 pr-3 border-r border-slate-200">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                  {resolvedUserRole === 'admin' ? 'Admin' : 'Customer'}
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors font-medium text-sm"
                >
                  Sign out
                </button>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden pb-4 space-y-1 border-t border-slate-200">
            {!resolvedAuthenticated ? (
              <>
                <Link
                  href="/explore"
                  className="block px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                >
                  Explore
                </Link>
                <Link
                  href="/"
                  className="block px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                >
                  About
                </Link>
                <div className="pt-2 border-t border-slate-200">
                  <Link
                    href="/auth/login"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/auth/register"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                  >
                    Get Started
                  </Link>
                </div>
              </>
            ) : (
              <>
                {resolvedUserRole === 'admin' && (
                  <>
                    <Link
                      href="/admin"
                      className="block px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/admin/inquiries"
                      className="block px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                    >
                      Inquiries
                    </Link>
                  </>
                )}
                {resolvedUserRole === 'customer' && (
                  <Link
                    href="/explore"
                    className="block px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                  >
                    Browse Properties
                  </Link>
                )}
                <div className="pt-2 border-t border-slate-200">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                  >
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
