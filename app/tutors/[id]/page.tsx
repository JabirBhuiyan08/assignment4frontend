'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Star,
  Calendar,
  Clock,
  MessageSquare,
  ArrowLeft,
  BookOpen,
  Users,
  CheckCircle2,
  X,
  Award,
  MapPin,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { tutorsApi, bookingsApi, paymentsApi } from '@/lib/api';
import { Availability } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function TutorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: tutorData, isLoading: tutorLoading } = useQuery({
    queryKey: ['tutor', id],
    queryFn: () => tutorsApi.getById(id),
  });

  const { data: availabilityData = [], isLoading: availabilityLoading } = useQuery({
    queryKey: ['tutor-availability', id],
    queryFn: () => tutorsApi.getAvailability(id),
  });

  const { data: allBookings = [] } = useQuery({
    queryKey: ['bookings'],
    queryFn: bookingsApi.getAll,
  });

  const loading = tutorLoading || availabilityLoading;
  const tutor = tutorData;
  const availability = Array.isArray(availabilityData) ? availabilityData : [];

  const [selectedSlot, setSelectedSlot] = useState<Availability | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingLocation, setBookingLocation] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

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
      setBookingSuccess(true);
      setBookingError('');
    },
    onError: (error) => {
      setBookingError(error instanceof Error ? error.message : 'Booking failed. Please try again.');
    },
  });

  const confirmBooking = async () => {
    if (!selectedSlot || !bookingDate || !bookingLocation) {
      setBookingError('Please fill in all required fields.');
      return;
    }

    const amount = selectedSlot.priceAmount || 0;

    // If session is free, create booking directly
    if (amount <= 0) {
      setBookingError('');
      try {
        await bookingsMutation.mutateAsync({
          tutorId: id,
          availabilityId: selectedSlot.id,
          date: bookingDate,
          duration: selectedSlot.slotDuration,
          location: bookingLocation,
        });
      } catch (error) {
        // Error handled by mutation onError
      }
      return;
    }

    // Paid session — redirect to Stripe checkout
    setBookingError('');
    setIsProcessingPayment(true);

    try {
      const session = await paymentsApi.createCheckoutSession({
        amount,
        currency: selectedSlot.currency || 'usd',
        successUrl: `${window.location.origin}/student/bookings?payment=success&tutorId=${id}&availabilityId=${selectedSlot.id}&date=${bookingDate}&duration=${selectedSlot.slotDuration}&location=${encodeURIComponent(bookingLocation)}`,
        cancelUrl: `${window.location.origin}/tutors/${id}?payment=cancelled`,
        productName: `Tutoring Session - ${tutor?.name || 'Tutor'} (${selectedSlot.slotDuration} min)`,
        metadata: {
          tutorId: id,
          availabilityId: selectedSlot.id,
          date: bookingDate,
          duration: selectedSlot.slotDuration,
          location: bookingLocation,
          studentId: user?.user.id || '',
        },
        customerEmail: user?.user.email,
      });

      if (session.url) {
        window.location.href = session.url;
      } else {
        setBookingError('Failed to create payment session. Please try again.');
      }
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : 'Payment failed. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const openBookingModal = (slot: Availability) => {
    setSelectedSlot(slot);
    setBookingDate('');
    setBookingLocation('');
    setBookingSuccess(false);
    setBookingError('');
    setShowBookingModal(true);
  };

  const closeBookingModal = () => {
    setShowBookingModal(false);
    setSelectedSlot(null);
    setBookingSuccess(false);
    setBookingError('');
  };

  const getDayName = (day: string) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[parseInt(day)] || day;
  };

  const isActiveToday = (slot: Availability) => {
    const today = new Date().getDay();
    return parseInt(slot.dayOfWeek) === today && slot.isActive;
  };

  const tutorBookingCount = allBookings.filter((b) => b.tutorId === id).length;

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen bg-muted/20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="animate-pulse space-y-6">
            <div className="h-4 bg-muted rounded w-20" />
            <div className="rounded-3xl bg-background border p-10">
              <div className="flex flex-col items-center gap-5">
                <div className="h-32 w-32 rounded-full bg-muted" />
                <div className="h-7 bg-muted rounded w-40" />
                <div className="h-4 bg-muted rounded w-60" />
                <div className="h-4 bg-muted rounded w-80" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-52 bg-muted rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Not found
  if (!tutor) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center">
        <div className="text-center space-y-5 px-4">
          <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center mx-auto">
            <Users className="h-12 w-12 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold">Tutor not found</h2>
          <p className="text-muted-foreground">
            This profile doesn&apos;t exist or has been removed.
          </p>
          <Link href="/tutors">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Browse Tutors
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const activeSlots = availability.filter((s) => s.isActive);

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
        {/* Back */}
        <Link
          href="/tutors"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          All Tutors
        </Link>

        {/* Profile Card */}
        <div className="rounded-3xl bg-background border border-border shadow-sm overflow-hidden mb-8">
          {/* Top gradient bar */}
          <div className="h-2 bg-linear-to-r from-primary via-primary/70 to-primary/40" />

          <div className="p-8 sm:p-10">
            <div className="flex flex-col items-center text-center">
              {/* Avatar */}
              <div className="h-32 w-32 rounded-full bg-linear-to-br from-primary/20 to-primary/5 border-4 border-background shadow-xl flex items-center justify-center mb-5">
                <span className="text-5xl font-bold text-primary">
                  {tutor.name.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Name */}
              <h1 className="text-3xl font-bold text-foreground">{tutor.name}</h1>

              {/* Meta row */}
              <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
                <div className="flex items-center gap-1.5 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1.5 rounded-full">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold text-sm">
                    {tutor.averageRating?.toFixed(1) || 'New'}
                  </span>
                  {tutor.reviewCount !== undefined && tutor.reviewCount > 0 && (
                    <span className="text-xs text-muted-foreground">
                      ({tutor.reviewCount})
                    </span>
                  )}
                </div>

                {tutorBookingCount > 0 && (
                  <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-full text-sm text-blue-700 dark:text-blue-300">
                    <Users className="h-4 w-4" />
                    {tutorBookingCount} booked
                  </div>
                )}

                <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-full text-sm text-green-700 dark:text-green-300">
                  <Zap className="h-4 w-4" />
                  {activeSlots.length} slot{activeSlots.length !== 1 ? 's' : ''} open
                </div>
              </div>

              {/* Bio */}
              <p className="mt-5 text-muted-foreground leading-relaxed max-w-xl">
                {tutor.bio}
              </p>

              {/* Subjects */}
              {tutor.tutorSubjects && tutor.tutorSubjects.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
                  {tutor.tutorSubjects.map((ts) =>
                    ts.subject ? (
                      <span
                        key={ts.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-sm font-medium text-foreground"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-primary" />
                        {ts.subject.name}
                        <span className="text-muted-foreground font-normal">
                          · {ts.yearsOfExperience}yr
                        </span>
                      </span>
                    ) : null
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Available Sessions */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-foreground">Available Sessions</h2>
            {activeSlots.length > 0 && (
              <span className="text-sm text-muted-foreground">
                {activeSlots.length} time slot{activeSlots.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {activeSlots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeSlots.map((slot) => (
                <div
                  key={slot.id}
                  className={`rounded-2xl border bg-background p-6 transition-all hover:shadow-md ${
                    isActiveToday(slot)
                      ? 'border-primary shadow-sm ring-1 ring-primary/20'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {getDayName(slot.dayOfWeek)}
                      </h3>
                      {slot.name && (
                        <p className="text-sm text-muted-foreground mt-0.5">{slot.name}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {slot.priceAmount && slot.priceAmount > 0 ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400 font-semibold">
                          {slot.currency === 'eur' ? '€' : slot.currency === 'gbp' ? '£' : '$'}
                          {slot.priceAmount.toFixed(2)}
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Free</Badge>
                      )}
                      {isActiveToday(slot) && (
                        <Badge className="bg-primary text-primary-foreground">Today</Badge>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2.5 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Clock className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {slot.startTime} - {slot.endTime}
                        </p>
                        <p className="text-xs text-muted-foreground">Time slot</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Award className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {slot.slotDuration} minutes
                        </p>
                        <p className="text-xs text-muted-foreground">Session duration</p>
                      </div>
                    </div>

                    {slot.subject?.name && (
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <BookOpen className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {slot.subject.name}
                          </p>
                          <p className="text-xs text-muted-foreground">Subject</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {slot.description && (
                    <p className="text-sm text-muted-foreground mb-4 pb-4 border-b border-border/50">
                      {slot.description}
                    </p>
                  )}

                  {/* Action Button */}
                  {user?.user.role === 'STUDENT' ? (
                    <Button
                      className="w-full"
                      size="lg"
                      onClick={() => openBookingModal(slot)}
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Book This Session
                    </Button>
                  ) : !user ? (
                    <Link href="/login" className="block">
                      <Button
                        className="w-full bg-amber-500 hover:bg-amber-600 text-white border-0"
                        size="lg"
                      >
                        <MapPin className="h-4 w-4 mr-2" />
                        Login to Book
                      </Button>
                    </Link>
                  ) : user?.user.role === 'TUTOR' ? (
                    <p className="text-center text-sm text-muted-foreground py-2">
                      Tutors cannot book sessions
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-background p-14 text-center">
              <Calendar className="h-14 w-14 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="font-semibold text-foreground text-lg mb-2">No availability yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                This tutor hasn&apos;t set up any time slots. Check back later!
              </p>
            </div>
          )}
        </div>

        {/* Reviews */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-5">Reviews</h2>
          <div className="rounded-2xl border border-dashed border-border bg-background p-14 text-center">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <h3 className="font-semibold text-foreground mb-1">No reviews yet</h3>
            <p className="text-sm text-muted-foreground">
              Be the first to leave a review after your session!
            </p>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedSlot && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeBookingModal(); }}
        >
          <div className="w-full max-w-md bg-background rounded-3xl shadow-2xl border border-border overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="relative px-6 pt-6 pb-4">
              <button
                onClick={closeBookingModal}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              {bookingSuccess ? (
                <div className="text-center pt-4 pb-2">
                  <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">Session Booked!</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    You&apos;re all set. Check your bookings for details.
                  </p>
                </div>
              ) : (
                <>
                  <h3 className="text-xl font-bold text-foreground pr-8">Book a Session</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    <Badge variant="secondary" className="gap-1.5">
                      <Calendar className="h-3 w-3" />
                      {getDayName(selectedSlot.dayOfWeek)}
                    </Badge>
                    <Badge variant="secondary" className="gap-1.5">
                      <Clock className="h-3 w-3" />
                      {selectedSlot.startTime} - {selectedSlot.endTime}
                    </Badge>
                    <Badge variant="secondary" className="gap-1.5">
                      <Award className="h-3 w-3" />
                      {selectedSlot.slotDuration} min
                    </Badge>
                  </div>
                </>
              )}
            </div>

            {/* Body */}
            <div className="px-6 pb-6">
              {bookingSuccess ? (
                <div className="space-y-3 pt-2">
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => router.push('/student/bookings')}
                  >
                    View My Bookings
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={closeBookingModal}
                  >
                    Close
                  </Button>
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  {bookingError && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
                      <X className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>{bookingError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">
                      Date <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="h-11 rounded-xl"
                    />
                    <p className="text-xs text-muted-foreground">
                      Pick a {getDayName(selectedSlot.dayOfWeek)} for your session
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">
                      Location <span className="text-destructive">*</span>
                    </label>
                    <Input
                      placeholder="Online (Zoom), Library, etc."
                      value={bookingLocation}
                      onChange={(e) => setBookingLocation(e.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>

                  {/* Payment summary */}
                  <div className="rounded-xl bg-muted/50 border border-border p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Session ({selectedSlot.slotDuration} min)</span>
                      <span className="font-medium">
                        {selectedSlot.priceAmount
                          ? `${selectedSlot.currency === 'eur' ? '€' : selectedSlot.currency === 'gbp' ? '£' : '$'}${selectedSlot.priceAmount.toFixed(2)}`
                          : 'Free'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm border-t border-border pt-2">
                      <span className="font-medium text-foreground">Total</span>
                      <span className="font-bold text-foreground">
                        {selectedSlot.priceAmount
                          ? `${selectedSlot.currency === 'eur' ? '€' : selectedSlot.currency === 'gbp' ? '£' : '$'}${selectedSlot.priceAmount.toFixed(2)}`
                          : 'Free'}
                      </span>
                    </div>
                    {selectedSlot.priceAmount && selectedSlot.priceAmount > 0 && (
                      <p className="text-xs text-muted-foreground pt-1">
                        Payment processed securely via Stripe
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1 rounded-xl"
                      size="lg"
                      onClick={closeBookingModal}
                    >
                      Cancel
                    </Button>
                    <Button
                      className={`flex-1 rounded-xl ${selectedSlot.priceAmount && selectedSlot.priceAmount > 0 ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                      size="lg"
                      onClick={confirmBooking}
                      disabled={!bookingDate || !bookingLocation || isProcessingPayment || bookingsMutation.isPending}
                    >
                      {isProcessingPayment || bookingsMutation.isPending ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          Processing...
                        </span>
                      ) : selectedSlot.priceAmount && selectedSlot.priceAmount > 0 ? (
                        `Pay ${selectedSlot.currency === 'eur' ? '€' : selectedSlot.currency === 'gbp' ? '£' : '$'}${selectedSlot.priceAmount.toFixed(2)}`
                      ) : (
                        'Confirm Booking'
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
