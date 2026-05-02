'use client';

import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, User, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Availability } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const fetchAvailabilities = async (): Promise<Availability[]> => {
  const response = await fetch(`${API_BASE_URL}/availability`, {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error('Failed to fetch availabilities');
  }
  return response.json();
};

const getDayName = (day: string) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[parseInt(day)] || day;
};

export default function AllAvailabilityPage() {
  const { data: availabilities = [], isLoading, isError } = useQuery({
    queryKey: ['availabilities'],
    queryFn: fetchAvailabilities,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-muted rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Error Loading Availabilities</h2>
        <p className="text-muted-foreground">Failed to load availability data. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">All Tutor Availability</h1>
        <p className="text-muted-foreground">Browse available tutoring sessions</p>
      </div>

      {availabilities.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Availabilities Found</h3>
          <p className="text-muted-foreground">There are currently no available tutoring sessions.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availabilities.map((availability) => (
            <Card key={availability.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {availability.tutor?.name || 'Unknown Tutor'}
                </CardTitle>
                <CardDescription>
                  <Badge variant={availability.isActive ? 'default' : 'secondary'}>
                    {availability.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{availability.subject?.name || availability.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{getDayName(availability.dayOfWeek)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {availability.startTime} - {availability.endTime}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Duration: {availability.slotDuration} minutes
                </div>
                {availability.isActive && (
                  <Link href={`/tutors/${availability.tutorId}`}>
                    <Button size="sm" className="w-full">
                      Book Session
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}