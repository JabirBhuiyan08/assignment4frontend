'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Calendar, Clock, Loader2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { bookingsApi } from '@/lib/api';
import { Booking } from '@/types';
import { useQuery } from '@tanstack/react-query';

export default function AdminBookingsPage() {
  const { data: bookings = [], isLoading: loading, isError } = useQuery({
    queryKey: ['bookings'],
    queryFn: bookingsApi.getAll,
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Bookings</h1>
          <p className="text-muted-foreground mt-1">View all tutoring sessions on the platform</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            All Bookings ({bookings.length})
          </CardTitle>
          <CardDescription>Student-tutor session history</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-muted rounded" />)}
            </div>
          ) : bookings.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-4 text-left font-medium">Student</th>
                    <th className="p-4 text-left font-medium">Tutor</th>
                    <th className="p-4 text-left font-medium">Date</th>
                    <th className="p-4 text-left font-medium">Duration</th>
                    <th className="p-4 text-left font-medium">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="border-t">
                      <td className="p-4 font-medium">{booking.student?.name || 'Unknown Student'}</td>
                      <td className="p-4">{booking.tutor?.name || 'Unknown Tutor'}</td>
                      <td className="p-4">{booking.createdAt ? format(new Date(booking.createdAt), 'MMM d, yyyy') : 'TBD'}</td>
                      <td className="p-4">{booking.duration} min</td>
                      <td className="p-4">{booking.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
              <p className="text-muted-foreground">Bookings will appear here once students start booking tutors</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
