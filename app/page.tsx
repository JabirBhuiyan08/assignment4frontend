'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Star, ArrowRight, GraduationCap, Users, Clock, BookOpen, Users as UsersIcon, Medal, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { TutorCard } from '@/components/TutorCard';
import { tutorsApi, statsApi, reviewsApi } from '@/lib/api';
import { TutorWithRating, Review } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';

export default function Home() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  
  const { data: featuredTutors = [], isLoading: loading } = useQuery({
    queryKey: ['featured-tutors'],
    queryFn: () => tutorsApi.getAll({}),
  });

  const { data: stats } = useQuery({
    queryKey: ['home-stats'],
    queryFn: () => statsApi.getHomePageStats(),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const { data: testimonials = [] } = useQuery({
    queryKey: ['testimonials'],
    queryFn: () => reviewsApi.getAll({ isApproved: true, limit: 3 }),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `/tutors?search=${encodeURIComponent(searchQuery)}`;
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-primary/5 to-background py-24 md:py-32">
        <div className="relative">
          {/* Decorative elements */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-0 h-1/2 w-full bg-primary/5"></div>
            <div className="absolute bottom-0 right-0 h-1/2 w-full bg-primary/3"></div>
          </div>
          
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                Learn from the <span className="bg-gradient-to-r from-primary to-primary/90 bg-clip-text text-transparent">Best Tutors</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed">
                SkillBridge connects you with expert tutors for personalized learning experiences. 
                Book sessions, track progress, and achieve your academic goals.
              </p>

              {/* Search Form */}
              <form onSubmit={handleSearch} className="mx-auto max-w-2xl mt-10">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search by subject, tutor name, or skill..."
                    className="pl-10 py-4 pr-12 text-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-9 px-4"
                  >
                    Search
                  </Button>
                </div>
              </form>

              {/* Quick Links */}
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                {!user && (
                  <Link href="/register">
                    <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/5">
                      Get Started as Student
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                )}
                {user && user.user.role === 'STUDENT' && (
                  <Link href="/tutors">
                    <Button size="lg">
                      Browse Tutors
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                )}
                {user && user.user.role === 'TUTOR' && (
                  <Link href="/tutor/profile">
                    <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/5">
                      Complete Your Profile
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div className="flex flex-col items-center">
              <Medal className="h-10 w-10 text-primary mb-3" />
              <h3 className="text-2xl font-bold text-primary">
                {stats?.studentCount ? `${stats.studentCount.toLocaleString()}+` : '0'}
              </h3>
              <p className="text-muted-foreground">Students Helped</p>
            </div>
            <div className="flex flex-col items-center">
              <UsersIcon className="h-10 w-10 text-primary mb-3" />
              <h3 className="text-2xl font-bold text-primary">
                {stats?.tutorCount ? `${stats.tutorCount.toLocaleString()}+` : '0'}
              </h3>
              <p className="text-muted-foreground">Expert Tutors</p>
            </div>
            <div className="flex flex-col items-center">
              <ShieldCheck className="h-10 w-10 text-primary mb-3" />
              <h3 className="text-2xl font-bold text-primary">
                {stats?.satisfactionRate ? `${stats.satisfactionRate}%` : 'N/A'}
              </h3>
              <p className="text-muted-foreground">Satisfaction Rate</p>
            </div>
            <div className="flex flex-col items-center">
              <Clock className="h-10 w-10 text-primary mb-3" />
              <h3 className="text-2xl font-bold text-primary">24/7</h3>
              <p className="text-muted-foreground">Support Available</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">
            How SkillBridge Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-8 bg-muted/50 rounded-lg">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">1. Find Your Tutor</h3>
              <p className="text-muted-foreground">
                Search through thousands of expert tutors by subject, availability, and rating.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-8 bg-muted/50 rounded-lg">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">2. Book a Session</h3>
              <p className="text-muted-foreground">
                Schedule lessons that fit your calendar with flexible booking options.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-8 bg-muted/50 rounded-lg">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">3. Learn & Grow</h3>
              <p className="text-muted-foreground">
                Track your progress and achieve your learning goals with personalized feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose SkillBridge?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-8 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Expert Tutors</h3>
              <p className="text-muted-foreground">
                Connect with qualified tutors across a wide range of subjects, from mathematics to languages.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-8 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Flexible Scheduling</h3>
              <p className="text-muted-foreground">
                Book sessions that fit your schedule with easy online scheduling and rescheduling.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-8 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Track Progress</h3>
              <p className="text-muted-foreground">
                Monitor your learning journey with detailed session history and performance analytics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Tutors Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Featured Tutors</h2>
            <Link href="/tutors">
              <Button variant="outline" className="border-primary text-primary hover:bg-primary/5">
                View All Tutors
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="h-96 animate-pulse bg-muted/50">
                  <CardHeader className="pb-4">
                    <div className="flex items-start gap-4">
                      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-xl font-semibold text-primary">AB</span>
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-muted/50 rounded w-2/3" />
                        <div className="h-3 bg-muted/50 rounded w-full" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 pb-4">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {[...Array(3)].map((_, j) => (
                        <span key={j} className="text-xs px-2 py-1 bg-secondary/50 text-secondary-foreground rounded-md">
                          Subject
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">4.8</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredTutors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredTutors.map((tutor) => (
                <TutorCard key={tutor.id} tutor={tutor} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-6" />
              <h3 className="text-lg font-semibold mb-4">No Tutors Yet</h3>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Tutors will be available soon. Check back later or become one of our first tutors!
              </p>
              <Link href="/register" className="mt-6 inline-flex items-center text-primary hover:underline">
                Become a Tutor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">
            What Students Say
          </h2>
          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((review) => (
                <Card key={review.id} className="h-full p-8 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="space-y-6">
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-muted-foreground italic">
                      {review.comment || 'Great experience with this tutor!'}
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-semibold">
                          {review.student?.name?.charAt(0).toUpperCase() || 'S'}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{review.student?.name || 'Anonymous Student'}</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Star className="h-12 w-12 mx-auto text-muted-foreground mb-6" />
              <h3 className="text-lg font-semibold mb-4">No Reviews Yet</h3>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Be one of the first students to share your learning experience!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground">
        <div className="relative">
          {/* Decorative pattern */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-0 h-full w-[1px] bg-primary/20"></div>
            <div className="absolute top-0 right-0 h-full w-[1px] bg-primary/20"></div>
          </div>
          
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-bold mb-6">
              Ready to Start Learning?
            </h2>
            <p className="text-lg opacity-90 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of students who have improved their grades and confidence with SkillBridges expert tutors.
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              <Link href="/register">
                <Button size="lg" variant="outline" className="border-primary/80 text-primary hover:bg-amber-50">
                  Get Started Free
                </Button>
              </Link>
              <Link href="/tutors">
                <Button size="lg" className="bg-primary/20 hover:bg-primary/30">
                  Explore Tutors
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}