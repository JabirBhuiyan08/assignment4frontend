'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { tutorsApi, categoriesApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Trash2, Plus } from 'lucide-react';
import { Category } from '@/types';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function TutorProfilePage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
   
  const { data: tutorData, isLoading: tutorLoading, isError: tutorError } = useQuery({
    queryKey: ['tutor', user?.user.id],
    queryFn: () => tutorsApi.getById(user?.user.id || ''),
    enabled: !!user,
  });
   
  const { data: categoriesData = [], isLoading: categoriesLoading, isError: categoriesError } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  });
   
  const loading = tutorLoading || categoriesLoading;
  const tutor = tutorData;
  const categories = Array.isArray(categoriesData) ? categoriesData : [];
   
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
   
  const [formData, setFormData] = useState(() => {
    if (tutorData) {
      return {
        name: tutorData.name || '',
        email: tutorData.email || '',
        bio: tutorData.bio || '',
        subjects: tutorData.tutorSubjects?.map((ts) => ({
          subjectId: ts.subjectId || '',
          proficiencyLevel: ts.proficiencyLevel || 'Intermediate',
          yearsOfExperience: ts.yearsOfExperience || '1',
        })) || [],
      };
    }
    return {
      name: '',
      email: '',
      bio: '',
      subjects: [] as { subjectId: string; proficiencyLevel: string; yearsOfExperience: string }[],
    };
  });

   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     setSaving(true);
     setMessage({ type: '', text: '' });

     try {
       if (!user) return;
       await tutorsApi.updateProfile(user.user.id, {
         name: formData.name,
         email: formData.email,
         bio: formData.bio,
         subjects: formData.subjects,
       });
       setMessage({ type: 'success', text: 'Profile updated successfully!' });
       await refreshUser();
     } catch (error) {
       setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to update profile' });
     } finally {
       setSaving(false);
     }
   };

  const addSubject = () => {
    setFormData({ ...formData, subjects: [...formData.subjects, { subjectId: '', proficiencyLevel: 'Intermediate', yearsOfExperience: '1' }] });
  };

  const removeSubject = (index: number) => {
    const newSubjects = [...formData.subjects];
    newSubjects.splice(index, 1);
    setFormData({ ...formData, subjects: newSubjects });
  };

  const updateSubject = (index: number, field: string, value: string) => {
    const newSubjects = [...formData.subjects];
    newSubjects[index] = { ...newSubjects[index], [field]: value };
    setFormData({ ...formData, subjects: newSubjects });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Edit Tutor Profile</h1>

        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Update your personal details and teaching expertise</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {message.text && (
                <div className={`p-3 text-sm rounded-md ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-destructive/10 text-destructive'}`}>
                  {message.text}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">Full Name</label>
                <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required disabled={saving} />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">Email</label>
                <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required disabled={saving} />
              </div>

              <div className="space-y-2">
                <label htmlFor="bio" className="text-sm font-medium">Bio</label>
                <textarea id="bio" className="flex min-h-32 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" placeholder="Tell students about yourself..." value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} rows={5} />
              </div>

              {/* Subjects Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Subjects Taught</label>
                  <Button type="button" variant="outline" size="sm" onClick={addSubject}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Subject
                  </Button>
                </div>

                {formData.subjects.map((subject, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-4">
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-medium">Subject {index + 1}</span>
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeSubject(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-medium">Subject</label>
                        <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={subject.subjectId} onChange={(e) => updateSubject(index, 'subjectId', e.target.value)}>
                          <option value="">Select subject</option>
                          {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-medium">Proficiency Level</label>
                        <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={subject.proficiencyLevel} onChange={(e) => updateSubject(index, 'proficiencyLevel', e.target.value)}>
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Expert">Expert</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-medium">Years of Experience</label>
                        <Input type="number" min="0" value={subject.yearsOfExperience} onChange={(e) => updateSubject(index, 'yearsOfExperience', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}

                {formData.subjects.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No subjects added yet. Click &quot;Add Subject&quot; to get started.
                  </p>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex justify-between">
              <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save Profile
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
