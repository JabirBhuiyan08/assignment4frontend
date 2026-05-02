'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Calendar, Clock, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { tutorsApi, categoriesApi } from '@/lib/api';
import { Availability, Category } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const DAYS_OF_WEEK = [
  { value: '0', label: 'Sunday' }, { value: '1', label: 'Monday' }, { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' }, { value: '4', label: 'Thursday' }, { value: '5', label: 'Friday' }, { value: '6', label: 'Saturday' },
];

export default function TutorAvailabilityPage() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  
  const { data: availabilityData = [], isLoading: availabilityLoading, isError: availabilityError } = useQuery({
    queryKey: ['tutor-availability', user?.user.id],
    queryFn: () => tutorsApi.getAvailability(user?.user.id || ''),
    enabled: !!user,
  });
  
  const { data: categoriesData = [], isLoading: categoriesLoading, isError: categoriesError } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  });
  
  const loading = availabilityLoading || categoriesLoading;
  const availability = Array.isArray(availabilityData) ? availabilityData : [];
  const categories = Array.isArray(categoriesData) ? categoriesData : [];
  
  const [subjectId, setSubjectId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState('1');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState('60');
  const [isActive, setIsActive] = useState(true);
  
  const queryClient = useQueryClient();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await tutorsApi.updateAvailability(user.user.id, [{ subjectId, name, description, dayOfWeek, startTime, endTime, slotDuration, isActive }]);
      await queryClient.invalidateQueries({ queryKey: ['tutor-availability', user.user.id] });
      resetForm();
      setShowForm(false);
    } catch (error) { console.error('Failed to create availability:', error); }
  };
  
  const handleDelete = async (availabilityId: string) => {
    if (!user) return;
    if (!confirm('Delete this slot?')) return;
    try {
      await tutorsApi.deleteAvailability(user.user.id, availabilityId);
      await queryClient.invalidateQueries({ queryKey: ['tutor-availability', user.user.id] });
    } catch (error) { console.error('Failed to delete availability:', error); }
  };
  
  const resetForm = () => {
    setSubjectId(''); setName(''); setDescription(''); setDayOfWeek('1'); setStartTime('09:00'); setEndTime('17:00'); setSlotDuration('60'); setIsActive(true);
  };

  const getDayName = (day: string) => {
    return DAYS_OF_WEEK.find(d => d.value === day)?.label || day;
  };

  const isActiveToday = (slot: Availability) => {
    const today = new Date().getDay();
    return parseInt(slot.dayOfWeek) === today && slot.isActive;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Availability</h1>
          <p className="text-muted-foreground mt-1">Set your available time slots for students to book</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />Add Availability
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader><CardTitle>Add New Availability</CardTitle><CardDescription>Define when you&apos;re available for tutoring sessions</CardDescription></CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject</label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
                    <option value="">Select a subject</option>
                    {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Slot Name</label>
                  <Input placeholder="e.g., Math Tutoring" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Description</label>
                  <Input placeholder="Brief description" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Day of Week</label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)}>
                    {DAYS_OF_WEEK.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Active</label>
                  <div className="flex items-center space-x-2 pt-2">
                    <input type="checkbox" id="isActive" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4" />
                    <label htmlFor="isActive">Make this slot available</label>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Time</label>
                  <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">End Time</label>
                  <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Slot Duration (minutes)</label>
                  <Input type="number" value={slotDuration} onChange={(e) => setSlotDuration(e.target.value)} min="15" max="180" step="15" required />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Save Availability</Button>
            </CardFooter>
          </form>
        </Card>
      )}

      <div className="space-y-4">
        {loading ? (
          [...Array(3)].map((_, i) => <Card key={i} className="animate-pulse"><CardContent className="p-6"><div className="h-4 bg-muted rounded w-1/3 mb-3" /><div className="h-4 bg-muted rounded w-1/2" /></CardContent></Card>)
        ) : availability.length > 0 ? (
          availability.map((slot) => (
            <Card key={slot.id} className={!slot.isActive ? 'opacity-60' : ''}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{slot.name}</h3>
                      {!slot.isActive && <Badge variant="outline">Inactive</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{slot.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />{getDayName(slot.dayOfWeek)}</span>
                      <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{slot.startTime} - {slot.endTime}</span>
                      <span className="flex items-center gap-1"><Check className="h-4 w-4" />{slot.slotDuration} min sessions</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={() => handleDelete(slot.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No availability set</h3>
              <p className="text-muted-foreground mb-4">Add your available time slots to start receiving bookings</p>
              <Button onClick={() => setShowForm(true)}><Plus className="mr-2 h-4 w-4" />Add Availability</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
