'use client';

import { Star, Clock, MapPin } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { TutorWithRating } from '@/types';

interface TutorCardProps {
  tutor: TutorWithRating;
}

export function TutorCard({ tutor }: TutorCardProps) {
  const displaySubjects = tutor.tutorSubjects?.slice(0, 3) || [];

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-xl font-semibold text-primary">
              {tutor.name.charAt(0).toUpperCase()}
            </span>
          </div>

          {/* Basic info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg truncate">{tutor.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{tutor.bio}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 pb-3">
        {/* Subjects */}
        <div className="flex flex-wrap gap-2 mb-3">
          {displaySubjects.map((tutorSubject) => (
            tutorSubject.subject && (
              <span
                key={tutorSubject.id}
                className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded-md"
              >
                {tutorSubject.subject.name}
              </span>
            )
          ))}
        </div>

        {/* Rating and reviews */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">
              {tutor.averageRating?.toFixed(1) || 'New'}
            </span>
            {tutor.reviewCount !== undefined && tutor.reviewCount > 0 && (
              <span className="text-muted-foreground">
                ({tutor.reviewCount} {tutor.reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-3">
        <Link href={`/tutors/${tutor.id}`} className="w-full">
          <Button className="w-full" variant="default">
            View Profile
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
