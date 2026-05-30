'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar,
  Clock,
  User,
  BookOpen,
  Search,
  X,
  Filter,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const getDayName = (day: string) => {
  return DAYS[parseInt(day)] || day;
};

const getDayShort = (day: string) => {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return names[parseInt(day)] || day;
};

export default function AllAvailabilityPage() {
  const [search, setSearch] = useState('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [showActiveOnly, setShowActiveOnly] = useState(true);

  const { data: availabilities = [], isLoading, isError } = useQuery({
    queryKey: ['availabilities'],
    queryFn: fetchAvailabilities,
  });

  // Filter availabilities
  const filtered = availabilities.filter((a) => {
    if (showActiveOnly && !a.isActive) return false;
    if (selectedDay && a.dayOfWeek !== selectedDay) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchesTutor = a.tutor?.name?.toLowerCase().includes(q);
      const matchesSubject = a.subject?.name?.toLowerCase().includes(q) || a.name?.toLowerCase().includes(q);
      if (!matchesTutor && !matchesSubject) return false;
    }
    return true;
  });

  // Group by day
  const groupedByDay = filtered.reduce<Record<string, Availability[]>>((acc, a) => {
    const day = getDayName(a.dayOfWeek);
    if (!acc[day]) acc[day] = [];
    acc[day].push(a);
    return acc;
  }, {});

  // Sort days in order
  const sortedDays = Object.keys(groupedByDay).sort((a, b) => {
    return DAYS.indexOf(a) - DAYS.indexOf(b);
  });

  const hasActiveFilters = search || selectedDay || !showActiveOnly;

  const clearFilters = () => {
    setSearch('');
    setSelectedDay('');
    setShowActiveOnly(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <section className="border-b border-border bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <div className="animate-pulse space-y-4">
              <div className="h-9 bg-muted rounded w-1/3" />
              <div className="h-5 bg-muted rounded w-1/2" />
            </div>
          </div>
        </section>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-muted rounded w-2/3" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-3/4" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <X className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold">Something went wrong</h2>
          <p className="text-muted-foreground">
            We couldn&apos;t load the availability data. Please check your connection and try again.
          </p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-foreground">
                Tutor Availability
              </h1>
              <p className="mt-2 text-muted-foreground text-lg max-w-xl">
                Browse open tutoring slots and book a session that fits your schedule.
              </p>
            </div>

            {/* Search */}
            <div className="w-full md:w-80">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by tutor or subject..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-11"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Bar */}
      <div className="border-b border-border bg-background sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 h-14 overflow-x-auto">
            {/* Day filter pills */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
              <button
                onClick={() => setSelectedDay('')}
                className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                  selectedDay === ''
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                All Days
              </button>
              {DAYS.map((day, idx) => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(String(idx))}
                  className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                    selectedDay === String(idx)
                      ? 'bg-primary text-primary-foreground font-medium'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {getDayShort(String(idx))}
                </button>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-3 shrink-0">
              {/* Active toggle */}
              <button
                onClick={() => setShowActiveOnly(!showActiveOnly)}
                className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                  showActiveOnly
                    ? 'bg-green-100 text-green-700 font-medium dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                Active Only
              </button>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
                >
                  Clear all
                </button>
              )}

              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {filtered.length} slot{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-6">
              <Calendar className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No availability found</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              {availabilities.length === 0
                ? 'There are currently no tutoring sessions available. Check back soon!'
                : 'No slots match your current filters. Try adjusting your search or day selection.'}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-10">
            {sortedDays.map((day) => (
              <div key={day}>
                {/* Day header */}
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-lg font-semibold text-foreground">{day}</h2>
                  <Badge variant="secondary" className="text-xs">
                    {groupedByDay[day].length} slot{groupedByDay[day].length !== 1 ? 's' : ''}
                  </Badge>
                </div>

                {/* Slots grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groupedByDay[day].map((slot) => (
                    <Card
                      key={slot.id}
                      className="group hover:shadow-md transition-shadow border-border/60"
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            {/* Tutor avatar */}
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-sm font-semibold text-primary">
                                {slot.tutor?.name?.charAt(0).toUpperCase() || 'T'}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-foreground truncate">
                                {slot.tutor?.name || 'Unknown Tutor'}
                              </p>
                              <p className="text-sm text-muted-foreground truncate">
                                {slot.subject?.name || slot.name}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant={slot.isActive ? 'default' : 'secondary'}
                            className="shrink-0 text-xs"
                          >
                            {slot.isActive ? 'Open' : 'Closed'}
                          </Badge>
                        </div>

                        {/* Time info */}
                        <div className="space-y-2 mb-4">
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-foreground font-medium">
                              {slot.startTime} – {slot.endTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <BookOpen className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-muted-foreground">
                              {slot.slotDuration} min per session
                            </span>
                          </div>
                          {slot.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                              {slot.description}
                            </p>
                          )}
                        </div>

                        {/* Action */}
                        {slot.isActive && (
                          <Link href={`/tutors/${slot.tutorId}`}>
                            <Button
                              size="sm"
                              className="w-full group-hover:bg-primary/90 transition-colors gap-2"
                            >
                              Book Session
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
