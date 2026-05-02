'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { User, LogOut, Menu, X, GraduationCap, LayoutDashboard, Users, BookOpen, Settings, Calendar } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getRoleIcon = () => {
    if (!user) return GraduationCap;
    switch (user.user.role) {
      case 'ADMIN':
        return Users;
      case 'TUTOR':
        return LayoutDashboard;
      default:
        return BookOpen;
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.user.role) {
      case 'ADMIN':
        return '/admin';
      case 'TUTOR':
        return '/tutor/dashboard';
      default:
        return '/student/dashboard';
    }
  };

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="font-bold text-xl">SkillBridge</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            <Link href="/tutors">
              <Button variant="ghost">Browse Tutors</Button>
            </Link>

            <Link href="/availability">
              <Button variant="ghost" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                View Availability
              </Button>
            </Link>

            {user ? (
              <>
                {user.user.role === 'STUDENT' && (
                  <>
                    <Link href="/student/dashboard">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Button>
                    </Link>
                    <Link href="/student/bookings">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        My Bookings
                      </Button>
                    </Link>
                  </>
                )}

                {user.user.role === 'TUTOR' && (
                  <>
                    <Link href="/tutor/dashboard">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Button>
                    </Link>
                    <Link href="/tutor/availability">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        Availability
                      </Button>
                    </Link>
                    <Link href="/tutor/bookings">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Sessions
                      </Button>
                    </Link>
                  </>
                )}

                {user.user.role === 'ADMIN' && (
                  <>
                    <Link href="/admin">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Button>
                    </Link>
                    <Link href="/admin/users">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Users
                      </Button>
                    </Link>
                    <Link href="/admin/categories">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        Categories
                      </Button>
                    </Link>
                  </>
                )}

                <Button variant="outline" onClick={logout} className="flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link href="/register">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <div className="space-y-1 px-4 py-3">
            <Link href="/tutors" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start">
                Browse Tutors
              </Button>
            </Link>

            <Link href="/availability" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start">
                <Calendar className="h-4 w-4 mr-2" />
                View Availability
              </Button>
            </Link>

            {user ? (
              <>
                <Link href={getDashboardLink()} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">
                    {(() => {
                      const IconComponent = getRoleIcon();
                      return <IconComponent className="h-4 w-4 mr-2" />;
                    })()}
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">
                    Login
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full justify-start">Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
