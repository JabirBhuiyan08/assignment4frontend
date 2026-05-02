'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Clock, Star, Users, Plus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { bookingsApi, tutorsApi, categoriesApi } from '@/lib/api';
import { Booking, Tutor, Category, TutorSubject } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { useQuery } from '@tanstack/react-query';

export default function TutorDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  
  const { data: tutorData = null, isLoading: tutorLoading, isError: tutorError } = useQuery({
    queryKey: ['tutor', user?.user.id],
    queryFn: () => tutorsApi.getById(user?.user.id || ''),
    enabled: !!user,
  });
  
  const { data: bookingsData = [], isLoading: bookingsLoading, isError: bookingsError } = useQuery({
    queryKey: ['tutor-bookings', user?.user.id],
    queryFn: bookingsApi.getAll,
    enabled: !!user,
  });
  
  const { data: categoriesData = [], isLoading: categoriesLoading, isError: categoriesError } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  });
  
  const loading = tutorLoading || bookingsLoading || categoriesLoading;
  
  const tutor = tutorData as Tutor | null;
  const bookings = Array.isArray(bookingsData) ? (bookingsData as Booking[]) : [];
  const categories = Array.isArray(categoriesData) ? (categoriesData as Category[]) : [];
  
  const totalBookings = bookings.length;
  const tutorSubjects = tutor?.tutorSubjects || [];
  const averageRating = 0;

  const getSubjectName = (tutorSubject: TutorSubject) => {
    return tutorSubject.subject?.name || 'Unknown';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Tutor Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your teaching sessions and profile</p>
        </div>
        <div className="flex gap-2">
          <Link href="/tutor/availability">
            <Button>
              Manage Availability
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/tutor/profile">
            <Button variant="outline">Edit Profile</Button>
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBookings}</div>
            <p className="text-xs text-muted-foreground mt-1">All time sessions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">Student feedback</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Subjects Taught</CardTitle>
            <Plus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tutorSubjects.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Expertise areas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Students Helped</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground mt-1">Unique students</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Overview</CardTitle>
              <CardDescription>Your tutor profile information</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-muted rounded w-1/2" />
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-1/3" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{tutor?.name || 'Your Name'}</h3>
                    <p className="text-sm text-muted-foreground">{tutor?.email || 'your@email.com'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Bio</h4>
                    <p className="text-sm text-muted-foreground">{tutor?.bio || 'No bio yet. Add one to attract more students!'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Subjects</h4>
                    {tutorSubjects.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {tutorSubjects.map((ts) => (
                          <span key={ts.id} className="px-3 py-1 bg-secondary text-secondary-foreground rounded-md text-sm">
                            {getSubjectName(ts)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No subjects added yet.</p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Link href="/tutor/profile" className="w-full">
                <Button variant="outline" className="w-full">Edit Profile</Button>
              </Link>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
              <CardDescription>Your upcoming tutoring sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <div key={i} className="h-4 bg-muted rounded" />)}
                </div>
              ) : bookings.length > 0 ? (
                <div className="space-y-4">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="font-medium">{booking.student?.name || 'Student'}</p>
                        <p className="text-sm text-muted-foreground">{booking.createdAt ? format(new Date(booking.createdAt), 'MMM d, yyyy') : 'TBD'}</p>
                      </div>
                      <span className="text-sm font-medium">{booking.duration} min</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No bookings yet. Complete your profile to start receiving bookings!</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/tutor/availability" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="mr-2 h-4 w-4" /> Manage Availability
                </Button>
              </Link>
              <Link href="/tutor/profile" className="block">
                <Button variant="outline" className="w-full justify-start">Edit Profile Info</Button>
              </Link>
              <Link href="/tutors" className="block">
                <Button variant="outline" className="w-full justify-start">View Public Profile</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your Subjects</CardTitle>
            </CardHeader>
            <CardContent>
              {tutorSubjects.length > 0 ? (
                <div className="space-y-3">
                  {tutorSubjects.map((ts) => (
                    <div key={ts.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-primary" />
                        <span className="text-sm font-medium">{getSubjectName(ts)}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{ts.yearsOfExperience} yr exp</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Add subjects to attract students</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
