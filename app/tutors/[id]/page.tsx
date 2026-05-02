'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { Star, Calendar, Clock, MapPin, MessageSquare, ArrowLeft, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { tutorsApi, bookingsApi, reviewsApi } from '@/lib/api';
import { TutorWithRating, Availability } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function TutorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const { data: tutorData, isLoading: tutorLoading, isError: tutorError } = useQuery({
    queryKey: ['tutor', id],
    queryFn: () => tutorsApi.getById(id),
  });
  
  const { data: availabilityData = [], isLoading: availabilityLoading, isError: availabilityError } = useQuery({
    queryKey: ['tutor-availability', id],
    queryFn: () => tutorsApi.getAvailability(id),
  });
  
  const loading = tutorLoading || availabilityLoading;
  const tutor = tutorData;
  const availability = Array.isArray(availabilityData) ? availabilityData : [];
  
  const [selectedSlot, setSelectedSlot] = useState<Availability | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingLocation, setBookingLocation] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  
  const bookingsMutation = useMutation({
    mutationFn: (bookingData: {
      tutorId: string;
      availabilityId: string;
      date: string;
      duration: string;
      location: string;
    }) => bookingsApi.create(bookingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setShowBookingModal(false);
      router.push('/student/bookings');
    },
    onError: (error) => {
      console.error('Booking failed:', error);
    }
  });

  const confirmBooking = async () => {
    if (!selectedSlot || !bookingDate || !bookingLocation) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await bookingsMutation.mutateAsync({
        tutorId: id,
        availabilityId: selectedSlot.id,
        date: bookingDate,
        duration: selectedSlot.slotDuration,
        location: bookingLocation,
      });
    } catch (error) {
      console.error('Error booking session:', error);
    }
  };

  const getDayName = (day: string) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[parseInt(day)] || day;
  };

  const isActiveToday = (slot: Availability) => {
    const today = new Date().getDay();
    return parseInt(slot.dayOfWeek) === today && slot.isActive;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="flex gap-6">
            <div className="h-32 w-32 rounded-full bg-muted" />
            <div className="flex-1 space-y-3">
              <div className="h-6 bg-muted rounded w-1/3" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Tutor not found</h2>
        <Link href="/tutors">
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Tutors
          </Button>
        </Link>
      </div>
    );
  }

  const activeSlots = availability.filter(s => s.isActive);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Link href="/tutors" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Tutors
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Header */}
          <Card>
            <CardHeader className="flex flex-row items-start gap-4">
              <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-3xl font-semibold text-primary">
                  {tutor.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <CardTitle className="text-2xl">{tutor.name}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-2">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">
                    {tutor.averageRating?.toFixed(1) || 'New'} rating
                  </span>
                  {tutor.reviewCount !== undefined && tutor.reviewCount > 0 && (
                    <span>({tutor.reviewCount} reviews)</span>
                  )}
                </CardDescription>
                <p className="text-muted-foreground mt-2">{tutor.email}</p>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold mb-2">About</h3>
              <p className="text-muted-foreground">{tutor.bio}</p>
            </CardContent>
          </Card>

          {/* Subjects */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Subjects Taught
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {tutor.tutorSubjects?.map((ts) => (
                  ts.subject && (
                    <Badge key={ts.id} variant="secondary" className="text-sm">
                      {ts.subject.name}
                      <span className="ml-1 text-muted-foreground">
                        ({ts.proficiencyLevel}, {ts.yearsOfExperience} years)
                      </span>
                    </Badge>
                  )
                ))}
              </div>
            </CardContent>
          </Card>

      {/* Availability */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Availability
          </CardTitle>
          <CardDescription>
            Available time slots for booking
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeSlots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeSlots.map((slot) => (
                <div
                  key={slot.id}
                  className={`p-4 border rounded-lg ${isActiveToday(slot) ? 'border-primary bg-primary/5' : ''}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{getDayName(slot.dayOfWeek)}</span>
                    {isActiveToday(slot) && (
                      <Badge variant="default">Today</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <Clock className="h-4 w-4" />
                    {slot.startTime} - {slot.endTime}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Duration: {slot.slotDuration} min
                  </div>
                  {user?.user.role === 'STUDENT' && (
                    <Button
                      size="sm"
                      className="w-full mt-3"
                      onClick={() => {
                        setSelectedSlot(slot);
                        setBookingDate('');
                        setShowBookingModal(true);
                      }}
                    >
                      Book This Slot
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">
              No available slots at the moment.
            </p>
          )}
        </CardContent>
      </Card>

          {/* Reviews Section (Placeholder) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Reviews
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-4">
                Reviews will appear here
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Ready to learn?</CardTitle>
              <CardDescription>
                Book a session with this tutor
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {user?.user.role === 'STUDENT' ? (
                activeSlots.length > 0 ? (
                  <Button
                    className="w-full"
                    onClick={() => setShowBookingModal(true)}
                  >
                    Book a Session
                  </Button>
                ) : (
                  <p className="text-sm text-muted-foreground text-center">
                    No available slots
                  </p>
                )
              ) : user?.user.role === 'TUTOR' ? (
                <p className="text-sm text-muted-foreground text-center">
                  Tutors cannot book sessions
                </p>
              ) : (
                <Link href="/login">
                  <Button className="w-full">Login to Book</Button>
                </Link>
              )}
            </CardContent>
          </Card>

          {/* Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Average Rating</span>
                <span className="font-semibold">
                  {tutor.averageRating?.toFixed(1) || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Reviews</span>
                <span className="font-semibold">{tutor.reviewCount || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Subjects</span>
                <span className="font-semibold">{tutor.tutorSubjects?.length || 0}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedSlot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Book a Session</CardTitle>
              <CardDescription>
                {getDayName(selectedSlot.dayOfWeek)}: {selectedSlot.startTime} - {selectedSlot.endTime}
                <br />
                Duration: {selectedSlot.slotDuration} minutes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Date *</label>
                <Input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Location *</label>
                <Input
                  placeholder="e.g., Online, Coffee shop, Library"
                  value={bookingLocation}
                  onChange={(e) => setBookingLocation(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Additional Notes</label>
                <Input
                  placeholder="Any special requests or topics to cover"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                />
              </div>
            </CardContent>
            <CardContent className="flex justify-end gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => setShowBookingModal(false)}>
                Cancel
              </Button>
              <Button 
                onClick={confirmBooking} 
                disabled={!bookingDate || !bookingLocation || bookingsMutation.isPending}
              >
                {bookingsMutation.isPending ? 'Booking...' : 'Confirm Booking'}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
