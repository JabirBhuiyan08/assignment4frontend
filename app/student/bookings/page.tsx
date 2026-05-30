'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, MapPin, ArrowLeft, X, CheckCircle2, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { bookingsApi } from '@/lib/api';
import { Booking } from '@/types';
import { format } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

function isUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function StudentBookingsPage() {
  const queryClient = useQueryClient();

  const { data: bookings = [], isLoading: loading } = useQuery({
    queryKey: ['student-bookings'],
    queryFn: bookingsApi.getAll,
  });

  const upcomingBookings = bookings.filter(() => true);
  const pastBookings = bookings.filter(() => false);

  const getTutorName = (booking: Booking) => {
    return booking.tutor?.name || 'Tutor';
  };

  // Reschedule modal state
  const [rescheduleBooking, setRescheduleBooking] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [rescheduleError, setRescheduleError] = useState('');
  const [rescheduleSuccess, setRescheduleSuccess] = useState(false);

  // Join session modal state (for non-URL locations)
  const [joinBooking, setJoinBooking] = useState<Booking | null>(null);

  const rescheduleMutation = useMutation({
    mutationFn: (data: { id: string; date: string; location: string }) =>
      bookingsApi.update(data.id, { date: data.date, location: data.location }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setRescheduleSuccess(true);
      setRescheduleError('');
    },
    onError: (error) => {
      setRescheduleError(error instanceof Error ? error.message : 'Failed to reschedule. Please try again.');
    },
  });

  const openReschedule = (booking: Booking) => {
    setRescheduleBooking(booking);
    setNewDate('');
    setNewLocation(booking.location || '');
    setRescheduleError('');
    setRescheduleSuccess(false);
  };

  const closeReschedule = () => {
    setRescheduleBooking(null);
    setRescheduleSuccess(false);
    setRescheduleError('');
  };

  const confirmReschedule = () => {
    if (!rescheduleBooking) return;
    if (!newDate) {
      setRescheduleError('Please pick a new date.');
      return;
    }
    rescheduleMutation.mutate({ id: rescheduleBooking.id, date: newDate, location: newLocation });
  };

  const handleJoinSession = (booking: Booking) => {
    const location = (booking.location || '').trim();
    if (isUrl(location)) {
      window.open(location, '_blank', 'noopener,noreferrer');
    } else {
      // No meeting URL — show the session location details instead
      setJoinBooking(booking);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/student/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Bookings</h1>
          <p className="text-muted-foreground mt-1">View and manage your tutoring sessions</p>
        </div>
      </div>

      <Tabs defaultValue="upcoming" className="space-y-6">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcomingBookings.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({pastBookings.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded w-3/4 mb-3" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : upcomingBookings.length > 0 ? (
            <div className="space-y-4">
              {upcomingBookings.map((booking) => (
                <Card key={booking.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{getTutorName(booking)}</h3>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {booking.createdAt ? format(new Date(booking.createdAt), 'MMMM d, yyyy') : 'TBD'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            Duration: {booking.duration} min
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {booking.location}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4 sm:mt-0">
                        <Button variant="outline" size="sm" onClick={() => openReschedule(booking)}>
                          Reschedule
                        </Button>
                        <Button variant="default" size="sm" onClick={() => handleJoinSession(booking)}>
                          {isUrl((booking.location || '').trim()) ? (
                            <>
                              <Video className="h-4 w-4 mr-1.5" />
                              Join Session
                            </>
                          ) : (
                            'Join Session'
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No upcoming sessions</h3>
                <p className="text-muted-foreground mb-4">Start learning by booking a tutor</p>
                <Link href="/tutors">
                  <Button>Browse Tutors</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="past">
          {pastBookings.length > 0 ? (
            <div className="space-y-4">
              {pastBookings.map((booking) => (
                <Card key={booking.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{getTutorName(booking)}</h3>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {booking.createdAt ? format(new Date(booking.createdAt), 'MMMM d, yyyy') : 'TBD'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {booking.duration} min
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">Leave Review</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No past sessions</h3>
                <p className="text-muted-foreground">Your completed sessions will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Reschedule Modal */}
      {rescheduleBooking && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeReschedule(); }}
        >
          <div className="w-full max-w-md bg-background rounded-2xl shadow-2xl border border-border overflow-hidden">
            <div className="relative px-6 pt-6 pb-4">
              <button
                onClick={closeReschedule}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              {rescheduleSuccess ? (
                <div className="text-center pt-4 pb-2">
                  <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold">Session Rescheduled</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your session with {getTutorName(rescheduleBooking)} has been updated.
                  </p>
                </div>
              ) : (
                <>
                  <h3 className="text-xl font-bold pr-8">Reschedule Session</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Pick a new date for your session with {getTutorName(rescheduleBooking)}.
                  </p>
                </>
              )}
            </div>

            <div className="px-6 pb-6">
              {rescheduleSuccess ? (
                <Button className="w-full" size="lg" onClick={closeReschedule}>
                  Done
                </Button>
              ) : (
                <div className="space-y-4">
                  {rescheduleError && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
                      <X className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>{rescheduleError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">
                      New Date <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="h-11 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Location</label>
                    <Input
                      placeholder="Online (Zoom link), Library, etc."
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button variant="outline" className="flex-1 rounded-xl" size="lg" onClick={closeReschedule}>
                      Cancel
                    </Button>
                    <Button
                      className="flex-1 rounded-xl"
                      size="lg"
                      onClick={confirmReschedule}
                      disabled={!newDate || rescheduleMutation.isPending}
                    >
                      {rescheduleMutation.isPending ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          Saving...
                        </span>
                      ) : (
                        'Save Changes'
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Join Session (non-URL location) Modal */}
      {joinBooking && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setJoinBooking(null); }}
        >
          <div className="w-full max-w-md bg-background rounded-2xl shadow-2xl border border-border overflow-hidden">
            <div className="relative px-6 pt-6 pb-4">
              <button
                onClick={() => setJoinBooking(null)}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="text-xl font-bold pr-8">Session Details</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Your session with {getTutorName(joinBooking)}.
              </p>
            </div>

            <div className="px-6 pb-6 space-y-3">
              <div className="rounded-xl bg-muted/50 border border-border p-4 space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <p className="font-medium">{joinBooking.location || 'Location not set'}</p>
                    <p className="text-xs text-muted-foreground">Meeting location</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <p className="font-medium">{joinBooking.duration} min</p>
                    <p className="text-xs text-muted-foreground">Duration</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                No online meeting link was provided for this session. Please meet your tutor at the location above.
              </p>
              <Button className="w-full" size="lg" onClick={() => setJoinBooking(null)}>
                Got it
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
