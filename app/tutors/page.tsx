'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  X,
  Star,
  GraduationCap,
  Filter,
  LayoutGrid,
  List,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { TutorCard } from '@/components/TutorCard';
import { tutorsApi, categoriesApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

function TutorsContent() {
  const searchParams = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');

  const filters: { category?: string; minRating?: number; search?: string; sortBy?: string } = {};
  if (selectedCategory) filters.category = selectedCategory;
  if (minRating) filters.minRating = parseInt(minRating);
  if (search) filters.search = search;
  if (sortBy !== 'relevance') filters.sortBy = sortBy;

  const { data: tutors = [], isLoading: tutorsLoading } = useQuery({
    queryKey: ['tutors', filters, sortBy],
    queryFn: () => {
      const apiFilters: { category?: string; minRating?: number; search?: string; sortBy?: string } = {
        ...filters,
        ...(sortBy !== 'relevance' && { sortBy })
      };
      return tutorsApi.getAll(apiFilters);
    },
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  });

  const loading = tutorsLoading || categoriesLoading;

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setMinRating('');
    setSortBy('relevance');
  };

  const hasActiveFilters = search || selectedCategory || minRating || sortBy !== 'relevance';
  const activeFilterCount = [search, selectedCategory, minRating].filter(Boolean).length;

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'rating-high', label: 'Highest Rated' },
    { value: 'rating-low', label: 'Lowest Rated' },
    { value: 'name-az', label: 'Name A–Z' },
    { value: 'name-za', label: 'Name Z–A' },
  ];

  const ratingOptions = [
    { value: '', label: 'Any Rating' },
    { value: '4', label: '4+ Stars' },
    { value: '3', label: '3+ Stars' },
    { value: '2', label: '2+ Stars' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Page Hero */}
      <section className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-foreground">
                Browse Tutors
              </h1>
              <p className="mt-2 text-muted-foreground text-lg max-w-xl">
                Find the right tutor for your learning goals. Filter by subject, rating, or search by name.
              </p>
            </div>

            {/* Search */}
            <div className="w-full md:w-80">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tutors..."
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

      {/* Toolbar */}
      <div className="border-b border-border bg-background sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Left: filter toggle + active filters */}
            <div className="flex items-center gap-3">
              <Button
                variant={showFilters ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2"
              >
                <Filter className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Clear all
                </button>
              )}

              {/* Active filter badges */}
              <div className="hidden md:flex items-center gap-2">
                {selectedCategory && (
                  <Badge variant="outline" className="gap-1">
                    {categories.find(c => c.id === selectedCategory)?.name || 'Category'}
                    <button onClick={() => setSelectedCategory('')}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {minRating && (
                  <Badge variant="outline" className="gap-1">
                    {minRating}+ Stars
                    <button onClick={() => setMinRating('')}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </div>
            </div>

            {/* Right: sort + view toggle */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {!loading && `${tutors.length} tutor${tutors.length !== 1 ? 's' : ''}`}
              </span>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <div className="hidden sm:flex items-center border border-input rounded-md">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'} rounded-l-md transition-colors`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'} rounded-r-md transition-colors`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar Filters */}
          {showFilters && (
            <>
              {/* Mobile overlay */}
              <div
                className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                onClick={() => setShowFilters(false)}
              />

              <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-background border-r border-border p-6 overflow-y-auto lg:relative lg:inset-auto lg:z-auto lg:w-60 lg:border-r-0 lg:p-0 lg:shrink-0">
                {/* Mobile close */}
                <div className="flex items-center justify-between mb-6 lg:hidden">
                  <h2 className="text-lg font-semibold">Filters</h2>
                  <Button variant="ghost" size="icon" onClick={() => setShowFilters(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <div className="space-y-8">
                  {/* Category */}
                  <div>
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-3">
                      Subject
                    </h3>
                    <div className="space-y-1">
                      <button
                        onClick={() => setSelectedCategory('')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                          selectedCategory === ''
                            ? 'bg-primary text-primary-foreground font-medium'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`}
                      >
                        All Subjects
                      </button>
                      {categories.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.id)}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                            selectedCategory === category.id
                              ? 'bg-primary text-primary-foreground font-medium'
                              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                          }`}
                        >
                          {category.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Rating */}
                  <div>
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-3">
                      Rating
                    </h3>
                    <div className="space-y-1">
                      {ratingOptions.map((opt) => (
                        <button
                          key={opt.value || 'any'}
                          onClick={() => setMinRating(opt.value)}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center gap-2 ${
                            minRating === opt.value
                              ? 'bg-primary text-primary-foreground font-medium'
                              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                          }`}
                        >
                          {opt.value && <Star className="h-3.5 w-3.5 fill-current" />}
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Clear */}
                  {hasActiveFilters && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                      className="w-full"
                    >
                      Clear All Filters
                    </Button>
                  )}
                </div>
              </aside>
            </>
          )}

          {/* Tutors Grid / List */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
                  : 'space-y-4'
              }>
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="h-14 w-14 rounded-full bg-muted shrink-0" />
                        <div className="flex-1 space-y-3">
                          <div className="h-4 bg-muted rounded w-2/3" />
                          <div className="h-3 bg-muted rounded w-full" />
                          <div className="h-3 bg-muted rounded w-1/2" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : tutors.length > 0 ? (
              <div className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
                  : 'space-y-4'
              }>
                {tutors.map((tutor) => (
                  viewMode === 'grid' ? (
                    <TutorCard key={tutor.id} tutor={tutor} />
                  ) : (
                    <Link key={tutor.id} href={`/tutors/${tutor.id}`}>
                      <Card className="hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            {/* Avatar */}
                            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-lg font-semibold text-primary">
                                {tutor.name.charAt(0).toUpperCase()}
                              </span>
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-foreground truncate">{tutor.name}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-1 mt-0.5">{tutor.bio}</p>
                            </div>

                            {/* Subjects */}
                            <div className="hidden md:flex items-center gap-2">
                              {tutor.tutorSubjects?.slice(0, 2).map((ts) => (
                                ts.subject && (
                                  <Badge key={ts.id} variant="secondary" className="text-xs">
                                    {ts.subject.name}
                                  </Badge>
                                )
                              ))}
                              {(tutor.tutorSubjects?.length || 0) > 2 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{(tutor.tutorSubjects?.length || 0) - 2}
                                </Badge>
                              )}
                            </div>

                            {/* Rating */}
                            <div className="flex items-center gap-1 shrink-0">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">
                                {tutor.averageRating?.toFixed(1) || 'New'}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  )
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-6">
                  <GraduationCap className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">No tutors found</h3>
                <p className="text-muted-foreground max-w-md mb-6">
                  We couldn&apos;t find any tutors matching your criteria. Try adjusting your filters or search terms.
                </p>
                <div className="flex gap-3">
                  {hasActiveFilters && (
                    <Button variant="outline" onClick={clearFilters}>
                      Clear Filters
                    </Button>
                  )}
                  <Link href="/tutors">
                    <Button>Show All Tutors</Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TutorsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading tutors...</p>
          </div>
        </div>
      }
    >
      <TutorsContent />
    </Suspense>
  );
}
